from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from rest_framework.permissions import AllowAny
from apps.core.permissions import PublicReadOnlyOrAdmin, IsAdmin

from .models import Category
from .serializers import CategorySerializer

# Create your views here.
class CategoryViewSet(ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [IsAdmin]  # Allow any user to access this viewset

    search_fields = [
        'name',
        'slug',
    ]

    ordering_fields = [
        'name',
        'slug',
        'created_at',
        'updated_at',
    ]

    ordering = ['name']