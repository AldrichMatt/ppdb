from rest_framework import serializers
from .models import Content 
from apps.categories.models import Category
from django.utils import timezone


class ContentSerializer(serializers.ModelSerializer):
    type = serializers.ChoiceField(choices=Content._meta.get_field('type').choices)
    category = serializers.PrimaryKeyRelatedField(queryset=Content._meta.get_field('category').related_model.objects.all(), required=False, allow_null=True)
    title = serializers.CharField(max_length=200)
    slug = serializers.SlugField(max_length=220)
    description = serializers.CharField(max_length=300, required=False, allow_blank=True)
    content = serializers.CharField(required=False, allow_blank=True)
    image = serializers.ImageField(required=False, allow_null=True)
    date_of_event = serializers.DateTimeField(required=False, allow_null=True)
    location = serializers.CharField(max_length=150, required=False, allow_blank=True)
    status = serializers.ChoiceField(choices=Content._meta.get_field('status').choices)
    order = serializers.IntegerField(default=0)
    published_at = serializers.DateTimeField(required=False, allow_null=True)
    archived_at = serializers.DateTimeField(required=False, allow_null=True)
    made_by = serializers.PrimaryKeyRelatedField(queryset=Content._meta.get_field('made_by').related_model.objects.all())
    updated_by = serializers.PrimaryKeyRelatedField(queryset=Content._meta.get_field('updated_by').related_model.objects.all())


    def validate_title(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Judul konten tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Judul konten minimal 3 karakter.")

        return value

    def validate_type(self, value):
        if value not in dict(Content._meta.get_field('type').choices).keys():
            raise serializers.ValidationError("Tipe konten tidak valid.")
        return value

    def validate_made_by(self, value):
        if not value:
            raise serializers.ValidationError("Pembuat konten tidak boleh kosong.")
        if not value.is_active:
            raise serializers.ValidationError("Pembuat konten harus merupakan pengguna aktif.")
        return value

    def validate_updated_by(self, value):
        if not value:
            raise serializers.ValidationError("Pembaru konten tidak boleh kosong.")
        if not value.is_active:
            raise serializers.ValidationError("Pembaru konten harus merupakan pengguna aktif.")
        return value

    def validate_status(self, value):
        if value not in dict(Content._meta.get_field('status').choices).keys():
            raise serializers.ValidationError("Status konten tidak valid.")
        return value

    def validate_location(self, value):
        if value and len(value) > 150:
            raise serializers.ValidationError("Lokasi konten tidak boleh lebih dari 150 karakter.")
        return value

    def validate_description(self, value):
        if value and len(value) > 300:
            raise serializers.ValidationError("Deskripsi konten tidak boleh lebih dari 300 karakter.")

        if value and len(value) < 3:
            raise serializers.ValidationError("Deskripsi konten minimal 3 karakter.")
        return value

    def validate_slug(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Slug konten tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Slug konten minimal 3 karakter.")

        return value

    

    class Meta:
        model = Content
        fields = '__all__'
        read_only_fields = (
            'id', 
            'created_at'
        )