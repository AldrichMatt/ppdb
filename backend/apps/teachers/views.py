from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from rest_framework.permissions import AllowAny

from apps.core.permissions import PublicReadOnlyOrAdmin, IsAdmin

from .models import Teachers
from .serializers import TeacherSerializer

# Create your views here.
class TeacherViewSet(ModelViewSet):
    queryset = Teachers.objects.all()
    serializer_class = TeacherSerializer
    
    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [AllowAny]  # Allow any user to access this viewset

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
