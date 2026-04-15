"""
URL configuration for student_project project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from django.http import JsonResponse
from students import views

def home(request):
    return JsonResponse({"message": "Student Management API Running"})

urlpatterns = [
    path("", home),

    path("admin/", admin.site.urls),

    # JWT Auth API
    path("api/auth/signup/", views.signup, name="signup"),

    path("api/auth/login/", views.login, name="login"),
    # path("api/auth/token/refresh/", views.api_token_refresh, name="api_token_refresh"),
    path("api/auth/forgot-password/", views.api_forgot_password, name="api_forgot_password"),

    # Students API
    path("api/students/", views.get_students, name="get_students"),
    path("api/students/add/", views.add_student, name="add_student"),
    path("api/students/update/<int:id>/", views.update_student, name="update_student"),
    path("api/students/delete/<int:id>/", views.delete_student, name="delete_student"),
    
  

]