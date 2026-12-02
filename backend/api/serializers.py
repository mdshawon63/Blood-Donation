from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.utils import timezone
from rest_framework import serializers

from donors.models import DonorProfile, ContactLog
from requests.models import BloodRequest


def mask_phone(phone):
    return f"{phone[:3]}XXXX{phone[-4:]}"


def full_name(user):
    return user.get_full_name() or user.username


class DonorSerializer(serializers.ModelSerializer):
    name = serializers.SerializerMethodField()
    phone = serializers.SerializerMethodField()
    phone_visible = serializers.SerializerMethodField()
    is_owner = serializers.SerializerMethodField()
    is_eligible = serializers.BooleanField(read_only=True)
    next_eligible_date = serializers.DateField(read_only=True)
    months_since_last_donation = serializers.IntegerField(read_only=True)
    profile_picture = serializers.SerializerMethodField()

    class Meta:
        model = DonorProfile
        fields = [
            "id",
            "name",
            "blood_group",
            "phone",
            "phone_visible",
            "is_owner",
            "location",
            "availability",
            "last_donation_date",
            "is_eligible",
            "next_eligible_date",
            "months_since_last_donation",
            "description",
            "profile_picture",
        ]

    def _is_owner(self, obj):
        request = self.context.get("request")
        return bool(
            request
            and request.user.is_authenticated
            and request.user == obj.user
        )

    def _can_see_phone(self, obj):
        return bool(self.context.get("show_phone")) or self._is_owner(obj)

    def get_name(self, obj):
        return full_name(obj.user)

    def get_phone(self, obj):
        return obj.phone if self._can_see_phone(obj) else mask_phone(obj.phone)

    def get_phone_visible(self, obj):
        return self._can_see_phone(obj)

    def get_is_owner(self, obj):
        return self._is_owner(obj)

    def get_profile_picture(self, obj):
        if not obj.profile_picture:
            return None

        request = self.context.get("request")
        url = obj.profile_picture.url

        return request.build_absolute_uri(url) if request else url


class DonorWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = DonorProfile
        fields = [
            "blood_group",
            "phone",
            "location",
            "last_donation_date",
            "availability",
            "description",
            "profile_picture",
        ]

    def validate_last_donation_date(self, value):
        if value and value > timezone.localdate():
            raise serializers.ValidationError(
                "Last donation date cannot be in the future."
            )
        return value


class BloodRequestSerializer(serializers.ModelSerializer):
    requester_name = serializers.SerializerMethodField()
    contact_number = serializers.SerializerMethodField()
    is_owner = serializers.SerializerMethodField()

    class Meta:
        model = BloodRequest
        fields = [
            "id",
            "requester_name",
            "is_owner",
            "patient_name",
            "blood_group",
            "hospital_name",
            "location",
            "required_date",
            "bags_required",
            "contact_number",
            "description",
            "status",
            "created_at",
        ]

    def get_requester_name(self, obj):
        return full_name(obj.requester)

    def get_contact_number(self, obj):
        request = self.context.get("request")

        if request and request.user.is_authenticated:
            return obj.contact_number

        return mask_phone(obj.contact_number)

    def get_is_owner(self, obj):
        request = self.context.get("request")
        return bool(
            request
            and request.user.is_authenticated
            and request.user == obj.requester
        )


class BloodRequestWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = BloodRequest
        fields = [
            "patient_name",
            "blood_group",
            "hospital_name",
            "location",
            "required_date",
            "bags_required",
            "contact_number",
            "description",
            "status",
        ]
        extra_kwargs = {
            "bags_required": {"min_value": 1},
        }

    def validate_required_date(self, value):
        changed = self.instance is None or self.instance.required_date != value

        if value < timezone.localdate() and changed:
            raise serializers.ValidationError(
                "Required date cannot be in the past."
            )

        return value


class ContactLogSerializer(serializers.ModelSerializer):
    viewer_name = serializers.SerializerMethodField()
    viewer_username = serializers.CharField(source="viewer.username")
    viewer_email = serializers.CharField(source="viewer.email")

    class Meta:
        model = ContactLog
        fields = [
            "id",
            "viewer_name",
            "viewer_username",
            "viewer_email",
            "created_at",
            "reported",
            "report_note",
        ]

    def get_viewer_name(self, obj):
        return full_name(obj.viewer)


class UserSerializer(serializers.ModelSerializer):
    donor_id = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "first_name",
            "last_name",
            "email",
            "donor_id",
        ]

    def get_donor_id(self, obj):
        profile = getattr(obj, "donor_profile", None)
        return profile.pk if profile else None


class UserUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["first_name", "last_name", "email"]

    def validate_email(self, value):
        exists = User.objects.filter(
            email__iexact=value
        ).exclude(pk=self.instance.pk).exists()

        if exists:
            raise serializers.ValidationError(
                "This email is already registered."
            )

        return value


class RegisterSerializer(serializers.Serializer):
    first_name = serializers.CharField(max_length=100)
    last_name = serializers.CharField(max_length=100)
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)

    def validate_username(self, value):
        if User.objects.filter(username__iexact=value).exists():
            raise serializers.ValidationError(
                "This username is already taken."
            )
        return value

    def validate_email(self, value):
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "This email is already registered."
            )
        return value

    def validate(self, data):
        if data["password"] != data["password2"]:
            raise serializers.ValidationError(
                {"password2": "Passwords do not match."}
            )

        try:
            validate_password(
                data["password"],
                user=User(
                    username=data["username"],
                    email=data["email"],
                ),
            )
        except DjangoValidationError as error:
            raise serializers.ValidationError(
                {"password": list(error.messages)}
            )

        return data

    def create(self, data):
        return User.objects.create_user(
            username=data["username"],
            email=data["email"],
            password=data["password"],
            first_name=data["first_name"],
            last_name=data["last_name"],
        )