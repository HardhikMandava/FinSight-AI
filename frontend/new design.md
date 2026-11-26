# Sales CRM dashboard design

Visual reference: [Sales CRM dashboard by Code & Chill](https://www.instagram.com/reel/Df_5cNzvwFJ/).

## Direction

Build a compact, dark sales workspace that puts performance and the next action on the same screen. The reference combines charcoal panels, muted blue and olive surfaces, and a bright lime accent. Use original branding, icons, copy, and sample data. The tokens and interaction details below are proposed implementation choices based on the visible dashboard.

## Layout

- **Sidebar:** Use a 224 px desktop rail with a workspace switcher, primary navigation, and account controls anchored at the bottom. Mark the current view with a filled row and an accent indicator. Use Overview, Pipeline, Contacts, Activity, and Reports as the primary destinations.
- **Header:** Place the breadcrumb and page title on the left. Group search, date range, and the primary **New deal** action on the right.
- **Metrics:** Use a two-by-two grid for revenue, open pipeline, forecast, and win rate. Give each card a short label, a prominent number, and one supporting detail. Add a progress bar only where there is a meaningful target.
- **Revenue chart:** Span the full content width beneath the metrics. Use muted blue for historical bars and lime for the highlighted period. Show the units and date range. On hover or keyboard focus, reveal the exact value.
- **Pipeline and next deal:** Put pipeline stages and their totals beside a featured deal card. Give the featured card one action, such as **Open deal**.
- **Tasks and leaderboard:** Pair the day's tasks with a compact ranked list of reps. Add a full-width closing-soon list below with deal name, stage, close date, and value.

## Visual tokens

| Role | Suggested value |
| --- | --- |
| Page background | `#151815` |
| Sidebar and cards | `#202520` |
| Border | `#363D35` |
| Main text | `#F1F4ED` |
| Secondary text | `#ABB6AA` |
| Primary accent | `#D8F563`, with dark button text |
| Chart blue | `#9ABCE0` |
| Tinted cards | `#293A46` blue, `#343D29` olive, `#413631` clay |

Use Inter or the system sans-serif. Set body and labels at 14 px, the page title at 28 px, and metric values at 28–32 px with tabular figures. Use 12 px card corners, 16 px grid gaps, and 20 px padding. Reserve the brightest color for primary actions, active controls, and a single chart highlight.

## Behavior and responsive layout

- Apply the selected date range to the revenue chart and relevant metrics. Label cards whose values represent a current snapshot.
- Open a deal from the pipeline, featured card, or closing-soon list. Include empty states when the date range has no activity.
- Below 960 px, collapse the rail into a menu. Below 640 px, stack the cards in reading order and present deal rows as compact list items. Keep the date range and new-deal action within reach.
- Provide visible keyboard focus, text labels for statuses, and a text or table alternative for chart values. Check text contrast on every tinted panel.
