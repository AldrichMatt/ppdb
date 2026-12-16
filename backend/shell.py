from django.contrib.auth import get_user_model

User = get_user_model()

user = User.objects.create_user(
    full_name='Admin Dashboard',
    username='admin_test',
    email='admin@test.com',
    password='Password123!',
    role='admin'
)