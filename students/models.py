from django.db import models

class Student(models.Model):
    name = models.CharField(max_length=20)
    course = models.CharField(max_length=50)
    duration = models.CharField(max_length=20)
    phone = models.CharField(max_length=15)
    email = models.EmailField()
    status = models.CharField(max_length=20)
    password = models.CharField(max_length=128, null=True, blank=True)
       
    def __str__(self):
        return self.name