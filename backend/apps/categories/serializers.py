from rest_framework import serializers
from .models import Category

class CategorySerializer(serializers.ModelSerializer):
    name = serializers.CharField(max_length=50)
    slug = serializers.SlugField(max_length=60)

    def validate_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Nama kategori tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Nama kategori minimal 3 karakter.")

        return value

    def validate_slug(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Slug kategori tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Slug kategori minimal 3 karakter.")

        return value

    class Meta:
        model = Category
        fields = '__all__'
        read_only_fields = (
            'id', 
            'created_at', 
            'updated_at'
        )