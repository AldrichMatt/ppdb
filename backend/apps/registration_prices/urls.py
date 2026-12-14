from rest_framework.routers import DefaultRouter

from .views import PricesViewSet

router = DefaultRouter()
router.register(
    r'prices', 
    PricesViewSet, 
    basename='price'
)

urlpatterns = router.urls