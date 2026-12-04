from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from rest_framework.permissions import AllowAny

from .models import TestSession
from .serializers import TestSessionSerializer

# Create your views here.
class TestSessionViewSet(ModelViewSet):
    queryset = TestSession.objects.all()
    serializer_class = TestSessionSerializer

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
    
    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [AllowAny]  # Allow any user to access this viewset