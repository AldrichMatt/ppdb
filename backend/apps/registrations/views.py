from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from rest_framework.permissions import AllowAny
from apps.core.permissions import PublicReadOnlyOrAdmin, IsAdmin

from .models import Registration
from .serializers import RegistrationSerializer

# Create your views here.
class RegistrationViewSet(ModelViewSet):
    queryset = Registration.objects.all()
    serializer_class = RegistrationSerializer

    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [PublicReadOnlyOrAdmin]  # Allow any user to access this viewset

    search_fields = [
        'academic_year',
        'open_registration_date',
        'close_registration_date',
    ]

    ordering_fields = [
        'academic_year',
        'open_registration_date',
        'close_registration_date',
        'quota',
        'created_at',
        'updated_at',
    ]

    ordering = ['academic_year']