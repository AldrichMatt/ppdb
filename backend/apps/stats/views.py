from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from rest_framework.permissions import AllowAny
from apps.core.permissions import PublicReadOnlyOrAdmin, IsAdmin

from .models import VisitorStats
from .serializers import StatsSerializer


# Create your views here.
class StatsViewSet(ModelViewSet):
    queryset = VisitorStats.objects.all()
    serializer_class = StatsSerializer

    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [IsAdmin]  # Allow any user to access this viewset

    search_fields = [
        'date',
        'page',
    ]

    ordering_fields = [
        'date',
        'page',
        'amount'
    ]

    ordering = ['date']