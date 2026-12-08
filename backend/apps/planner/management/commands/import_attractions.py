
import csv
from pathlib import Path

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from apps.planner.models import Attraction


class Command(BaseCommand):
    help = "Import or update tourist attractions from places.csv"

    def handle(self, *args, **options):
        csv_path = (
            Path(__file__).resolve().parents[4]
            / "datasets"
            / "attractions"
            / "places.csv"
        )

        if not csv_path.exists():
            raise CommandError(f"Dataset not found: {csv_path}")

        created_count = 0
        updated_count = 0

        with open(
            csv_path,
            mode="r",
            encoding="utf-8-sig",
            newline=""
        ) as file:

            reader = csv.DictReader(file)

            required_columns = [
                "Zone",
                "State",
                "City",
                "Name",
                "Type",
                "time needed to visit in hrs",
                "Entrance Fee in INR",
                "Significance",
                "Best Time to visit",
            ]

            missing_columns = [
                column for column in required_columns
                if column not in (reader.fieldnames or [])
            ]

            if missing_columns:
                raise CommandError(
                    f"Missing CSV columns: {', '.join(missing_columns)}"
                )

            with transaction.atomic():
                for row in reader:

                    name = row["Name"].strip()
                    city = row["City"].strip()
                    state = row["State"].strip()

                    entrance_fee = int(row["Entrance Fee in INR"])

                    # Preserve our manually reviewed fee correction.
                    if (
                        name == "Thiksey Monastery"
                        and city == "Leh"
                        and state == "Ladakh"
                    ):
                        entrance_fee = 30

                    _, created = Attraction.objects.update_or_create(
                        name=name,
                        city=city,
                        state=state,
                        defaults={
                            "zone": row["Zone"].strip(),
                            "attraction_type": row["Type"].strip(),
                            "visit_duration_hours": row[
                                "time needed to visit in hrs"
                            ],
                            "entrance_fee_inr": entrance_fee,
                            "significance": row["Significance"].strip(),
                            "best_time_to_visit": row[
                                "Best Time to visit"
                            ].strip(),
                        }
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
