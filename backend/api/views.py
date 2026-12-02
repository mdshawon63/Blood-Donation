from django.contrib.auth import authenticate
from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, status
from rest_framework.authtoken.models import Token
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response

from donors.models import DonorProfile, ContactLog
from donors.utils import DAILY_LIMIT, _since, _is_blocked
from requests.models import BloodRequest

from .serializers import (
    DonorSerializer,
    DonorWriteSerializer,
    BloodRequestSerializer,
    BloodRequestWriteSerializer,
    ContactLogSerializer,
    UserSerializer,
    UserUpdateSerializer,
    RegisterSerializer,
)

BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]


class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True

        owner = obj.user if hasattr(obj, "user") else obj.requester

        return owner == request.user


@api_view(["GET"])
def health(request):
    return Response({"status": "ok"})


@api_view(["GET"])
def stats(request):
    return Response({
        "total_donors": DonorProfile.objects.count(),
        "available_donors": DonorProfile.objects.filter(
            availability="Available"
        ).count(),
        "pending_requests": BloodRequest.objects.filter(
            status="Pending"
        ).count(),
        "fulfilled_requests": BloodRequest.objects.filter(
            status="Fulfilled"
        ).count(),
        "blood_groups": BLOOD_GROUPS,
    })


def auth_response(user, http_status=status.HTTP_200_OK):
    token, _ = Token.objects.get_or_create(user=user)

    return Response(
        {
            "token": token.key,
            "user": UserSerializer(user).data,
        },
        status=http_status,
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def register(request):
    serializer = RegisterSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()

    return auth_response(user, status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([AllowAny])
def login(request):
    user = authenticate(
        username=request.data.get("username", ""),
        password=request.data.get("password", ""),
    )

    if user is None:
        return Response(
            {"detail": "Invalid username or password."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    return auth_response(user)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout(request):
    if request.auth:
        request.auth.delete()

    return Response({"detail": "Logged out."})


@api_view(["GET", "PATCH"])
@permission_classes([IsAuthenticated])
def me(request):
    if request.method == "PATCH":
        serializer = UserUpdateSerializer(
            request.user,
            data=request.data,
            partial=True,
        )
        serializer.is_valid(raise_exception=True)
        serializer.save()

    return Response(UserSerializer(request.user).data)


class DonorListAPI(generics.ListCreateAPIView):
    serializer_class = DonorSerializer

    def get_queryset(self):
        params = self.request.query_params

        queryset = DonorProfile.objects.select_related("user").order_by(
            "-created_at"
        )

        blood_group = params.get("blood_group", "").replace(" ", "+")
        location = params.get("location", "").strip()
        availability = params.get("availability", "")

        if blood_group:
            queryset = queryset.filter(blood_group=blood_group)

        if location:
            queryset = queryset.filter(location__icontains=location)

        if availability:
            queryset = queryset.filter(availability=availability)

        return queryset

    def list(self, request, *args, **kwargs):
        donors = list(self.get_queryset())

        if request.query_params.get("ready_only"):
            donors = [
                d for d in donors
                if d.is_eligible and d.availability == "Available"
            ]

        donors.sort(
            key=lambda d: (not d.is_eligible, d.availability != "Available")
        )

        serializer = self.get_serializer(donors, many=True)

        return Response(serializer.data)

    def create(self, request, *args, **kwargs):
        if hasattr(request.user, "donor_profile"):
            return Response(
                {"detail": "You already have a donor profile."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        serializer = DonorWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        donor = serializer.save(user=request.user)

        return Response(
            DonorSerializer(donor, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class DonorDetailAPI(generics.RetrieveUpdateDestroyAPIView):
    queryset = DonorProfile.objects.select_related("user")
    serializer_class = DonorSerializer
    permission_classes = [
        permissions.IsAuthenticatedOrReadOnly,
        IsOwnerOrReadOnly,
    ]

    def retrieve(self, request, *args, **kwargs):
        donor = self.get_object()

        show_phone = False

        if request.user.is_authenticated and not _is_blocked(request.user):
            show_phone = ContactLog.objects.filter(
                viewer=request.user,
                donor=donor,
                created_at__gte=_since(),
            ).exists()

        context = {"request": request, "show_phone": show_phone}

        return Response(DonorSerializer(donor, context=context).data)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        donor = self.get_object()

        serializer = DonorWriteSerializer(
            donor,
            data=request.data,
            partial=partial,
        )
        serializer.is_valid(raise_exception=True)
        donor = serializer.save()

        return Response(
            DonorSerializer(donor, context={"request": request}).data
        )


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def reveal_phone(request, pk):
    donor = get_object_or_404(DonorProfile, pk=pk)

    if donor.user != request.user:

        if _is_blocked(request.user):
            return Response(
                {
                    "detail": "Your account is restricted because of "
                              "reported calls. Please contact the admin."
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        already = ContactLog.objects.filter(
            viewer=request.user,
            donor=donor,
            created_at__gte=_since(),
        ).exists()

        if not already:
            used = ContactLog.objects.filter(
                viewer=request.user,
                created_at__gte=_since(),
            ).count()

            if used >= DAILY_LIMIT:
                return Response(
                    {
                        "detail": f"Daily limit reached "
                                  f"({DAILY_LIMIT} numbers per 24 hours)."
                    },
                    status=status.HTTP_429_TOO_MANY_REQUESTS,
                )

            ContactLog.objects.create(donor=donor, viewer=request.user)

    return Response({"phone": donor.phone})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_contacts(request):
    donor = getattr(request.user, "donor_profile", None)

    if donor is None:
        return Response([])

    logs = donor.contact_logs.select_related("viewer")

    return Response(ContactLogSerializer(logs, many=True).data)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def report_contact(request, pk):
    log = get_object_or_404(ContactLog, pk=pk, donor__user=request.user)

    log.reported = True
    log.report_note = str(request.data.get("note", ""))[:200]
    log.save()

    return Response(
        {"detail": "Thank you. The admin will review this report."}
    )


class BloodRequestListAPI(generics.ListCreateAPIView):
    serializer_class = BloodRequestSerializer

    def get_queryset(self):
        params = self.request.query_params

        queryset = BloodRequest.objects.select_related("requester").order_by(
            "-created_at"
        )

        search = params.get("search", "").strip()
        blood_group = params.get("blood_group", "").replace(" ", "+")
        location = params.get("location", "").strip()
        request_status = params.get("status", "")

        if search:
            queryset = queryset.filter(
                Q(patient_name__icontains=search)
                | Q(hospital_name__icontains=search)
            )

        if blood_group:
            queryset = queryset.filter(blood_group=blood_group)

        if location:
            queryset = queryset.filter(location__icontains=location)

        if request_status:
            queryset = queryset.filter(status=request_status)

        return queryset

    def create(self, request, *args, **kwargs):
        serializer = BloodRequestWriteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        blood_request = serializer.save(requester=request.user)

        return Response(
            BloodRequestSerializer(
                blood_request,
                context={"request": request},
            ).data,
            status=status.HTTP_201_CREATED,
        )


class MyRequestsAPI(generics.ListAPIView):
    serializer_class = BloodRequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return BloodRequest.objects.filter(
            requester=self.request.user
        ).order_by("-created_at")


class BloodRequestDetailAPI(generics.RetrieveUpdateDestroyAPIView):
    queryset = BloodRequest.objects.select_related("requester")
    serializer_class = BloodRequestSerializer
    permission_classes = [
        permissions.IsAuthenticatedOrReadOnly,
        IsOwnerOrReadOnly,
    ]

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        blood_request = self.get_object()

        serializer = BloodRequestWriteSerializer(
            blood_request,
            data=request.data,
            partial=partial,
        )
        serializer.is_valid(raise_exception=True)
        blood_request = serializer.save()

        return Response(
            BloodRequestSerializer(
                blood_request,
                context={"request": request},
            ).data
        )