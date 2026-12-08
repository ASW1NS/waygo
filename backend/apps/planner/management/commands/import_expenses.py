
import csv
from pathlib import Path
from decimal import Decimal, InvalidOperation

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.planner.models import DestinationExpense


class Command(BaseCommand):
    help = "Import or update destination expenses from CSV"

    def handle(self, *args, **options):

        csv_path = (
            Path(__file__).resolve().parents[4]
            / "datasets"
            / "expenses"
            / "destination_expenses.csv"
        )

        if not csv_path.exists():
            raise CommandError(f"Dataset not found: {csv_path}")

        created_count = 0
        updated_count = 0

        required_columns = [
            "destination",
            "state",
            "budget_daily_cost",
            "budget_accommodation_cost",
            "budget_food_cost",
            "budget_transport_cost",
            "budget_activities_cost",
            "midrange_daily_cost",
            "midrange_accommodation_cost",
            "midrange_food_cost",
            "midrange_transport_cost",
            "midrange_activities_cost",
        ]

        with open(
            csv_path,
            mode="r",
            encoding="utf-8-sig",
            newline=""
        ) as file:

            reader = csv.DictReader(file)

            missing_columns = [
                column for column in required_columns
                if column not in (reader.fieldnames or [])
            ]

            if missing_columns:
                raise CommandError(
                    f"Missing CSV columns: {', '.join(missing_columns)}"
                )

            with transaction.atomic():

                for row_number, row in enumerate(reader, start=2):

                    try:
                        defaults = {
                            "budget_daily_cost": Decimal(
                                row["budget_daily_cost"]
                            ),
                            "budget_accommodation_cost": Decimal(
                                row["budget_accommodation_cost"]
                            ),
                            "budget_food_cost": Decimal(
                                row["budget_food_cost"]
                            ),
                            "budget_transport_cost": Decimal(
                                row["budget_transport_cost"]
                            ),
                            "budget_activities_cost": Decimal(
                                row["budget_activities_cost"]
                            ),
                            "midrange_daily_cost": Decimal(
                                row["midrange_daily_cost"]
                            ),
                            "midrange_accommodation_cost": Decimal(
                                row["midrange_accommodation_cost"]
                            ),
                            "midrange_food_cost": Decimal(
                                row["midrange_food_cost"]
                            ),
                            "midrange_transport_cost": Decimal(
                                row["midrange_transport_cost"]
                            ),
                            "midrange_activities_cost": Decimal(
                                row["midrange_activities_cost"]
                            ),
                        }

                    except (InvalidOperation, ValueError, TypeError):
                        raise CommandError(
                            f"Invalid expense value at CSV row {row_number}"
                        )

                    if any(value < 0 for value in defaults.values()):
                        raise CommandError(
                            f"Negative expense value at CSV row {row_number}"
                        )

                    destination = row["destination"].strip()
                    state = row["state"].strip()

                    if not destination or not state:
                        raise CommandError(
                            f"Missing destination or state at row {row_number}"
                        )

                    _, created = DestinationExpense.objects.update_or_create(
                        destination=destination,
                        state=state,
                        defaults=defaults
                    )

                    if created:
                        created_count += 1
                    else:
                        updated_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f"Import completed. Created: {created_count}, "
                f"Updated: {updated_count}, "
                f"Total processed: {created_count + updated_count}"
            )
        )
