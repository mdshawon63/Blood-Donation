from django import forms
from django.contrib import admin
from django.contrib.auth.models import User
from django.utils.text import slugify

from .models import DonorProfile, ContactLog


class DonorAdminForm(forms.ModelForm):
    first_name = forms.CharField(
        required=False,
        help_text="শুধু নতুন ডোনারের জন্য। User ঘর খালি রেখে নাম লিখলে একাউন্ট নিজে তৈরি হবে।",
    )
    last_name = forms.CharField(required=False)

    class Meta:
        model = DonorProfile
        fields = "__all__"

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.fields["user"].required = False

    def clean(self):
        cleaned = super().clean()

        if not cleaned.get("user"):
            if self.instance.pk:
                raise forms.ValidationError("User cannot be empty.")

            if not cleaned.get("first_name"):
                raise forms.ValidationError(
                    "Choose a user, or fill the first name to create one automatically."
                )

        return cleaned


@admin.register(DonorProfile)
class DonorProfileAdmin(admin.ModelAdmin):
    form = DonorAdminForm
    autocomplete_fields = ["user"]
    list_select_related = ["user"]

    list_display = (
        "name",
        "blood_group",
        "phone",
        "location",
        "availability",
        "last_donation_date",
        "created_at",
    )

    list_filter = (
        "blood_group",
        "availability",
        "location",
    )

    search_fields = (
        "user__username",
        "user__first_name",
        "user__last_name",
        "phone",
        "location",
    )

    ordering = ("-created_at",)

    @admin.display(description="Name")
    def name(self, obj):
        return obj.user.get_full_name() or obj.user.username

    def save_model(self, request, obj, form, change):
        if not obj.user_id:
            first = form.cleaned_data["first_name"].strip()
            last = form.cleaned_data.get("last_name", "").strip()

            base = slugify(f"{first} {last}").replace("-", "_") or "donor"
            username = base
            number = 1

            while User.objects.filter(username=username).exists():
                number += 1
                username = f"{base}{number}"

            user = User(username=username, first_name=first, last_name=last)
            user.set_unusable_password()
            user.save()

            obj.user = user

        super().save_model(request, obj, form, change)


@admin.register(ContactLog)
class ContactLogAdmin(admin.ModelAdmin):

    list_display = (
        "viewer",
        "donor",
        "created_at",
        "reported",
        "report_note",
    )

    list_filter = (
        "reported",
        "created_at",
    )

    search_fields = (
        "viewer__username",
        "donor__user__username",
        "donor__phone",
    )

    actions = [
        "block_reported_viewers",
        "clear_reports",
    ]

    @admin.action(description="Block the users who made the selected calls")
    def block_reported_viewers(self, request, queryset):
        for log in queryset.select_related("viewer"):
            log.viewer.is_active = False
            log.viewer.save()

    @admin.action(description="Clear report flag (false alarm)")
    def clear_reports(self, request, queryset):
        queryset.update(reported=False)