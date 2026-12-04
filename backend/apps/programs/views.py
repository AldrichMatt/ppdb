from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from rest_framework.permissions import AllowAny

from .models import Program
from .serializers import ProgramSerializer

# Create your views here.
class ProgramViewSet(ModelViewSet):
    queryset = Program.objects.all()
    serializer_class = ProgramSerializer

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
    
    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [AllowAny]  # Allow any user to access this viewset