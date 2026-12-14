from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from apps.core.permissions import PublicReadOnlyOrAdmin

from .models import TestSession
from .serializers import TestSessionSerializer

# Create your views here.
class TestSessionViewSet(ModelViewSet):
    queryset = TestSession.objects.all()
    serializer_class = TestSessionSerializer

    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [PublicReadOnlyOrAdmin]  # Allow any user to access this viewset
    

    search_fields = [
        'registration__academic_year',
        'code',
        'session_name',
        'test_date',
    ]

    ordering_fields = [
        'code',
        'session_name',
        'test_date',
        'start_time',
        'end_time',
        'capacity',
        'created_at',
        'updated_at',
    ]

    ordering = ['test_date', 'start_time', 'session_name']