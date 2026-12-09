from rest_framework.routers import DefaultRouter
from django.urls import path
from .views import (
    CategoryViewSet, ProductViewSet, CustomerViewSet,
    OrderViewSet, OrderItemViewSet, signup, login, chatbot, 
    dashboard_stats, admin_chatbot, visual_search, bargain_agent,
    review_summarizer
)

router = DefaultRouter()
router.register('categories', CategoryViewSet)
router.register('products', ProductViewSet)
router.register('customers', CustomerViewSet)
router.register('orders', OrderViewSet)
router.register('orderitems', OrderItemViewSet)

urlpatterns = router.urls + [
    path('signup/', signup, name='signup'),
    path('login/', login, name='login'),
    path('chatbot/', chatbot, name='chatbot'),
    path('dashboard-stats/', dashboard_stats, name='dashboard_stats'),
    path('admin-chatbot/', admin_chatbot, name='admin_chatbot'),
    path('visual-search/', visual_search, name='visual_search'),
    path('bargain/', bargain_agent, name='bargain_agent'),
    path('review-summary/', review_summarizer, name='review_summary'),
]