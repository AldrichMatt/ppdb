from rest_framework import serializers
from .models import Program

class ProgramSerializer(serializers.ModelSerializer):
    name = serializers.CharField(max_length=100)
    type = serializers.ChoiceField(choices=[
        ('program', 'Program'), 
        ('ekstrakurikuler', 'Ekstrakurikuler')
    ])
    description = serializers.CharField()
    image = serializers.ImageField(required=False, allow_null=True)
    order = serializers.IntegerField(min_value=0)

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Nama program tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Nama program minimal 3 karakter.")

        return value

    def validate_description(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Deskripsi program tidak boleh kosong.")

        if len(value) < 10:
            raise serializers.ValidationError("Deskripsi program minimal 10 karakter.")

        return value

    def validate_type(self, value):
        if value not in ['program', 'ekstrakurikuler']:
            raise serializers.ValidationError("Tipe program tidak valid.")

        return value
    
    class Meta:
        model = Program
        fields = '__all__'
        read_only_fields = (
            'id', 
            'created_at', 
            'updated_at'
        )