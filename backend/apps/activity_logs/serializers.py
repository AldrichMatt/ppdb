from rest_framework import serializers
from .models import Logs

class LogsSerializer(serializers.ModelSerializer):
    user = serializers.PrimaryKeyRelatedField(queryset=Logs._meta.get_field('user').related_model.objects.all(), required=False, allow_null=True)
    action = serializers.CharField(max_length=255)
    object_type = serializers.CharField(max_length=50)
    object_id = serializers.IntegerField()
    old_data = serializers.JSONField(required=False, allow_null=True)
    new_data = serializers.JSONField(required=False, allow_null=True)
    ip_address = serializers.IPAddressField(required=False, allow_null=True)
    created_at = serializers.DateTimeField(read_only=True)

    class Meta:
        model = Logs
        fields = '__all__'
        read_only_fields = ('id', 'created_at')