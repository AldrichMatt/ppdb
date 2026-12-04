from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from rest_framework.permissions import AllowAny

from .models import Logs
from .serializers import LogsSerializer

# Create your views here.
class LogsViewSet(ModelViewSet):
    queryset = Logs.objects.all()
    serializer_class = LogsSerializer

    search_fields = [
        'user__username',
        'action',
        'created_at',
        'ip_address',
    ]

    ordering_fields = [
        'user__username',
        'action',
        'created_at',
        'object_type',
        'object_id',
    ]

    ordering = ['-created_at']

    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [AllowAny]  # Allow any user to access this viewset