---
name: data-display
description: Use whenever building or reviewing data-dense screens — tables, admin lists, dashboards, reports, KPI tiles, charts, bulk actions, sorting, filtering, pagination, number and date formatting. Column order by importance, numbers that line up, filters that show what's applied, bulk actions with a selection count, chart vs table, KPIs compared to something.
---

# Data Display

Dashboards and admin tables are the screens people use every day. Optimise them for scanning, comparing and acting, not for looking busy.

## 1. Tables
- **Column order by rank** (`information-hierarchy`): the row's identity first (name, number), then the 2–3 fields people decide on, then the rest. Row actions last. Hide low-rank columns before squeezing all of them.
- **Alignment:** text left, numbers **right**, with **tabular figures** (`font-variant-numeric: tabular-nums`) so digits line up. Headers align with their column. Dates use one format per table.
- **Numbers:** a consistent number of decimals per column, thousands separators, the currency or unit in the header ("Amount (€)") or attached to every value, never mixed. Negative values with a minus sign *and* colour, never colour alone.
- **Never truncate a number.** Truncate long text with the full value available (title or tooltip, `responsive`), and keep identity columns wide enough to read.
- **Empty cells** show "—" with meaning ("Not sent"), not blank, `null` or `0` when the value is unknown.
- **Density:** row height fits the use. Compact (32–36 px) for scanning many rows, comfortable (44–52 px) when rows are acted on one by one. Zebra stripes *or* row dividers, not both.
- **Row click:** if a row opens a record, the whole row is a target, but the identity cell is a real `<a>` (keyboard, open in new tab). Interactive controls inside the row stop propagation.
- **Sticky header** on long tables. Sticky first column when it scrolls horizontally.

## 2. Sort, filter, search, paginate
- **Default sort** answers the screen's job (overdue first, newest first). The sorted column shows its direction (`aria-sort` + icon). Clicking toggles asc/desc. Only sortable columns look sortable.
- **Applied filters are visible** as chips above the table with a count and **Clear all**. A filtered table never looks like the whole dataset: "12 of 1,204 invoices".
- **Search** says what it searches ("Search by customer or invoice number"), shows results as you type (debounced) or on Enter, and its empty state echoes the query (`state-completeness`).
- **Pagination vs infinite scroll:** paginate when users compare or come back to a place (admin, reports), and show the total and page size. Use infinite scroll or "Load more" for feeds. Never infinite-scroll a table with a footer or totals.
- Sort, filters, search and page live in the URL (`navigation` §4).

## 3. Selection and bulk actions
- A checkbox column, plus a header checkbox (all on this page) and a separate "Select all 1,204" when there are more pages.
- **Show the count and the actions together** in a bar that appears on selection: "3 selected · Send reminders · Export · Delete · Clear". Action labels include the count when it matters ("Delete 3 invoices").
- Bulk actions follow single-item rules: undo or a confirmation for destructive ones (`feedback-affordance`), progress for long ones, and a result that says what happened ("Sent 3 reminders · 1 failed: Northside has no email").
- Selection survives sorting and paging, or is cleared with a visible message. Never silently.

## 4. Chart or table?
| The question | Use |
|---|---|
| Exact values, lookup, comparing a few items precisely | **Table** |
| Change over time | Line (continuous) or column (periods) |
| Comparing categories | Horizontal bar, sorted by value |
| Part of a whole, ≤ 5 parts | Stacked bar, or a single bar split into parts. Pie only for 2–3 parts |
| Distribution | Histogram |
| Two measures related | Scatter |

- Every chart has a title that states what it shows ("Overdue amount by month, last 12 months"), labelled axes with units, and direct labels instead of a legend when there are ≤ 4 series.
- Bars start at zero. Don't use a dual y-axis, 3-D, or a gradient fill that encodes nothing.
- Series differ by more than hue (`accessibility`): labels, line style or markers. Colours come from DESIGN.md tokens.
- Offer the numbers behind a chart (a table toggle or a download) for anyone who needs exact values or can't see the chart.

## 5. KPI tiles
- A number alone isn't information. Every KPI says **compared to what**: a previous period ("+12 % vs last month"), a target ("82 % of €50k goal") or a benchmark.
- Show the unit and the period ("Revenue · March"), use tabular figures, and abbreviate only where precision isn't the point (€48.2k).
- **Direction ≠ good.** Colour the delta by whether it's good for this metric (overdue going up is bad), with an arrow and a sign, not colour alone.
- At most 4–6 KPIs on one row, ordered by the job. Each tile links to the list it summarises, filtered.
- Loading shows the tile's shape (skeleton), and an error shows on the tile, not as a blank page (`state-completeness`).

## 6. Dashboards
- Start from the decisions the page supports (`intent-discovery`), and show only what feeds them. "Everything we have" isn't a dashboard.
- Top left is the most important number or chart (F-pattern). Group related tiles. Keep one time range control for the whole page, and say which range applies.
- Say when the data is from ("Updated 2 min ago") when it isn't live, and how to refresh.

## Checks
- [ ] Columns ordered by rank; numbers right-aligned with tabular figures; units and decimals consistent
- [ ] No truncated numbers; empty values mean something
- [ ] Default sort answers the job; sort direction visible; applied filters shown with "x of y" and Clear all
- [ ] Sort, filters, search and page in the URL
- [ ] Selection shows a count next to the bulk actions; destructive bulk actions have undo or confirm
- [ ] Each chart answers one question, with a title, axes, units and no colour-only encoding
- [ ] Each KPI says compared to what, with a period and a unit
