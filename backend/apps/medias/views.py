from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from rest_framework.permissions import AllowAny
from apps.core.permissions import PublicReadOnlyOrAdmin, IsAdmin

from .models import Media
from .serializers import MediaSerializer

# Create your views here.
class MediaViewSet(ModelViewSet):
    queryset = Media.objects.all()
    serializer_class = MediaSerializer

    
    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [IsAdmin]  # Allow any user to access this viewset

    search_fields = [
        'filename',
        'mime_type',
        'order',
    ]

    ordering_fields = [
        'order',
        'filename',
        'size',
        'uploaded_at',
    ]

    ordering = ['order']