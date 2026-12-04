from rest_framework import serializers
from .models import Teachers

class TeacherSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(max_length=100)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=15, allow_blank=True, required=False)
    position = serializers.CharField(max_length=100)
    image = serializers.ImageField(required=False, allow_null=True)
    order = serializers.IntegerField()
    active = serializers.BooleanField()

    def validate_full_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Nama guru tidak boleh kosong.")

        if len(value) < 3 :
            raise serializers.ValidationError("Nama guru minimal 3 karakter.")
        
        if any(char.isdigit() for char in value):
            raise serializers.ValidationError("Nama guru tidak boleh mengandung angka.")

        return value

    def validate_email(self, value):
        value = value.strip()

        return value

    
    class Meta:
        model = Teachers
        fields = '__all__'
        read_only_fields = (
            'id', 
            'created_at', 
            'updated_at'
        ) 


    