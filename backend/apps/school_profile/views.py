from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet
from rest_framework.parsers import (
    MultiPartParser,
    FormParser,
    JSONParser
)

from rest_framework.permissions import AllowAny
from apps.core.permissions import IsAdminOrReadOnly, IsAdmin

from .models import SchoolProfile
from .serializers import SchoolProfileSerializer

# Create your views here.
class SchoolProfileViewSet(ModelViewSet):
    queryset = SchoolProfile.objects.all()
    serializer_class = SchoolProfileSerializer

    parser_classes = [
        MultiPartParser,
        FormParser,
        JSONParser
    ]

    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [IsAdminOrReadOnly]  # Allow any user to access this viewset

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
    
