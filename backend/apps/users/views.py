from django.shortcuts import render
from rest_framework import generics, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from rest_framework.viewsets import ModelViewSet

from rest_framework.exceptions import ValidationError

from rest_framework.permissions import AllowAny
from apps.core.permissions import IsAdmin

from .models import User
from .serializers import UserSerializer, CurrentUserSerializer, RegisterSerializer, ChangePasswordSerializer, AdminUserSerializer

class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]
    def post(self, request):
        serializer = ChangePasswordSerializer(
            data=request.data,
            context={'request': request}
        )

        serializer.is_valid(raise_exception=True)

        request.user.set_password(
            serializer.validated_data['new_password']
        )

        request.user.save(update_fields=['password'])

        return Response(
            {
                'success': True,
                'message': 'Password berhasil diubah.'
            },
            status=status.HTTP_200_OK
        )

class AdminUserViewSet(ModelViewSet):
    queryset = User.objects.all().order_by('-id')
    serializer_class = AdminUserSerializer
    permission_classes = [IsAdmin]

    def perform_update(self, serializer):
        target_user = self.get_object()

        if target_user.pk == self.request.user.pk:
            new_role = serializer.validated_data.get(
                'role',
                target_user.role
            )
            new_active = serializer.validated_data.get(
                'is_active',
                target_user.is_active
            )

            if new_role != 'admin' or not new_active:
                raise ValidationError(
                    'Anda tidak dapat mengubah role atau menonaktifkan akun admin sendiri.'
                )

        serializer.save()

    def perform_destroy(self, instance):
        if instance.pk == self.request.user.pk:
            raise ValidationError(
                'Anda tidak dapat menghapus akun sendiri.'
            )

        instance.delete()
 

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

class CurrentUserView(APIView):
    permission_classes = [IsAdmin]

    def get(self, request):
        serializer = CurrentUserSerializer(request.user)
        return Response(serializer.data)

# Create your views here.
class UserViewSet(ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer

    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [IsAdmin]  # Allow any user to access this viewset

    search_fields = [
        'full_name',
        'username',
        'email',
        'role',
    ]

    ordering_fields = [
        'full_name',
        'username',
        'email',
        'role',
        'is_active',
        'last_login',
        'created_at',
        'updated_at',
    ]

    ordering = ['full_name']