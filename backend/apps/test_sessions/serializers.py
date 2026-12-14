from rest_framework import serializers
from .models import TestSession
from apps.registrations.models import Registration

class TestSessionSerializer(serializers.ModelSerializer):
    registration = serializers.PrimaryKeyRelatedField(queryset=TestSession.objects.all())
    code = serializers.CharField(max_length=20)
    session_name = serializers.CharField(max_length=100)
    test_date = serializers.DateField()
    start_time = serializers.TimeField()
    end_time = serializers.TimeField()
    capacity = serializers.IntegerField()


    def validate_code(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Kode sesi tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Kode sesi minimal 3 karakter.")

        return value

    def validate_session_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Nama sesi tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Nama sesi minimal 3 karakter.")

        return value

    
    def validate(self, attrs):
        registration = attrs.get('registration')
        test_date = attrs.get('test_date')

        if test_date < registration.open_registration_date:
            raise serializers.ValidationError({
                'test_date': 'Tanggal tes tidak boleh sebelum tanggal pembukaan pendaftaran.'
            })

        if test_date > registration.close_registration_date:
            raise serializers.ValidationError({
                'test_date': 'Tanggal tes tidak boleh setelah tanggal penutupan pendaftaran.'
            })

        return attrs

    def validate_end_time(self, value):
        start_time = self.initial_data.get('start_time')
        if start_time and value <= start_time:
            raise serializers.ValidationError("Waktu selesai harus lebih besar dari waktu mulai.")

        return value

    def validate_capacity(self, value):
        if value < 0:
            raise serializers.ValidationError("Kapasitas sesi tidak boleh negatif.")

        return value

    class Meta:
        model = TestSession
        fields = '__all__'
        read_only_fields = (
            'id', 
            'created_at', 
            'updated_at'
        )