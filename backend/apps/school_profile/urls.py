from rest_framework.routers import DefaultRouter

from .views import SchoolProfileViewSet

router = DefaultRouter()
router.register(
    r'school-profiles', 
    SchoolProfileViewSet, 
    basename='school-profile'
)

urlpatterns = router.urls