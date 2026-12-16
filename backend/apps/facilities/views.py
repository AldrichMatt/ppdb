from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from rest_framework.permissions import AllowAny
from apps.core.permissions import IsAdminOrReadOnly, IsAdmin

from .models import Facility
from .serializers import FacilitySerializer

# Create your views here.
class FacilityViewSet(ModelViewSet):
    queryset = Facility.objects.all()
    serializer_class = FacilitySerializer

    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [IsAdminOrReadOnly]  # Allow any user to access this viewset

    search_fields = [
        'name',
        'order',
    ]

    ordering_fields = [
        'name',
        'order',
        'created_at',
        'updated_at',
    ]

    ordering = ['order']