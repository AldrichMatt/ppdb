from rest_framework import serializers
from rest_framework.validators import UniqueValidator
from .models import User

class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(max_length=100)
    username = serializers.CharField(
        max_length=50,
        validators=[
            UniqueValidator(
                queryset=User.objects.all(),
                message="Username sudah digunakan."
            )
        ]
    )
    password = serializers.CharField(max_length=128, write_only=True)
    email = serializers.EmailField(
        validators=[
            UniqueValidator(
                queryset=User.objects.all(),
                message="Email sudah digunakan."
            )
        ]
    )
    role = serializers.ChoiceField(choices=[('admin', 'Admin'), ('utama', 'Utama')], default='admin')
    is_active = serializers.BooleanField(default=True)

    def validate_full_name(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Nama lengkap tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Nama lengkap minimal 3 karakter.")

        if any(char.isdigit() for char in value) :
            raise serializers.ValidationError("Nama lengkap tidak boleh mengandung angka.")
        
        if not all(char.isalpha() or char.isspace() for char in value):
            raise serializers.ValidationError(
                "Nama lengkap hanya boleh berisi huruf"
            )

        return value

    def validate_username(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Username tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Username minimal 3 karakter.")

        return value

    def validate_email(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Email tidak boleh kosong.")

        return value

    def validate_password(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Password tidak boleh kosong.")

        if len(value) < 6:
            raise serializers.ValidationError("Password minimal 6 karakter.")

        if not any(char.isdigit() for char in value):
            raise serializers.ValidationError("Password harus mengandung setidaknya satu angka.")

        if not any(char.isalpha() for char in value):
            raise serializers.ValidationError("Password harus mengandung setidaknya satu huruf.")

        if not any(char.isupper() for char in value):
            raise serializers.ValidationError("Password harus mengandung setidaknya satu huruf kapital.")

        if not any(char in "!@#$%^&*()-_=+[{]}\\|;:'\",<.>/?`~" for char in value):
            raise serializers.ValidationError("Password harus mengandung setidaknya satu karakter spesial/simbol.")

        return value

    def validate_role(self, value):
        if value not in ['admin', 'utama']:
            raise serializers.ValidationError("Role tidak valid.")

        return value
    
    
    
    class Meta:
        model = User
        fields = '__all__'
        read_only_fields = (
            'id', 
            'last_login', 
            'created_at', 
            'updated_at'
        )