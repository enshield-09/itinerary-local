#!/usr/bin/env python3
"""
Prepare training data from app packages and generate full itinerary JSON.
Uses data from training/data/ - run this before train.py.
"""

import json
import random
from pathlib import Path
from datetime import datetime, timedelta

DATA_DIR = Path(__file__).parent / "data"
OUTPUT_FILE = Path(__file__).parent / "training_data.jsonl"


def load_json(name: str):
    with open(DATA_DIR / name, encoding="utf-8") as f:
        return json.load(f)


def get_price_range(budget: str) -> tuple:
    if budget == "Cheap":
        return (2000, 5000)
    if budget == "Moderate":
        return (8000, 15000)
    return (25000, 50000)


def get_flight_price(budget: str, location: str) -> str:
    base = {"Cheap": 25000, "Moderate": 55000, "Luxury": 120000, "High End": 100000}
    price = base.get(budget, 50000)
    return f"₹{price:,}"


def build_itinerary(pkg: dict, templates: dict) -> dict:
    """Generate full itinerary JSON from package data."""
    location = pkg["location"]
    days = pkg["days"]
    traveler = pkg["traveler"]
    budget = pkg["budget"]
    attractions = ", ".join(pkg.get("attractions", pkg.get("tags", []))[:3])

    loc_templates = templates.get(location, templates.get("Paris, France"))
    hotels_raw = loc_templates.get("hotels", ["Hotel A", "Hotel B", "Hotel C"])
    activities_raw = loc_templates.get("activities", ["Activity 1", "Activity 2", "Activity 3"])

    price_lo, price_hi = get_price_range(budget)
    flight_price = get_flight_price(budget, location)

    hotels = []
    for i, name in enumerate(hotels_raw[:3]):
        hotels.append({
            "name": name,
            "address": f"Main Street {100 + i}, {location}",
            "price_per_night": f"₹{random.randint(price_lo, price_hi):,}",
            "image_url": None,
            "coordinates": {"lat": 0.0, "lng": 0.0},
            "rating": round(4.0 + random.random() * 0.8, 1),
            "description": f"Comfortable stay in {location}"
        })

    daily_plan = []
    start = datetime.now()
    for d in range(1, days + 1):
        day_activities = []
        n_acts = min(3, len(activities_raw))
        chosen = random.sample(activities_raw, n_acts)
        times = ["Morning 9:00-11:00", "Afternoon 14:00-16:00", "Evening 18:00-20:00"]
        for i, act in enumerate(chosen):
            day_activities.append({
                "name": act,
                "description": f"Explore {act}",
                "time": times[i] if i < len(times) else "Flexible",
                "location": location,
                "coordinates": {"lat": 0.0, "lng": 0.0},
                "image_url": None,
                "ticket_price": "₹500" if budget != "Luxury" else "₹2,000"
            })
        daily_plan.append({
            "day": d,
            "date": (start + timedelta(days=d)).strftime("%Y-%m-%d"),
            "activities": day_activities
        })

    return {
        "travel_plan": {
            "location": location,
            "duration": f"{days} Days, {days} Nights",
            "traveler_type": traveler,
            "budget": budget,
            "attraction_focus": attractions,
            "flight_details": {
                "origin": "Mumbai",
                "destination": location,
                "airline": "Air India" if "India" in location else "Emirates",
                "estimated_price_round_trip": flight_price,
                "booking_url": "https://www.google.com/travel/flights"
            },
            "hotels": hotels,
            "daily_plan": daily_plan
        }
    }


def build_prompt(pkg: dict) -> str:
    attractions = ", ".join(pkg.get("attractions", pkg.get("tags", []))[:3]) or "various"
    custom = ""
    return f"""Generate a complete travel plan in valid JSON format only. Do not include any text before or after the JSON object. The JSON must be complete and valid.

Requirements:
- Location: {pkg['location']}
- Duration: {pkg['days']} Days and {pkg['days']} nights
- Traveler type: {pkg['traveler']}
- Budget: {pkg['budget']}
- Attractions focus: {attractions}
{custom}

JSON Structure Required:
{{
  "travel_plan": {{
    "location": "{pkg['location']}",
    "duration": "{pkg['days']} Days, {pkg['days']} Nights",
    "traveler_type": "{pkg['traveler']}",
    "budget": "{pkg['budget']}",
    "attraction_focus": "{attractions}",
    "flight_details": {{ "origin": "...", "destination": "...", "booking_url": "..." }},
    "hotels": [ {{ "name": "...", "address": "...", "price_per_night": "...", "rating": 4.5 }} ],
    "daily_plan": [ {{ "day": 1, "activities": [ {{ "name": "...", "time": "..." }} ] }} ]
  }}
}}

IMPORTANT: Return ONLY valid JSON. No markdown, no code blocks, no explanations. Just the JSON object. Do not wrap in ```json ... ``` tags. start with {{ and end with }}."""


def main():
    packages = load_json("packages.json")
    templates = load_json("activity_templates.json")

    trip_packages = packages.get("trip_packages", packages)
    if isinstance(trip_packages, dict):
        trip_packages = list(trip_packages.values()) if isinstance(next(iter(trip_packages.values())), dict) else trip_packages

    examples = []
    for pkg in trip_packages:
        if isinstance(pkg, dict) and "location" in pkg:
            output = build_itinerary(pkg, templates)
            prompt = build_prompt(pkg)
            examples.append({"prompt": prompt, "completion": json.dumps(output, ensure_ascii=False)})

    # Add popular places as additional training (with default params)
    popular = packages.get("popular_places", [])
    for place in popular:
        if isinstance(place, dict) and "name" in place:
            pkg = {
                "location": place["name"],
                "days": 3,
                "traveler": "Couple",
                "budget": "Moderate",
                "attractions": [place.get("category", "Cultural")],
                "tags": [place.get("category", "Cultural")]
            }
            loc = pkg["location"]
            if loc not in templates:
                templates[loc] = {"hotels": ["Hotel A", "Hotel B", "Hotel C"], "activities": ["Sightseeing", "Local Food", "Cultural Tour"]}
            output = build_itinerary(pkg, templates)
            prompt = build_prompt(pkg)
            examples.append({"prompt": prompt, "completion": json.dumps(output, ensure_ascii=False)})

    # Augment: vary traveler/budget for ALL packages
    travelers = ["Just Me", "Couple", "Family", "Friends"]
    budgets = ["Cheap", "Moderate", "Luxury"]
    for pkg in trip_packages:
        if not isinstance(pkg, dict) or "location" not in pkg:
            continue
        for traveler in travelers:
            for budget in budgets:
                if traveler == pkg.get("traveler") and budget == pkg.get("budget"):
                    continue
                aug = {**pkg, "traveler": traveler, "budget": budget}
                output = build_itinerary(aug, templates)
                prompt = build_prompt(aug)
                examples.append({"prompt": prompt, "completion": json.dumps(output, ensure_ascii=False)})

    # Augment: vary days (3, 4, 5, 6, 7) for popular places
    for place in popular:
        if not isinstance(place, dict) or "name" not in place:
            continue
        for days in [3, 4, 5]:
            for traveler in ["Just Me", "Couple"]:
                pkg = {
                    "location": place["name"],
                    "days": days,
                    "traveler": traveler,
                    "budget": "Moderate",
                    "attractions": [place.get("category", "Cultural")],
                    "tags": [place.get("category", "Cultural")]
                }
                loc = pkg["location"]
                if loc not in templates:
                    templates[loc] = {"hotels": ["Hotel A", "Hotel B", "Hotel C"], "activities": ["Sightseeing", "Local Food", "Cultural Tour"]}
                output = build_itinerary(pkg, templates)
                prompt = build_prompt(pkg)
                examples.append({"prompt": prompt, "completion": json.dumps(output, ensure_ascii=False)})

    random.shuffle(examples)
    with open(OUTPUT_FILE, "w", encoding="utf-8") as f:
        for ex in examples:
            f.write(json.dumps(ex, ensure_ascii=False) + "\n")

    print(f"Wrote {len(examples)} training examples to {OUTPUT_FILE}")
    print("Run: python train.py")


if __name__ == "__main__":
    main()
