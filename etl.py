"""
ETL script: processes all 5 source files and seeds Supabase.
Handles Promenade DQ issues explicitly (duplicate, text_in_numeric, null_numeric).
"""

import json
import os
import pandas as pd
import re
from supabase import create_client
import google.generativeai as genai

SUPABASE_URL = os.environ["SUPABASE_URL"]
SUPABASE_KEY = os.environ["SUPABASE_KEY"]
GEMINI_API_KEY = os.environ["GEMINI_API_KEY"]

sb = create_client(SUPABASE_URL, SUPABASE_KEY)

WEEK_ENDING = "2026-05-18"

ACCOUNTS = [
    {"account_id": "stride_direct", "account_name": "Stride Direct"},
    {"account_id": "footworks",     "account_name": "Footworks"},
    {"account_id": "promenade",     "account_name": "Promenade"},
    {"account_id": "canyon_shoes",  "account_name": "Canyon Shoes"},
    {"account_id": "peak_and_co",   "account_name": "Peak & Co."},
]


def clear_tables():
    sb.table("data_quality_log").delete().gte("id", 1).execute()
    sb.table("sell_through_data").delete().gte("id", 1).execute()
    sb.table("account_reports").delete().gte("id", 1).execute()
    sb.table("accounts").delete().neq("account_id", "").execute()
    sb.table("catalog").delete().neq("style_id", "").execute()


def seed_catalog():
    df = pd.read_csv("data/catalog.csv")
    rows = df.rename(columns={"style_id": "style_id", "style_name": "style_name",
                               "category": "category", "msrp": "msrp"}).to_dict("records")
    sb.table("catalog").upsert(rows).execute()
    print(f"  Seeded {len(rows)} catalog rows")


def seed_accounts():
    sb.table("accounts").upsert(ACCOUNTS).execute()
    print(f"  Seeded {len(ACCOUNTS)} accounts")


def seed_stride_direct(dq_log):
    df = pd.read_csv("data/account_stride_direct.csv")
    rows = []
    for _, r in df.iterrows():
        rows.append({
            "account_id": "stride_direct",
            "style_id": r["style_id"],
            "week_ending": WEEK_ENDING,
            "units_sold": int(r["units_sold"]),
            "units_on_hand": int(r["units_on_hand"]),
            "units_received": int(r["units_received"]),
        })
    sb.table("sell_through_data").upsert(rows).execute()
    sb.table("account_reports").upsert([{"account_id": "stride_direct", "week_ending": WEEK_ENDING, "reported": True}]).execute()
    print(f"  Stride Direct: {len(rows)} rows")


def seed_footworks(dq_log):
    df = pd.read_excel("data/account_footworks.xlsx")
    df = df.rename(columns={
        "Style #": "style_id",
        "Description": "style_name",
        "Qty Sold": "units_sold",
        "On Hand": "units_on_hand",
        "Units Recv'd": "units_received",
        "Reporting Week": "week_ending",
    })
    rows = []
    for _, r in df.iterrows():
        rows.append({
            "account_id": "footworks",
            "style_id": r["style_id"],
            "week_ending": WEEK_ENDING,
            "units_sold": int(r["units_sold"]),
            "units_on_hand": int(r["units_on_hand"]),
            "units_received": int(r["units_received"]),
        })
    sb.table("sell_through_data").upsert(rows).execute()
    sb.table("account_reports").upsert([{"account_id": "footworks", "week_ending": WEEK_ENDING, "reported": True}]).execute()
    print(f"  Footworks: {len(rows)} rows")


def seed_promenade(dq_log):
    df = pd.read_excel("data/account_promenade.xlsx")
    df = df.rename(columns={
        "STYLE_ID": "style_id",
        "PRODUCT": "style_name",
        "UNITS_SOLD": "units_sold",
        "ON_HAND_QTY": "units_on_hand",
        "UNITS_RECEIVED": "units_received",
        "WEEK_END_DATE": "week_ending",
    })

    rows = []
    seen_styles = {}

    for idx, r in df.iterrows():
        style_id = r["style_id"]
        units_sold_raw = r["units_sold"]
        units_on_hand_raw = r["units_on_hand"]

        # --- DQ Issue 1: Duplicate row ---
        if style_id in seen_styles:
            prev = seen_styles[style_id]
            # Keep the row with higher units_sold (more conservative — max sold)
            try:
                prev_sold = int(str(prev["units_sold_raw"]).replace("units", "").strip())
            except:
                prev_sold = 0
            try:
                curr_sold = int(str(units_sold_raw).replace("units", "").strip())
            except:
                curr_sold = 0

            kept = "first" if prev_sold >= curr_sold else "current"
            dq_log.append({
                "account_id": "promenade",
                "style_id": style_id,
                "issue_type": "duplicate",
                "field_name": "units_sold",
                "original_value": f"row1={prev['units_sold_raw']}, row2={units_sold_raw}",
                "resolved_value": str(prev_sold if kept == "first" else curr_sold),
                "resolution": f"Duplicate style {style_id} — kept {'first' if kept == 'first' else 'second'} row (higher units_sold={prev_sold if kept == 'first' else curr_sold})",
            })
            if kept == "current":
                # Replace the previous row
                rows = [row for row in rows if row["style_id"] != style_id]
                seen_styles[style_id] = {"units_sold_raw": units_sold_raw}
            else:
                continue  # skip current row

        # --- DQ Issue 2: Text in numeric field (e.g. "204 units") ---
        units_sold_resolved = units_sold_raw
        if isinstance(units_sold_raw, str):
            match = re.search(r'\d+', str(units_sold_raw))
            extracted = int(match.group()) if match else 0
            dq_log.append({
                "account_id": "promenade",
                "style_id": style_id,
                "issue_type": "text_in_numeric",
                "field_name": "units_sold",
                "original_value": str(units_sold_raw),
                "resolved_value": str(extracted),
                "resolution": f"Extracted integer {extracted} from text value '{units_sold_raw}'",
            })
            units_sold_resolved = extracted

        # --- DQ Issue 3: N/A or null in numeric field ---
        units_on_hand_resolved = units_on_hand_raw
        if pd.isna(units_on_hand_raw):
            dq_log.append({
                "account_id": "promenade",
                "style_id": style_id,
                "issue_type": "null_numeric",
                "field_name": "units_on_hand",
                "original_value": "N/A",
                "resolved_value": "0",
                "resolution": "Null/N/A on-hand quantity treated as 0 — stock count unavailable",
            })
            units_on_hand_resolved = 0

        row = {
            "account_id": "promenade",
            "style_id": style_id,
            "week_ending": WEEK_ENDING,
            "units_sold": int(units_sold_resolved),
            "units_on_hand": int(units_on_hand_resolved),
            "units_received": int(r["units_received"]),
        }
        rows.append(row)
        if style_id not in seen_styles:
            seen_styles[style_id] = {"units_sold_raw": units_sold_raw}

    sb.table("sell_through_data").upsert(rows).execute()
    sb.table("account_reports").upsert([{"account_id": "promenade", "week_ending": WEEK_ENDING, "reported": True}]).execute()
    print(f"  Promenade: {len(rows)} rows ({len([d for d in dq_log if d['account_id'] == 'promenade'])} DQ issues)")


def seed_canyon_shoes(dq_log):
    df = pd.read_csv("data/account_canyon_shoes.csv")
    df = df.rename(columns={
        "item_number": "style_id",
        "item_description": "style_name",
        "sold_qty": "units_sold",
        "on_hand_qty": "units_on_hand",
        "received_qty": "units_received",
    })
    rows = []
    for _, r in df.iterrows():
        rows.append({
            "account_id": "canyon_shoes",
            "style_id": r["style_id"],
            "week_ending": WEEK_ENDING,
            "units_sold": int(r["units_sold"]),
            "units_on_hand": int(r["units_on_hand"]),
            "units_received": int(r["units_received"]),
        })
    sb.table("sell_through_data").upsert(rows).execute()
    sb.table("account_reports").upsert([{"account_id": "canyon_shoes", "week_ending": WEEK_ENDING, "reported": True}]).execute()
    print(f"  Canyon Shoes: {len(rows)} rows (partial coverage — {len(rows)} of 12 styles)")


def seed_peak_and_co(dq_log):
    # Did not report — log it but insert no sell-through data
    sb.table("account_reports").upsert([{"account_id": "peak_and_co", "week_ending": WEEK_ENDING, "reported": False}]).execute()
    dq_log.append({
        "account_id": "peak_and_co",
        "style_id": None,
        "issue_type": "missing_account",
        "field_name": None,
        "original_value": None,
        "resolved_value": None,
        "resolution": "Peak & Co. did not submit a report for week ending 2026-05-18",
    })
    print(f"  Peak & Co.: no report (logged as missing)")


def build_overview_prompt(week_ending: str) -> str:
    """Pull the seeded data back out and build a prompt for Gemini."""
    styles_raw = sb.table("sell_through_data").select("*").eq("week_ending", week_ending).execute().data
    catalog_raw = sb.table("catalog").select("*").execute().data
    accounts_raw = sb.table("account_reports").select("*, accounts(account_name)").eq("week_ending", week_ending).execute().data

    catalog_map = {c["style_id"]: c for c in catalog_raw}

    # Aggregate per style
    style_map = {}
    for row in styles_raw:
        sid = row["style_id"]
        if sid not in style_map:
            style_map[sid] = {
                "style_id": sid,
                "style_name": catalog_map.get(sid, {}).get("style_name", sid),
                "category": catalog_map.get(sid, {}).get("category", "?"),
                "total_sold": 0,
                "total_on_hand": 0,
                "total_received": 0,
            }
        style_map[sid]["total_sold"] += row["units_sold"]
        style_map[sid]["total_on_hand"] += row["units_on_hand"] or 0
        style_map[sid]["total_received"] += row["units_received"]

    rows = []
    for s in style_map.values():
        st = round(s["total_sold"] / s["total_received"] * 100, 1) if s["total_received"] else None
        wos = round(s["total_on_hand"] / s["total_sold"], 1) if s["total_sold"] else None
        rows.append({**s, "sell_through_pct": st, "weeks_of_supply": wos})

    rows.sort(key=lambda x: x["style_id"])

    missing = [a["accounts"]["account_name"] for a in accounts_raw if not a["reported"]]
    reporting = [a["accounts"]["account_name"] for a in accounts_raw if a["reported"]]

    return f"""You are a senior sales analyst at évolution Design Lab, a footwear brand.
Below is the weekly sell-through data for week ending {week_ending}.

REPORTING ACCOUNTS: {", ".join(reporting)}
MISSING ACCOUNTS: {", ".join(missing) if missing else "None"}

STYLE PERFORMANCE:
{json.dumps(rows, indent=2)}

Analyze this data and return a JSON array of action items for the sales team's Monday briefing.
Focus on what actually needs to be acted on — do not narrate obvious facts.

Each item must have exactly these fields:
- "type": one of "reorder", "markdown", "missing", "insight"
- "priority": one of "high", "medium", "low"
- "title": max 8 words, specific (include style name or account name)
- "detail": one sentence, include the specific numbers that justify the action

Rules for classification:
- reorder: sell_through_pct >= 60 AND weeks_of_supply <= 4
- markdown: sell_through_pct <= 30 AND weeks_of_supply >= 6 (or null sold)
- missing: account did not report
- insight: anything else worth flagging (cross-account pattern, outlier, etc.)

Return ONLY the raw JSON array. No markdown, no explanation."""


def generate_ai_overview(week_ending: str):
    print("Generating AI overview with Gemini...")
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel("gemini-2.5-flash")

    prompt = build_overview_prompt(week_ending)
    response = model.generate_content(prompt)
    text = response.text.strip()

    # Strip markdown code fences if model wraps output
    if text.startswith("```"):
        text = re.sub(r"^```[a-z]*\n?", "", text)
        text = re.sub(r"\n?```$", "", text)

    items = json.loads(text)

    sb.table("ai_overviews").upsert({
        "week_ending": week_ending,
        "content": items,
    }).execute()

    print(f"  AI overview saved: {len(items)} action items")


def main():
    print("Clearing existing data...")
    clear_tables()

    print("Seeding catalog...")
    seed_catalog()

    print("Seeding accounts...")
    seed_accounts()

    dq_log = []

    print("Processing accounts...")
    seed_stride_direct(dq_log)
    seed_footworks(dq_log)
    seed_promenade(dq_log)
    seed_canyon_shoes(dq_log)
    seed_peak_and_co(dq_log)

    if dq_log:
        for entry in dq_log:
            if entry.get("style_id") is None:
                del entry["style_id"]
        print(f"Logging {len(dq_log)} DQ issues...")
        sb.table("data_quality_log").insert(dq_log).execute()

    generate_ai_overview(WEEK_ENDING)

    print("\nDone. Summary:")
    r = sb.table("sell_through_data").select("id", count="exact").execute()
    print(f"  sell_through_data rows: {r.count}")
    r = sb.table("data_quality_log").select("id", count="exact").execute()
    print(f"  data_quality_log rows:  {r.count}")


if __name__ == "__main__":
    main()
