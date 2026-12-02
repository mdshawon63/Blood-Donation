from datetime import timedelta

from django.conf import settings
from django.utils import timezone

from .models import ContactLog

DAILY_LIMIT = getattr(settings, "CONTACT_DAILY_LIMIT", 5)
BLOCK_AT = getattr(settings, "CONTACT_REPORT_BLOCK_AT", 3)


def _since():
    return timezone.now() - timedelta(hours=24)


def _is_blocked(user):
    return ContactLog.objects.filter(
        viewer=user,
        reported=True
    ).count() >= BLOCK_AT