from rest_framework.routers import DefaultRouter

from .views import UserViewSet, CurrentUserView

router = DefaultRouter()
router.register(
    r'users', 
    UserViewSet, 
    basename='user'
)

urlpatterns = router.urls