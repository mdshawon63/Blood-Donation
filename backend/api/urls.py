from django.urls import path

from . import views

urlpatterns = [
    path("health/", views.health),
    path("stats/", views.stats),

    path("auth/register/", views.register),
    path("auth/login/", views.login),
    path("auth/logout/", views.logout),
    path("auth/me/", views.me),

    path("donors/", views.DonorListAPI.as_view()),
    path("donors/<int:pk>/", views.DonorDetailAPI.as_view()),
    path("donors/<int:pk>/reveal/", views.reveal_phone),

    path("contacts/", views.my_contacts),
    path("contacts/<int:pk>/report/", views.report_contact),

    path("requests/", views.BloodRequestListAPI.as_view()),
    path("requests/my/", views.MyRequestsAPI.as_view()),
    path("requests/<int:pk>/", views.BloodRequestDetailAPI.as_view()),
]