import os


import cloudinary.uploader
from cloudinary import CloudinaryImage
from django.core.files.storage import Storage
from django.utils.deconstruct import deconstructible


@deconstructible
class CloudinaryMediaStorage(Storage):
    """Uploads images to Cloudinary. The saved name is '<public_id>.<format>'."""

    def _save(self, name, content):
        folder = os.path.dirname(name)

        if hasattr(content, "seek"):
            content.seek(0)

        result = cloudinary.uploader.upload(
            content,
            folder=folder or None,
            resource_type="image",
        )

        return f"{result['public_id']}.{result['format']}"

    def url(self, name):
        public_id, ext = os.path.splitext(name)

        return CloudinaryImage(public_id).build_url(
            format=ext.lstrip(".") or None,
            secure=True,
        )

    def exists(self, name):
        return False

    def delete(self, name):
        public_id, _ = os.path.splitext(name)

        try:
            cloudinary.uploader.destroy(public_id)
        except Exception:
            pass