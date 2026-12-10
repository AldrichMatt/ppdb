from django.shortcuts import render
from rest_framework.viewsets import ModelViewSet

from rest_framework.permissions import AllowAny

from .models import Prices
from .serializers import PricesSerializer

# Create your views here.
class PricesViewSet(ModelViewSet):
    queryset = Prices.objects.all()
    serializer_class = PricesSerializer

    search_fields = [
        'registration__academic_year',
        'component',
        'order',
        'price',
    ]

    ordering_fields = [
        'order',
        'registration__academic_year',
        'price',
        'created_at',
        'updated_at',
    ]

    ordering = ['order']
    
    #CHANGE THIS PERMISSION LATER WHEN JWT IS IMPLEMENTED
    permission_classes = [AllowAny]  # Allow any user to access this viewset