from rest_framework import serializers
from .models import Media

class MediaSerializer(serializers.ModelSerializer):
    filename = serializers.CharField(max_length=255)
    mime_type = serializers.CharField(max_length=50)
    alt_text = serializers.CharField(max_length=200, required=False, allow_null=True)

    def validate_filename(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Nama file tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Nama file minimal 3 karakter.")

        return value

    def validate_mime_type(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Tipe MIME tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Tipe MIME minimal 3 karakter.")

        return value

    class Meta:
        model = Media
        fields = '__all__'
        read_only_fields = (
            'id', 
            'uploaded_at'
        )