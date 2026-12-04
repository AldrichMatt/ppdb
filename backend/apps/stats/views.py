from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from rest_framework.permissions import AllowAny

from .models import Stats
from .serializers import StatsSerializer


# Create your views here.
class StatsViewSet(ModelViewSet):
    queryset = Stats.objects.all()
    serializer_class = StatsSerializer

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
    
    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [AllowAny]  # Allow any user to access this viewset