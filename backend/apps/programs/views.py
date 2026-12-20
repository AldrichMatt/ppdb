from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet
from rest_framework.parsers import (
    MultiPartParser,
    FormParser,
    JSONParser
)

from rest_framework.permissions import AllowAny
from apps.core.permissions import IsAdminOrReadOnly, IsAdmin

from .models import Program
from .serializers import ProgramSerializer

# Create your views here.
class ProgramViewSet(ModelViewSet):
    queryset = Program.objects.all()
    serializer_class = ProgramSerializer
    parser_classes = [
        MultiPartParser,
        FormParser,
        JSONParser
    ]

    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [IsAdminOrReadOnly]  # Allow any user to access this viewset

    search_fields = [
        'name',
        'type',
        'order',
    ]

    ordering_fields = [
        'name',
        'type',
        'order',
        'created_at',
        'updated_at',
    ]

    ordering = ['order']