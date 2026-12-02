from django.db import models
from django.contrib.auth.models import User
from django.core.validators import RegexValidator


class BloodRequest(models.Model):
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

    STATUS_CHOICES = [
        ("Pending", "Pending"),
        ("Fulfilled", "Fulfilled"),
        ("Cancelled", "Cancelled"),
    ]

    requester = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="blood_requests"
    )

    patient_name = models.CharField(
        max_length=100
    )

    blood_group = models.CharField(
        max_length=3,
        choices=BLOOD_GROUP_CHOICES
    )

    hospital_name = models.CharField(
        max_length=200
    )

    location = models.CharField(
        max_length=200
    )

    required_date = models.DateField()

    bags_required = models.PositiveIntegerField()

    contact_number = models.CharField(
        max_length=11,
        validators=[
            RegexValidator(
                regex=r"^01[3-9]\d{8}$",
                message="Enter a valid Bangladeshi phone number."
            )
        ]
    )

    description = models.TextField(
        max_length=1000,
        blank=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="Pending"
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return (
            f"{self.patient_name} - "
            f"{self.blood_group} - "
            f"{self.hospital_name}"
        )

