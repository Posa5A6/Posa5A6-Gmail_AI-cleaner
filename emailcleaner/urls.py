from django.urls import path
from .views import classify_email

urlpatterns = [
    path("api/classify-email/", classify_email),
]
