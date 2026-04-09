from django.shortcuts import render, redirect
from django.http import JsonResponse
import json
from .models import Student
from django.core.mail import send_mail
from django.conf import settings
from django.contrib import messages
from django.contrib.auth.hashers import make_password, check_password


def login_page(request):
    return render(request, "loginpg.html")

def signup(request):
    if request.method == "POST":
        email = request.POST.get('email')
        password = request.POST.get('password')

        if Student.objects.filter(email=email).exists():
            messages.error(request, "Email already exists")
            return redirect('signup')

        student = Student(email=email)
        student.password = make_password(password)
        student.save()

        request.session['prefill_email'] = email
        messages.success(request, "Signup successful! Please login.")
        return redirect('login')

    return render(request, "signup.html")

def login(request):
    email_prefill = request.session.pop('prefill_email', '')

    if request.method == "POST":
        username = request.POST.get('username')
        password = request.POST.get('password')

        try:
            student = Student.objects.get(email=username)
            if student.password and check_password(password, student.password):
                request.session['user'] = username
                return redirect('dashboard')
            else:
                messages.error(request, "Invalid password")
        except Student.DoesNotExist:
            messages.error(request, "User not found")

    return render(request, "loginpg.html", {"email_prefill": email_prefill})


def forgot_password(request):
    if request.method == "POST":
        email = request.POST.get("email")
        try:
            student = Student.objects.get(email=email)
            temp_password = "Temp1234"
            student.password = make_password(temp_password)
            student.save()

            send_mail(
                "Your Temporary Password",
                f"Hello {getattr(student, 'name', 'Student')},\n\n"
                f"Your temporary password is: {temp_password}\n"
                f"Please login and change it immediately.",
                settings.DEFAULT_FROM_EMAIL,
                [email],
                fail_silently=False,
            )
            messages.success(request, "Temporary password sent to your email.")
        except Student.DoesNotExist:
            messages.error(request, "Email not found in our records.")

        return redirect('forgot_password')

    return render(request, "forgot_password.html")


def dashboard(request):
    if not request.session.get('user'):
        return redirect('login_page')
    return render(request, "dashboard.html")


def students(request):
    if not request.session.get("user"):
        return redirect("login_page")
    return render(request, "students.html")


def get_students(request):
    if request.method == "GET":
        students = list(Student.objects.values(
            'id', 'name', 'course', 'duration', 'phone', 'email', 'status'
        ))
        return JsonResponse(students, safe=False)

    if request.method == "POST":
        data = json.loads(request.body)
        student = Student.objects.create(
            name=data.get("name"),
            course=data.get("course"),
            duration=data.get("duration"),
            phone=data.get("phone"),
            email=data.get("email"),
            status=data.get("status")
        )
        return JsonResponse({"success": True})


def delete_student(request, id):
    try:
        student = Student.objects.get(id=id)
        student.delete()
        return JsonResponse({"success": True})
    except Student.DoesNotExist:
        return JsonResponse({"error": "Student not found"}, status=404)
    
def logout_view(request):
    request.session.flush()
    return redirect('login')