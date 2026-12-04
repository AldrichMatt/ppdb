from rest_framework import serializers
from .models import Facility

class FacilitySerializer(serializers.ModelSerializer):
    name = serializers.CharField(max_length=100)
    description = serializers.CharField()
    image = serializers.ImageField(required=False, allow_null=True)
    order = serializers.IntegerField(default=0)

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Nama fasilitas tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Nama fasilitas minimal 3 karakter.")

        return value

    class Meta:
        model = Facility
        fields = '__all__'
        read_only_fields = (
            'id', 
            'created_at', 
            'updated_at'
        )