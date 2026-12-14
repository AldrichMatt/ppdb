from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from rest_framework.permissions import AllowAny
from apps.core.permissions import PublicReadOnlyOrAdmin, IsAdmin

from .models import User
from .serializers import UserSerializer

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