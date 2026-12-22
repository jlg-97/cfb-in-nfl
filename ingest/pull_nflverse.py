"""Download NFL data from nflverse into data/raw/nflverse/.

Run from the repo root:  python ingest/pull_nflverse.py
"""
import json
from datetime import datetime, timezone
from pathlib import Path

import nflreadpy as nfl

OUT = Path("data/raw/nflverse")
OUT.mkdir(parents=True, exist_ok=True)

# name -> function that returns a Polars DataFrame
DATASETS = {
    "players": lambda: nfl.load_players(),                      # one row per player, includes college
    "rosters": lambda: nfl.load_rosters(seasons=True),          # team and position by season
    "player_stats": lambda: nfl.load_player_stats(seasons=True),  # weekly offense, defense, kicking
    "draft_picks": lambda: nfl.load_draft_picks(seasons=True),  # draft info, Pro Bowls, All-Pros
}


def main():
    manifest = {"pulled_at": datetime.now(timezone.utc).isoformat(), "files": {}}
    for name, load in DATASETS.items():
        print(f"Downloading {name}...", flush=True)
        try:
            df = load()
            path = OUT / f"{name}.parquet"
            df.write_parquet(path)
            manifest["files"][name] = {"rows": df.height, "columns": df.width}
            print(f"  saved {df.height:,} rows to {path}")
        except Exception as e:  # keep going so one bad file doesn't stop the rest
            manifest["files"][name] = {"error": str(e)}
            print(f"  FAILED: {e}")
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2))
    print("Done. Summary in", OUT / "manifest.json")


if __name__ == "__main__":
    main()
