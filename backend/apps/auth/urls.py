from django.urls import path
from apps.users.views import CurrentUserView, RegisterView, ChangePasswordView
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenBlacklistView
)

urlpatterns = [
    path(
        'login/',
        TokenObtainPairView.as_view(),
        name='token_obtain_pair'
    ),
    path(
        'refresh/',
        TokenRefreshView.as_view(),
        name='token_refresh'
    ),
    path(
        'logout/',
        TokenBlacklistView.as_view(),
        name='token_blacklist'
    ),
    path(
        'me/',
        CurrentUserView.as_view(),
        name="current_user"
    ),
    path(
        'register/',
        RegisterView.as_view(),
        name="register"
    ),
    path(
        'change-password/',
        ChangePasswordView.as_view(),
        name="change_password"
    ),

]