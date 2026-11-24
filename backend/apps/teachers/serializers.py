from rest_framework import serializers
from .models import Teachers

class TeacherSerializer(serializers.ModelSerializer):
    class Meta:
        model = Teachers
        fields = '__all__'
        read_only_fields = (
            'id', 
            'created_at', 
            'updated_at'
        ) 


    