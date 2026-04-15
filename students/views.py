import json
from functools import wraps

from django.http import JsonResponse
from django.contrib.auth.hashers import make_password, check_password
from django.core.mail import send_mail
from django.conf import settings
from django.views.decorators.csrf import csrf_exempt

from rest_framework_simplejwt.tokens import RefreshToken, AccessToken
from rest_framework_simplejwt.exceptions import TokenError

from .models import Student, Admin


# ─────────────────────────── HELPERS ─────────────────────────────── #

def _get_tokens(admin):
    refresh = RefreshToken()
    refresh["admin_id"] = admin.id
    refresh["email"]    = admin.email
    refresh["name"]     = admin.name
    return {
        "refresh": str(refresh),
        "access":  str(refresh.access_token),
    }





def jwt_required(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):

        auth = request.META.get("HTTP_AUTHORIZATION")

        if not auth:
            return JsonResponse({"error": "Token missing"}, status=401)

        parts = auth.split(" ")

        if len(parts) != 2 or parts[0] != "Bearer":
            return JsonResponse({"error": "Invalid token format"}, status=401)

        token = parts[1]

        if not token or token in ["null", "undefined"]:
            return JsonResponse({"error": "Invalid token value"}, status=401)

        try:
            access = AccessToken(token)
            admin_id = access.get("admin_id")

            request.admin = Admin.objects.get(id=admin_id)

        except Exception:
            return JsonResponse({"error": "Invalid or expired token"}, status=401)

        return view_func(request, *args, **kwargs)

    return wrapper

# ─────────────────────────── AUTH ────────────────────────────────── #

@csrf_exempt
def signup(request):
    """POST /api/auth/signup/"""
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed."}, status=405)
    try:
        data     = json.loads(request.body)
        name     = data.get("name", "").strip()
        email    = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not name or not email or not password:
            return JsonResponse({"error": "All fields are required."}, status=400)
        if Admin.objects.filter(email=email).exists():
            return JsonResponse({"error": "Email already registered."}, status=409)

        admin = Admin.objects.create(
            name=name, email=email, password=make_password(password)
        )
        tokens = _get_tokens(admin)
        return JsonResponse({
            "message": "Account created successfully.",
            "admin":   {"id": admin.id, "name": admin.name, "email": admin.email},
            **tokens,
        }, status=201)

    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON."}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@csrf_exempt
def login(request):
    """POST /api/auth/login/"""
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed."}, status=405)
    try:
        data     = json.loads(request.body)
        email    = data.get("email", "").strip().lower()
        password = data.get("password", "")

        if not email or not password:
            return JsonResponse({"error": "Email and password are required."}, status=400)

        admin = Admin.objects.filter(email=email).first()
        if not admin:
            return JsonResponse({"error": "No account found with this email."}, status=404)
        if not check_password(password, admin.password):
            return JsonResponse({"error": "Incorrect password."}, status=401)

        tokens = _get_tokens(admin)
        return JsonResponse({
            "message": "Login successful.",
            "admin":   {"id": admin.id, "name": admin.name, "email": admin.email},
            **tokens,
        })

    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON."}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@csrf_exempt
def api_token_refresh(request):
    """POST /api/auth/token/refresh/"""
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed."}, status=405)
    try:
        data = json.loads(request.body)
        refresh_str = data.get("refresh", "")
        if not refresh_str:
            return JsonResponse({"error": "Refresh token is required."}, status=400)
        refresh = RefreshToken(refresh_str)
        return JsonResponse({"access": str(refresh.access_token)})
    except TokenError:
        return JsonResponse({"error": "Invalid or expired refresh token."}, status=401)
    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON."}, status=400)


@csrf_exempt
def api_forgot_password(request):
    """POST /api/auth/forgot-password/"""
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed."}, status=405)
    try:
        data  = json.loads(request.body)
        email = data.get("email", "").strip().lower()
        if not email:
            return JsonResponse({"error": "Email is required."}, status=400)

        admin = Admin.objects.filter(email=email).first()
        if not admin:
            return JsonResponse({"error": "No account found with this email."}, status=404)

        temp_password    = "Temp@1234"
        admin.password   = make_password(temp_password)
        admin.save()

        send_mail(
            "AcademiaDB – Temporary Password",
            f"Hi {admin.name},\n\nYour temporary password is: {temp_password}\n\nPlease log in and change it immediately.",
            settings.DEFAULT_FROM_EMAIL,
            [email],
            fail_silently=False,
        )
        return JsonResponse({"message": "Temporary password sent to your email."})

    except json.JSONDecodeError:
        return JsonResponse({"error": "Invalid JSON."}, status=400)
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


# ─────────────────────────── STUDENTS ────────────────────────────── #



@jwt_required
def get_students(request):
    if request.method != "GET":
        return JsonResponse({"error": "Method not allowed."}, status=405)

    students = list(
        Student.objects.order_by("-created_at").values(
            "id", "name", "course", "duration", "phone", "email", "status"
        )
    )

    return JsonResponse({"students": students}, safe=False)




@csrf_exempt
@jwt_required
def add_student(request):
    if request.method != "POST":
        return JsonResponse({"error": "Method not allowed."}, status=405)

    try:
        data = json.loads(request.body or "{}")

        student = Student.objects.create(
            name=data.get("name"),
            course=data.get("course"),
            duration=data.get("duration"),
            phone=data.get("phone"),
            email=data.get("email"),
            status=data.get("status", "Active"),
        )

        return JsonResponse({"success": True, "student_id": student.id}, status=201)

    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=400)


@csrf_exempt
@jwt_required
def update_student(request, id):
    """PUT /api/students/update/<id>/"""
    if request.method != "PUT":
        return JsonResponse({"error": "Method not allowed."}, status=405)
    try:
        data    = json.loads(request.body)
        student = Student.objects.get(id=id)
        student.name     = data.get("name",     student.name)
        student.course   = data.get("course",   student.course)
        student.duration = data.get("duration", student.duration)
        student.phone    = data.get("phone",    student.phone)
        student.email    = data.get("email",    student.email)
        student.status   = data.get("status",   student.status)
        student.save()
        return JsonResponse({"success": True})
    except Student.DoesNotExist:
        return JsonResponse({"error": "Student not found."}, status=404)
    except Exception as e:
        return JsonResponse({"success": False, "error": str(e)}, status=400)


@csrf_exempt
@jwt_required
def delete_student(request, id):
    """DELETE /api/students/delete/<id>/"""
    if request.method != "DELETE":
        return JsonResponse({"error": "Method not allowed."}, status=405)
    try:
        student = Student.objects.get(id=id)
        student.delete()
        return JsonResponse({"success": True})
    except Student.DoesNotExist:
        return JsonResponse({"error": "Student not found."}, status=404)