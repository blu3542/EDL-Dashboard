# Weekly Sell-Through Dashboard — Take-Home Project

## Background

You're joining a footwear brand as a data analyst. Each week, retail accounts send sell-through data showing what sold and what's still on the floor. The data arrives in different formats depending on the account:

- Some accounts email CSV or Excel attachments
- Some export reports from their vendor portals
- Some push automated POS report files
- Some don't report at all

Your job is to consolidate this into a single dashboard a sales analyst could use every Monday morning to understand how the line is performing and what decisions need to be made.

---

## What You're Given

Inside the `data/` folder:

| File                        | Account       | Format | Notes                                          |
| --------------------------- | ------------- | ------ | ---------------------------------------------- |
| `catalog.csv`               | —             | CSV    | Brand's master product list                    |
| `account_stride_direct.csv` | Stride Direct | CSV    | Email attachment, clean                        |
| `account_footworks.xlsx`    | Footworks     | Excel  | Vendor portal export, different column headers |
| `account_promenade.xlsx`    | Promenade     | Excel  | Email attachment, has data quality issues      |
| `account_canyon_shoes.csv`  | Canyon Shoes  | CSV    | POS report export, different layout            |
| _(no file)_                 | Peak & Co.    | —      | Did not report this week                       |

### Known Data Issues in `account_promenade.xlsx`

Promenade's file has three problems. Handle them explicitly — don't silently drop rows or ignore them:

1. **Duplicate row** — one style appears twice with different unit counts
2. **Text instead of a number** — one style has units sold entered as `"204 units"` instead of a number
3. **"N/A" in a numeric field** — one style has `"N/A"` for on-hand inventory instead of 0 or a real number

---

## What You Need to Build

A web app that:

1. Ingests the provided files and consolidates them against the product catalog
2. Displays a sell-through dashboard with the metrics listed below
3. Makes it clear where data is missing — which accounts didn't report, which styles have no data from specific accounts

### Required Metrics

| Metric                  | Definition                                           |
| ----------------------- | ---------------------------------------------------- | ---- |
| **Sell-through rate**   | Units sold ÷ units received, by style and by account | DONE |
| **Units sold**          | Total across all reporting accounts, by style        | DONE |
| **Units on hand**       | By style and by account                              | DONE |
| **Weeks of supply**     | Units on hand ÷ weekly units sold, by style          | DONE |
| **Top 5 performers**    | Highest sell-through rate across all accounts        | DONE |
| **Bottom 5 performers** | Lowest sell-through rate across all accounts         | DONE |
| **Account coverage**    | Which accounts reported vs. didn't this week         | DONE |

---

## Deliverables

1. **Working web app** — ingests the sample files and displays the dashboard
2. **Screen recording** — walk through the app, your code, and why you made the decisions you made
3. **Creative additions** — anything beyond the requirements that makes the tool more useful is a plus and will be noted

---

## Grading

Primarily on **business thinking** and **creativity**. We want to see that you understand what a sales analyst actually needs, not just that you can join tables. A technically correct solution that shows the wrong things is less impressive than one that clearly has the analyst's workflow in mind.

There is no single right answer for stack or architecture. Use whatever you're comfortable with.
