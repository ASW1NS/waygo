
from django.urls import path
from .views import create_trip, my_trips, trip_details

urlpatterns = [
    path("generate/", create_trip, name="generate_trip"),
    path("my-trips/", my_trips, name="my_trips"),
    path("my-trips/<uuid:trip_id>/", trip_details, name="trip_details"),
]
