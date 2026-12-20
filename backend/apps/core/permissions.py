from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdmin(BasePermission):
    message = "Anda tidak memiliki izin sebagai admin."

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.role == 'admin'
        )


class IsUtama(BasePermission):
    message = "Anda tidak memiliki izin sebagai pengguna utama."

    def has_permission(self, request, view):
        return (
            request.user
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.role == 'utama'
        )


class IsAdminOrReadOnly(BasePermission):
    message = "Hanya admin yang dapat melakukan perubahan."

    def has_permission(self, request, view):
        user = request.user

        # Pengunjung boleh membaca data
        if request.method in SAFE_METHODS:
            if not user or not user.is_authenticated:
                return True

            return user.is_active

        # Perubahan hanya boleh dilakukan admin aktif
        return (
            user
            and user.is_authenticated
            and user.is_active
            and user.role == 'admin'
        )