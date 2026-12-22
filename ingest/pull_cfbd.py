"""Download every college team (conference, colors) from CollegeFootballData.

Needs a free API key in a .env file at the repo root:
    CFBD_API_KEY=your_key_here
Run from the repo root:  python ingest/pull_cfbd.py
"""
import json
import os
from pathlib import Path

import requests
from dotenv import load_dotenv

load_dotenv()
KEY = os.getenv("CFBD_API_KEY")
if not KEY:
    raise SystemExit("Missing CFBD_API_KEY. Add it to the .env file in the repo root.")

OUT = Path("data/raw/cfbd")
OUT.mkdir(parents=True, exist_ok=True)

resp = requests.get(
    "https://api.collegefootballdata.com/teams",
    headers={"Authorization": f"Bearer {KEY}", "Accept": "application/json"},
    timeout=60,
)
resp.raise_for_status()
teams = resp.json()

path = OUT / "teams.json"
path.write_text(json.dumps(teams, indent=2))
print(f"Saved {len(teams):,} teams to {path}")
if teams:
    print("Fields in each team:", ", ".join(teams[0].keys()))
