from rest_framework.routers import DefaultRouter

from .views import TestSessionViewSet

router = DefaultRouter()
router.register(
    r'test-sessions', 
    TestSessionViewSet, 
    basename='test-session'
)

urlpatterns = router.urls