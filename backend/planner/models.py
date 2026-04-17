from django.conf import settings
from django.db import models


class Trip(models.Model):
    """Main model that represents one user trip."""
    title = models.CharField(max_length=150)
    description = models.TextField(blank=True)
    start_date = models.DateField()
    end_date = models.DateField()
    budget = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='trips'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.owner.username})"


class Destination(models.Model):
    """Places that belong to a specific trip."""
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='destinations')
    city = models.CharField(max_length=100)
    country = models.CharField(max_length=100)
    arrival_date = models.DateField()
    departure_date = models.DateField()
    notes = models.TextField(blank=True)

    def __str__(self):
        return f"{self.city}, {self.country}"


class Activity(models.Model):
    STATUS_CHOICES = [
        ('planned', 'Planned'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]

    destination = models.ForeignKey(
        Destination,
        on_delete=models.CASCADE,
        related_name='activities'
    )
    title = models.CharField(max_length=150)
    description = models.TextField(blank=True)
    activity_date = models.DateField()
    cost = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='planned')

    def __str__(self):
        return self.title


class Expense(models.Model):
    CATEGORY_CHOICES = [
        ('food', 'Food'),
        ('transport', 'Transport'),
        ('hotel', 'Hotel'),
        ('entertainment', 'Entertainment'),
        ('other', 'Other'),
    ]

    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='expenses')
    title = models.CharField(max_length=150)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, default='other')
    expense_date = models.DateField()

    def __str__(self):
        return f"{self.title} - {self.amount}"


class Note(models.Model):
    trip = models.ForeignKey(Trip, on_delete=models.CASCADE, related_name='notes')
    title = models.CharField(max_length=150)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title
