from datetime import timedelta

from django.db import models
from django.contrib.auth.models import User
from django.core.validators import RegexValidator
from django.utils import timezone

DONATION_GAP_DAYS = 90


class DonorProfile(models.Model):
    BLOOD_GROUP_CHOICES = [
        ("A+", "A+"),
        ("A-", "A-"),
        ("B+", "B+"),
        ("B-", "B-"),
        ("AB+", "AB+"),
        ("AB-", "AB-"),
        ("O+", "O+"),
        ("O-", "O-"),
    ]

    AVAILABILITY_CHOICES = [
        ("Available", "Available"),
        ("Not Available", "Not Available"),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="donor_profile"
    )

    blood_group = models.CharField(
        max_length=3,
        choices=BLOOD_GROUP_CHOICES
    )

    phone = models.CharField(
        max_length=11,
        validators=[
            RegexValidator(
                regex=r"^01[3-9]\d{8}$",
                message="Enter a valid Bangladeshi phone number."
            )
        ]
    )

    location = models.CharField(max_length=200)

    last_donation_date = models.DateField(null=True, blank=True)

    availability = models.CharField(
        max_length=20,
        choices=AVAILABILITY_CHOICES,
        default="Available"
    )

    description = models.TextField(blank=True, max_length=500)

    profile_picture = models.ImageField(
        upload_to="donor_profiles/",
        blank=True,
        null=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.get_full_name()} - {self.blood_group}"

    @property
    def next_eligible_date(self):
        if not self.last_donation_date:
            return None
        return self.last_donation_date + timedelta(days=DONATION_GAP_DAYS)

    @property
    def is_eligible(self):
        next_date = self.next_eligible_date
        return next_date is None or next_date <= timezone.localdate()

    @property
    def months_since_last_donation(self):
        if not self.last_donation_date:
            return None
        return (timezone.localdate() - self.last_donation_date).days // 30

    @property
    def masked_phone(self):
        return f"{self.phone[:3]}XXXX{self.phone[-4:]}"


class ContactLog(models.Model):
    """কেউ ডোনারের নম্বর দেখলেই এখানে সেভ হবে"""

    donor = models.ForeignKey(
        DonorProfile,
        on_delete=models.CASCADE,
        related_name="contact_logs"
    )

    viewer = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="contacts_made"
    )

    created_at = models.DateTimeField(auto_now_add=True)
    reported = models.BooleanField(default=False)
    report_note = models.CharField(max_length=200, blank=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.viewer.username} -> {self.donor}"