from rest_framework import serializers
from django.core.validators import URLValidator
from .models import SchoolProfile

class SchoolProfileSerializer(serializers.ModelSerializer):
    school_name = serializers.CharField(max_length=100)
    history = serializers.CharField()
    vision = serializers.CharField()
    mission = serializers.JSONField()
    welcome_message = serializers.CharField()
    headmaster_name = serializers.CharField(max_length=100)
    headmaster_image = serializers.ImageField(required=False, allow_null=True)
    banner_image = serializers.ImageField(required=False, allow_null=True)
    address = serializers.CharField(max_length=500)
    phone_number = serializers.CharField(max_length=20)
    email = serializers.EmailField(allow_blank=True, required=False)
    socials = serializers.JSONField()
    maps_embed = serializers.URLField(allow_blank=True, required=False)
    
    def validate_school_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Nama sekolah tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Nama sekolah minimal 3 karakter.")

        return value

    def validate_email(self, value):
        value = value.strip()

        return value

    def validate_phone_number(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError("Nomor telepon tidak boleh kosong.")

        if len(value) < 10:
            raise serializers.ValidationError("Nomor telepon minimal 10 karakter.")

        return value

    def validate_address(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError("Alamat sekolah tidak boleh kosong.")

        if len(value) < 10:
            raise serializers.ValidationError("Alamat sekolah minimal 10 karakter.")

        return value

    def validate_headmaster_name(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError("Nama kepala sekolah tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Nama kepala sekolah minimal 3 karakter.")

        return value

    def validate_welcome_message(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError("Sambutan kepala sekolah tidak boleh kosong.")

        if len(value) < 10:
            raise serializers.ValidationError("Sambutan kepala sekolah minimal 10 karakter.")

        return value

    def validate_history(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError("Sejarah sekolah tidak boleh kosong.")

        if len(value) < 10:
            raise serializers.ValidationError("Sejarah sekolah minimal 10 karakter.")

        return value

    def validate_vision(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError("Visi sekolah tidak boleh kosong.")

        if len(value) < 10:
            raise serializers.ValidationError("Visi sekolah minimal 10 karakter.")

        return value

    def validate_mission(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError("Misi sekolah tidak boleh kosong.")

        if len(value) < 10:
            raise serializers.ValidationError("Misi sekolah minimal 10 karakter.")

        return value

    def virtual_maps_embed(self, value):
        value = value.strip()
        validator = URLValidator()

        if not value:
            raise serializers.ValidationError("Embed maps tidak boleh kosong.")

        if validator(value) is not None:
            raise serializers.ValidationError("Embed maps tidak valid.")

        return value

    def validate_socials(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError("Sosial media harus berupa objek JSON.")

        for key, url in value.items():
            if not isinstance(url, str):
                raise serializers.ValidationError(f"URL untuk {key} harus berupa string.")
            validator = URLValidator()
            try:
                validator(url)
            except Exception:
                raise serializers.ValidationError(f"URL untuk {key} tidak valid.")

        return value

    class Meta:
        model = SchoolProfile
        fields = '__all__'
        read_only_fields = (
            'id',
            'updated_by',
            'created_at', 
            'updated_at'
        )