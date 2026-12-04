from rest_framework import serializers
from .models import Prices

class PricesSerializer(serializers.ModelSerializer):
    component = serializers.CharField(max_length=100)
    amount = serializers.DecimalField(max_digits=12, decimal_places=0, required=False, allow_null=True)

    def validate_component(self, value):
        value = value.strip()
        if not value:
            raise serializers.ValidationError("Komponen harga tidak boleh kosong.")

        if len(value) < 3:
            raise serializers.ValidationError("Komponen harga minimal 3 karakter.")

        return value
    
    def validate_amount(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError("Harga tidak boleh negatif.")

        return value

    class Meta:
        model = Prices
        fields = '__all__'
        read_only_fields = (
            'id', 
            'created_at', 
            'updated_at'
        )