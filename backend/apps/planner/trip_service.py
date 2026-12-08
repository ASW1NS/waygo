
from decimal import Decimal

from apps.planner.models import Attraction, DestinationExpense
from apps.planner.utils.destination import normalize_destination


def get_destination_attractions(destination):
    """
    Retrieve all attractions available for a destination.
    """

    normalized_name = normalize_destination(destination)

    attractions = Attraction.objects.all()

    matching_attractions = [
        attraction
        for attraction in attractions
        if normalize_destination(attraction.city) == normalized_name
    ]

    return matching_attractions




def distribute_attractions(attractions, number_of_days):
    """
    Distribute attractions across the requested number of days,
    with a 6-hour daily sightseeing limit.
    """

    daily_limit = Decimal("6.0")

    itinerary = [[] for _ in range(number_of_days)]
    current_day = 0
    current_hours = Decimal("0.0")

    for attraction in attractions:

        duration = attraction.visit_duration_hours or Decimal("0.0")

        if current_hours + duration > daily_limit:
            if current_day < number_of_days - 1:
                current_day += 1
                current_hours = Decimal("0.0")
            else:
                break

        itinerary[current_day].append(attraction)
        current_hours += duration

    return itinerary




def calculate_trip_expenses(
    destination,
    number_of_people,
    number_of_days,
    travel_style="midrange"
):
    """
    Calculate estimated trip expenses using the selected travel style.
    """

    normalized_name = normalize_destination(destination)

    expense_records = DestinationExpense.objects.all()

    expense = next(
        (
            record
            for record in expense_records
            if normalize_destination(record.destination) == normalized_name
        ),
        None
    )

    if expense is None:
        raise ValueError(
            f"Expense data is not available for {destination}"
        )

    if travel_style not in ["budget", "midrange"]:
        raise ValueError(
            "Travel style must be either 'budget' or 'midrange'"
        )

    if travel_style == "budget":
        accommodation = expense.budget_accommodation_cost
        food = expense.budget_food_cost
        transport = expense.budget_transport_cost
        activities = expense.budget_activities_cost

    else:
        accommodation = expense.midrange_accommodation_cost
        food = expense.midrange_food_cost
        transport = expense.midrange_transport_cost
        activities = expense.midrange_activities_cost

    daily_per_person = accommodation + food + transport + activities

    total_expense = daily_per_person * number_of_people * number_of_days

    expense_per_person = daily_per_person * number_of_days

    return {
        "travel_style": travel_style,
        "daily_per_person": daily_per_person,
        "accommodation": accommodation * number_of_people * number_of_days,
        "food": food * number_of_people * number_of_days,
        "transport": transport * number_of_people * number_of_days,
        "activities": activities * number_of_people * number_of_days,
        "total_expense": total_expense,
        "expense_per_person": expense_per_person,
    }



def generate_trip(
    destination,
    number_of_people,
    number_of_days,
    travel_style="midrange"
):
    """
    Generate a complete trip itinerary and expense estimate.
    """

    # Validate destination
    if not destination or not destination.strip():
        raise ValueError("Destination cannot be empty")

    # Validate number of people
    if (
        isinstance(number_of_people, bool)
        or not isinstance(number_of_people, int)
        or number_of_people <= 0
    ):
        raise ValueError("Number of people must be a positive integer")

    # Validate number of days
    if (
        isinstance(number_of_days, bool)
        or not isinstance(number_of_days, int)
        or number_of_days <= 0
    ):
        raise ValueError("Number of days must be a positive integer")

    # Retrieve destination attractions
    attractions = get_destination_attractions(destination)

    if not attractions:
        raise ValueError(
            f"No attractions found for {destination}"
        )

    # Distribute attractions across requested days
    daily_itinerary = distribute_attractions(
        attractions,
        number_of_days
    )

    # Calculate trip expenses
    expenses = calculate_trip_expenses(
        destination=destination,
        number_of_people=number_of_people,
        number_of_days=number_of_days,
        travel_style=travel_style
    )

    # Convert attraction objects into dictionaries
    itinerary = []

    for day_number, attractions_for_day in enumerate(
        daily_itinerary,
        start=1
    ):
        day_data = []

        for attraction in attractions_for_day:
            day_data.append({
                "id": attraction.id,
                "name": attraction.name,
                "type": attraction.attraction_type,
                "duration_hours": str(attraction.visit_duration_hours),
                "entrance_fee": str(attraction.entrance_fee_inr),
                "significance": attraction.significance,
                "best_time_to_visit": attraction.best_time_to_visit,
            })

        itinerary.append({
            "day": day_number,
            "attractions": day_data
        })

    # Return complete trip information
    return {
        "destination": destination,
        "number_of_people": number_of_people,
        "number_of_days": number_of_days,
        "travel_style": travel_style,
        "itinerary": itinerary,
        "expenses": {
            key: str(value) if isinstance(value, Decimal) else value
            for key, value in expenses.items()
        },
    }
