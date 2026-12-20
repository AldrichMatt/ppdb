from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet
from django.db.models import Q
from django.utils import timezone
from rest_framework.parsers import (
    MultiPartParser,
    FormParser,
    JSONParser
)

from apps.core.permissions import IsAdminOrReadOnly

from .models import Content
from .serializers import ContentSerializer

# Create your views here.
class ContentViewSet(ModelViewSet):
    serializer_class = ContentSerializer

    parser_classes = [
        MultiPartParser,
        FormParser,
        JSONParser
    ]

    def get_queryset(self):
        user = self.request.user

        # Admin dapat melihat seluruh konten
        if user.is_authenticated and user.is_active and user.role == 'admin':
            return Content.objects.all()

        # Pengunjung dan user non-admin hanya melihat konten terbit
        return Content.objects.filter(
            status='terbit'
        ).filter(
            Q(published_at__isnull=True) |
            Q(published_at__lte=timezone.now())
        )

    
    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [IsAdminOrReadOnly]  # Allow any user to access this viewset

    search_fields = [
        'type',
        'category__name',
        'title',
        'slug',
        'location',
        'status',
        'order',
        'made_by__username',
    ]

    ordering_fields = [
        'title',
        'type',
        'category__name',
        'status',
        'date_of_event',
        'location',
        'order',
        'created_at',
        'archived_at',
        'published_at',
    ]

    ordering = ['order']