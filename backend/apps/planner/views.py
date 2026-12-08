
from decimal import Decimal

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from apps.planner.models import Trip
from apps.planner.trip_service import generate_trip


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_trip(request):
    try:
        # Generate the itinerary and expense estimate
        result = generate_trip(
            destination=request.data.get("destination"),
            number_of_people=request.data.get("number_of_people"),
            number_of_days=request.data.get("number_of_days"),
            travel_style=request.data.get("travel_style", "midrange"),
        )

        expenses = result["expenses"]

        # Save the generated trip for the logged-in user
        trip = Trip.objects.create(
            user=request.user,
            destination=result["destination"],
            number_of_people=result["number_of_people"],
            number_of_days=result["number_of_days"],
            itinerary=result["itinerary"],
            expense_breakdown=expenses,
            total_expense=Decimal(expenses["total_expense"]),
            expense_per_person=Decimal(expenses["expense_per_person"]),
        )

        return Response(
            {
                "status": "success",
                "message": "Trip generated and saved successfully.",
                "trip": {
                    "id": str(trip.id),
                    "destination": trip.destination,
                    "number_of_people": trip.number_of_people,
                    "number_of_days": trip.number_of_days,
                    "itinerary": trip.itinerary,
                    "expenses": trip.expense_breakdown,
                    "total_expense": str(trip.total_expense),
                    "expense_per_person": str(trip.expense_per_person),
                    "travel_style": result["travel_style"],
                    "status": trip.status,
                },
            },
            status=status.HTTP_201_CREATED,
        )

    

    except ValueError as error:
        return Response(
            {"status": "error", "message": str(error)},
            status=status.HTTP_400_BAD_REQUEST,
        )


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_trips(request):
    # Retrieve only trips belonging to the logged-in user
    trips = Trip.objects.filter(user=request.user).order_by("-id")

    trip_list = []

    for trip in trips:
        trip_list.append({
            "id": str(trip.id),
            "destination": trip.destination,
            "number_of_people": trip.number_of_people,
            "number_of_days": trip.number_of_days,
            "total_expense": str(trip.total_expense),
            "expense_per_person": str(trip.expense_per_person),
            "status": trip.status,
        })

    return Response({
        "status": "success",
        "count": len(trip_list),
        "trips": trip_list,
    })



@api_view(["GET"])
@permission_classes([IsAuthenticated])
def trip_details(request, trip_id):
    try:
        # Retrieve the trip only if it belongs to the logged-in user
        trip = Trip.objects.get(
            id=trip_id,
            user=request.user
        )

    except Trip.DoesNotExist:
        return Response(
            {
                "status": "error",
                "message": "Trip not found."
            },
            status=status.HTTP_404_NOT_FOUND,
        )

    return Response({
        "status": "success",
        "trip": {
            "id": str(trip.id),
            "destination": trip.destination,
            "number_of_people": trip.number_of_people,
            "number_of_days": trip.number_of_days,
            "itinerary": trip.itinerary,
            "expenses": trip.expense_breakdown,
            "total_expense": str(trip.total_expense),
            "expense_per_person": str(trip.expense_per_person),
            "status": trip.status,
        }
    })
