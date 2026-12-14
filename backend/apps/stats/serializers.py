from rest_framework import serializers
from .models import VisitorStats  

class StatsSerializer(serializers.ModelSerializer):
    date = serializers.DateField(read_only=True)
    page = serializers.CharField(max_length=255)
    amount = serializers.IntegerField()

    class Meta:
        model = VisitorStats
        fields = '__all__'
        read_only_fields = (
            'id',
            'date'
        )