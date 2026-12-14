from rest_framework.routers import DefaultRouter

from .views import LogsViewSet

router = DefaultRouter()
router.register(
    r'logs', 
    LogsViewSet, 
    basename='log'
)

urlpatterns = router.urls