from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet
from rest_framework.parsers import (
    MultiPartParser,
    FormParser,
    JSONParser
)

from apps.core.permissions import IsAdminOrReadOnly, IsAdmin

from .models import Teachers
from .serializers import TeacherSerializer

# Create your views here.
class TeacherViewSet(ModelViewSet):
    serializer_class = TeacherSerializer
    parser_classes = [
        MultiPartParser,
        FormParser,
        JSONParser
    ]

    def get_queryset(self):
        user = self.request.user

        # Admin dapat melihat semua guru
        if user.is_authenticated and user.is_active and user.role == 'admin':
            return Teachers.objects.all()

        # Pengunjung dan user non-admin hanya melihat guru aktif
        return Teachers.objects.filter(active=True)
    
    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [IsAdminOrReadOnly]  # Allow any user to access this viewset

    filterset_fields = [
        'active',
    ]

    search_fields = [
        'full_name',
        'email',
        'phone',
        'position',
        'order',
    ]

    ordering_fields = [
        'full_name',
        'email',
        'phone',
        'position',
        'order',
    ]

    ordering = ['order']
