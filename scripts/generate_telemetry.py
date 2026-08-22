"""
MindForge Synthetic Telemetry & Historical Dataset Generator (Stdlib Version)
Generates 30-day 10-second tick telemetry & hourly deep-work logs without external dependencies.
"""

import os
import json
import random
import math
import csv

def generate_datasets(output_dir="core/models"):
    os.makedirs(output_dir, exist_ok=True)
    random.seed(42)

    # -------------------------------------------------------------
    # 1. GENERATE TELEMETRY TICKS (For Focus Spiral Detector)
    # -------------------------------------------------------------
    print("Generating telemetry ticks for Spiral Detector...")
    
    ticks_data = []
    days = 30
    ticks_per_session = 360 # 1 hour = 360 10-sec ticks

    for day in range(days):
        day_energy = random.uniform(0.6, 0.95)

        for session_idx in range(3): # 3 sessions per day
            start_hour = 9 + session_idx * 4 # 9 AM, 1 PM, 5 PM
            base_score = 85.0
            switch_rate = 1.0
            in_spiral = False
            spiral_ticks = 0

            for tick in range(ticks_per_session):
                hour = start_hour + (tick // 60)
                hour_sin = math.sin(2 * math.pi * hour / 24)
                hour_cos = math.cos(2 * math.pi * hour / 24)

                if not in_spiral and random.random() < 0.03:
                    in_spiral = True
                    spiral_ticks = random.randint(6, 18)

                if in_spiral:
                    cat = 'distraction' if random.random() < 0.8 else 'browser'
                    score_drop = random.uniform(3.5, 7.0)
                    base_score = max(10.0, base_score - score_drop)
                    switch_rate = min(12.0, switch_rate + random.uniform(0.8, 2.0))
                    spiral_ticks -= 1
                    if spiral_ticks <= 0:
                        in_spiral = False
                else:
                    cat = 'productive' if random.random() < (0.85 * day_energy) else 'neutral'
                    base_score = min(100.0, base_score + random.uniform(0.2, 1.2))
                    switch_rate = max(0.5, switch_rate - random.uniform(0.1, 0.4))

                noisy_score = max(0.0, min(100.0, base_score + random.gauss(0, 2.0)))

                ticks_data.append({
                    'day': day,
                    'hour': hour,
                    'hour_sin': round(hour_sin, 4),
                    'hour_cos': round(hour_cos, 4),
                    'tick': tick,
                    'focus_score': round(noisy_score, 2),
                    'category': cat,
                    'switch_rate': round(switch_rate, 2),
                    'is_spiral': 1 if in_spiral or noisy_score < 40 else 0
                })

    # Compute rolling features manually
    for i in range(len(ticks_data)):
        prev_1 = ticks_data[i-1]['focus_score'] if i >= 1 else ticks_data[i]['focus_score']
        prev_3 = ticks_data[i-3]['focus_score'] if i >= 3 else ticks_data[i]['focus_score']
        
        diff_10s = round(ticks_data[i]['focus_score'] - prev_1, 2)
        diff_30s = round(ticks_data[i]['focus_score'] - prev_3, 2)

        # 60s rolling std & mean
        window = [ticks_data[j]['focus_score'] for j in range(max(0, i-5), i+1)]
        mean_60s = sum(window) / len(window)
        variance = sum((x - mean_60s)**2 for x in window) / len(window)
        std_60s = math.sqrt(variance)

        ticks_data[i]['score_diff_10s'] = diff_10s
        ticks_data[i]['score_diff_30s'] = diff_30s
        ticks_data[i]['rolling_std_60s'] = round(std_60s, 2)
        ticks_data[i]['rolling_mean_60s'] = round(mean_60s, 2)

    ticks_path = os.path.join(output_dir, "synthetic_ticks.csv")
    fieldnames = list(ticks_data[0].keys())
    with open(ticks_path, 'w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(ticks_data)

    print(f"[OK] Saved {len(ticks_data)} telemetry ticks to {ticks_path}")

    # -------------------------------------------------------------
    # 2. GENERATE HOURLY SUMMARY (For Deep-Work Forecaster)
    # -------------------------------------------------------------
    print("Generating hourly deep-work logs for Forecaster...")
    hourly_records = []

    for day_of_week in range(7):
        for hour in range(8, 22):
            for week in range(4):
                circadian = 80 - math.pow(hour - 10, 2) * 0.8 if hour <= 13 else 75 - math.pow(hour - 15, 2) * 0.7
                weekend_penalty = 15 if day_of_week >= 5 else 0
                
                avg_score = max(20.0, min(95.0, circadian - weekend_penalty + random.gauss(0, 8)))
                deep_work_mins = max(0, min(55, int(avg_score * 0.6 + random.gauss(0, 5))))

                hourly_records.append({
                    'day_of_week': day_of_week,
                    'hour': hour,
                    'week': week,
                    'avg_focus_score': round(avg_score, 1),
                    'deep_work_minutes': deep_work_mins,
                    'historical_slot_avg': round(avg_score * 0.95, 1)
                })

    hourly_path = os.path.join(output_dir, "synthetic_hourly.csv")
    h_fields = list(hourly_records[0].keys())
    with open(hourly_path, 'w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=h_fields)
        writer.writeheader()
        writer.writerows(hourly_records)

    print(f"[OK] Saved {len(hourly_records)} hourly logs to {hourly_path}")

    return ticks_path, hourly_path, ticks_data, hourly_records

if __name__ == "__main__":
    generate_datasets()
