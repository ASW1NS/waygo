from django.db import models
import uuid
from django.conf import settings

#attraction model to store information about tourist attractions
class Attraction(models.Model):
    name = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    zone = models.CharField(max_length=50)

    attraction_type = models.CharField(max_length=100)

    visit_duration_hours = models.DecimalField(
        max_digits=5,
        decimal_places=2
    )

    entrance_fee_inr = models.PositiveIntegerField()

    significance = models.CharField(max_length=100)
    best_time_to_visit = models.CharField(max_length=100)

    class Meta:
        ordering = ["name"]

    def __str__(self):
        return f"{self.name}, {self.city}"


    #destination expense model to store information about the average daily expenses for a destination
class DestinationExpense(models.Model):
    destination = models.CharField(max_length=150)
    state = models.CharField(max_length=100)

    midrange_daily_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    midrange_accommodation_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    midrange_food_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    midrange_transport_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    midrange_activities_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    budget_daily_cost = models.DecimalField(
    max_digits=10,
    decimal_places=2,
    default=0
    )

    budget_accommodation_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    budget_food_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    budget_transport_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    budget_activities_cost = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    class Meta:
        ordering = ["destination"]
        constraints = [
        models.UniqueConstraint(
            fields=["destination", "state"],
            name="unique_destination_state"
        )
        ]

    def __str__(self):
        return f"{self.destination}, {self.state}"

#trip model to store information about a user's trip
class Trip(models.Model):

    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="trips"
    )
    destination = models.CharField(max_length=150)

    number_of_people = models.PositiveIntegerField()

    number_of_days = models.PositiveIntegerField()

    itinerary = models.JSONField(default=dict)

    expense_breakdown = models.JSONField(default=dict)

    total_expense = models.DecimalField(
    max_digits=12,
    decimal_places=2,
    default=0
    )

    expense_per_person = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    status = models.CharField(
        max_length=20,
        choices=[
            ("planned", "Planned"),
            ("completed", "Completed"),
            ("cancelled", "Cancelled"),
        ],
        default="planned"
    )