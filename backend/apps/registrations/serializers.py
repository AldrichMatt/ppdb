from rest_framework import serializers
from .models import Registration
from django.utils import timezone
from django.core.validators import URLValidator

class RegistrationSerializer(serializers.ModelSerializer):
    academic_year = serializers.CharField(max_length=9)
    open_registration_date = serializers.DateField(required=False, allow_null=True)
    close_registration_date = serializers.DateField(required=False, allow_null=True)
    quota = serializers.IntegerField(min_value=1)
    minimum_year_of_birth = serializers.IntegerField(required=False, allow_null=True)
    minimum_month_of_birth = serializers.IntegerField(required=False, allow_null=True)
    form_embed = serializers.URLField(required=False, allow_null=True)
    spreadsheet_embed = serializers.URLField(required=False, allow_null=True)
    apps_script_link = serializers.URLField(
        required=False,
        allow_blank=True,
        write_only=True
    )
    group_chat_link = serializers.URLField(required=False, allow_null=True)

    def validate_academic_year(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Tahun ajaran tidak boleh kosong.")

        if len(value) != 9 or not value[0:4].isdigit() or not value[5:9].isdigit() or value[4] != '/':
            raise serializers.ValidationError("Format tahun ajaran harus berupa 'YYYY/YYYY'.")

        return value

    def validate_open_registration_date(self, value):
        if value and self.initial_data.get('close_registration_date'):
            close_date = self.initial_data.get('close_registration_date')

            if value < timezone.now().date():
                raise serializers.ValidationError("Tanggal buka pendaftaran tidak boleh lebih kecil dari tanggal hari ini.")

            if value > close_date:
                raise serializers.ValidationError("Tanggal buka pendaftaran tidak boleh lebih besar dari tanggal tutup pendaftaran.")
        return value

    def validate_close_registration_date(self, value):
        if value and self.initial_data.get('open_registration_date'):
            open_date = self.initial_data.get('open_registration_date')

            if value < timezone.now().date():
                raise serializers.ValidationError("Tanggal tutup pendaftaran tidak boleh lebih kecil dari tanggal hari ini.")
            
            if value < open_date:
                raise serializers.ValidationError("Tanggal tutup pendaftaran tidak boleh lebih kecil dari tanggal buka pendaftaran.")
        return value

    def validate_quota(self, value):
        if value < 1:
            raise serializers.ValidationError("Kuota pendaftaran harus lebih besar dari 0.")
        return value

    def validate_minimum_year_of_birth(self, value):
        if value and (value < 1900 or value > timezone.now().year):
            raise serializers.ValidationError("Tahun lahir minimal harus lebih besar dari 1900 dan tidak boleh lebih besar dari tahun sekarang.")
        return value

    def validate_minimum_month_of_birth(self, value):
        if value and (value < 1 or value > 12):
            raise serializers.ValidationError("Bulan lahir minimal harus lebih besar dari 1 dan tidak boleh lebih besar dari 12.")
        return value

    def validate_form_embed(self, value):
        if value:
            validator = URLValidator()
            try:
                validator(value)
            except Exception:
                raise serializers.ValidationError("URL form embed tidak valid.")
        return value

    def validate_spreadsheet_embed(self, value):
        if value:
            validator = URLValidator()
            try:
                validator(value)
            except Exception:
                raise serializers.ValidationError("URL spreadsheet embed tidak valid.")
        return value

    def validate_apps_script_link(self, value):
        if value:
            validator = URLValidator()
            try:
                validator(value)
            except Exception:
                raise serializers.ValidationError("URL apps script link tidak valid.")
        return value

    def validate_group_chat_link(self, value):
        if value:
            validator = URLValidator()
            try:
                validator(value)
            except Exception:
                raise serializers.ValidationError("URL group chat link tidak valid.")
        return value

    def get_fields(self):
        fields = super().get_fields()

        request = self.context.get('request')

        # Spreadsheet embed hanya tersedia untuk admin aktif
        if not (
            request
            and request.user.is_authenticated
            and request.user.is_active
            and request.user.role == 'admin'
        ):
            fields.pop('spreadsheet_embed', None)

        return fields

    class Meta:
        model = Registration
        fields = '__all__'
        read_only_fields = (
            'id', 
            'updated_by',
            'created_at', 
            'updated_at'
        )