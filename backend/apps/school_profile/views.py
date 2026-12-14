from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from rest_framework.permissions import AllowAny
from apps.core.permissions import PublicReadOnlyOrAdmin, IsAdmin

from .models import SchoolProfile
from .serializers import SchoolProfileSerializer

# Create your views here.
class SchoolProfileViewSet(ModelViewSet):
    queryset = SchoolProfile.objects.all()
    serializer_class = SchoolProfileSerializer

    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [PublicReadOnlyOrAdmin]  # Allow any user to access this viewset

    search_fields = [
        'school_name',
        'phone_number',
        'email',
        'address',
        'headmaster_name',
    ]

    ordering_fields = [
        'school_name',
        'phone_number',
        'email',
        'address',
        'headmaster_name',
    ]

    ordering = ['school_name']
    
