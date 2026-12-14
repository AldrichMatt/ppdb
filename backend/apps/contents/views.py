from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from apps.core.permissions import PublicReadOnlyOrAdmin

from .models import Content
from .serializers import ContentSerializer

# Create your views here.
class ContentViewSet(ModelViewSet):
    queryset = Content.objects.all()
    serializer_class = ContentSerializer

    
    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [PublicReadOnlyOrAdmin]  # Allow any user to access this viewset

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