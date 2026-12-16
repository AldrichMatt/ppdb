from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from rest_framework.validators import UniqueValidator
from django.contrib.auth import get_user_model

User = get_user_model()

class ChangePasswordSerializer(serializers.Serializer):
    old_password = serializers.CharField(
        write_only=True,
        required=True
    )

    new_password = serializers.CharField(
        write_only=True,
        required=True
    )

    new_password_confirmation = serializers.CharField(
        write_only=True,
        required=True
    )

    def validate_old_password(self, value):
        user = self.context['request'].user

        if not user.check_password(value):
            raise serializers.ValidationError(
                "Password lama tidak sesuai."
            )

        return value

    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password_confirmation']:
            raise serializers.ValidationError({
                'new_password_confirmation':
                    'Konfirmasi password baru tidak cocok.'
            })

        user = self.context['request'].user

        validate_password(
            attrs['new_password'],
            user=user
        )

        if user.check_password(attrs['new_password']):
            raise serializers.ValidationError({
                'new_password':
                    'Password baru harus berbeda dari password lama.'
            })

        return attrs

class AdminUserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        required=False
    )

    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'username',
            'email',
            'role',
            'is_active',
            'password',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
        ]

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        password = validated_data.pop('password', None)

        if not password:
            raise serializers.ValidationError({
                'password': 'Password wajib diisi.'
            })

        user = User.objects.create_user(
            password=password,
            **validated_data
        )

        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if password:
            instance.set_password(password)

        instance.save()
        return instance


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(
        write_only=True,
        min_length=8
    )

    password_confirmation = serializers.CharField(
        write_only=True
    )

    class Meta:
        model = User
        fields = [
            'full_name',
            'username',
            'email',
            'password',
            'password_confirmation',
        ]

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirmation']:
            raise serializers.ValidationError({
                'password_confirmation': 'Konfirmasi password tidak cocok.'
            })

        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirmation')

        user = User.objects.create_user(
            **validated_data,
            role='utama'
        )

        return user

class CurrentUserSerializer(serializers.ModelSerializer):
    class Meta : 
        model = User
        fields = [
            'id',
            'full_name',
            'username',
            'email',
            'role'  ,
        ]

class UserSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(max_length=100)
    username = serializers.CharField(
        max_length=50,
        # validators=[
        #     UniqueValidator(
        #         queryset=User.objects.all(),
        #         message="Username sudah digunakan."
        #     )
        # ]
    )
    password = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=False
    )
    email = serializers.EmailField(
        validators=[
            UniqueValidator(
                queryset=User.objects.all(),
                message="Email sudah terdaftar."
            )
        ]
    )
    role = serializers.ChoiceField(choices=[('admin', 'Admin'), ('utama', 'Utama')], default='utama')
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

        queryset = User.objects.filter(username=value)

        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError(
                "Username sudah digunakan."
        )

        return value

    def validate_email(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Email tidak boleh kosong.")

        queryset = User.objects.filter(email=value)
        
        if self.instance:
            queryset = queryset.exclude(pk=self.instance.pk)

        if queryset.exists():
            raise serializers.ValidationError(
                "Email sudah digunakan."
        )

        return value

    def validate_password(self, value):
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

    def create(self, validated_data):
        password = validated_data.pop('password')

        user = User(**validated_data)
        user.set_password(password)
        user.save()

        return user

    def update(self, instance, validated_data):
        password = validated_data.pop('password', None)

        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        if password:
            instance.set_password(password)

        instance.save()

        return instance
    
    
    
    class Meta:
        model = User
        fields = [
            'id',
            'full_name',
            'username',
            'email',
            'password',
            'role',
            'is_active',
            'last_login',
        ]
        read_only_fields = [
            'id',
            'role',
            'is_active',
            'last_login', 
            'created_at', 
            'updated_at'
        ]