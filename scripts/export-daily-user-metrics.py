"""Export daily account counts from a DuaPractice SQLite database."""
import argparse
import csv
import sqlite3
import sys
from datetime import date, datetime, timedelta, timezone
from pathlib import Path

VIETNAM = timezone(timedelta(hours=7))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("database", type=Path)
    parser.add_argument("--through", type=date.fromisoformat,
                        default=datetime.now(VIETNAM).date())
    args = parser.parse_args()

    uri = args.database.resolve().as_uri() + "?mode=ro"
    with sqlite3.connect(uri, uri=True) as db:
        counts = {
            date.fromisoformat(day): count
            for day, count in db.execute("""
                SELECT date(created_at / 1000, 'unixepoch', '+7 hours'), count(*)
                FROM users
                WHERE role <> 'admin'
                GROUP BY 1
            """)
        }

    writer = csv.writer(sys.stdout)
    writer.writerow(["Date", "New Users", "Total Users", "Daily Active Users (DAU)"])
    if not counts:
        return

    day = min(counts)
    total = 0
    while day <= args.through:
        new_users = counts.get(day, 0)
        total += new_users
        writer.writerow([day.isoformat(), new_users, total, ""])
        day += timedelta(days=1)


if __name__ == "__main__":
    main()
