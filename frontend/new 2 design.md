# Budget dashboard design

Combine the calm, green balance overview from the first reel with the period filters, compact metrics, and stacked charts from the second. The resulting screen helps someone answer two questions: how much is available now, and where did it go this month?

- [Family budgeting app](https://www.instagram.com/reel/DfkNvnePItL/) — dark green surfaces, mint active states, a layered card illustration, and a balance trend.
- [AI API dashboard](https://www.instagram.com/reel/De4CaECvOqD/) — charcoal navigation, a row of summary figures, compact filters, and a multicolor stacked bar chart.

The layout, colors, and behavior below are proposed for a new budgeting dashboard based on the visible reel frames.

## Screen layout

| Area | Design |
| --- | --- |
| Navigation | Use a 216 px charcoal sidebar on desktop. Group Overview, Transactions, Budgets, and Goals together, and anchor Settings and profile controls at the bottom. Highlight Overview with a muted mint background. |
| Header | Show “Overview” above a short description. Place the active month selector and a mint “Add transaction” button to its right. |
| Balance overview | Put a compact account card beside a wider balance panel. Give the balance the largest number on the page, with a subtle green trend line beneath it. A short account list opens from the account card. |
| Summary metrics | Use four compact tiles for income, spending, remaining budget, and savings. Show the selected period and label any comparison with the previous period. |
| Spending breakdown | Use a full-width stacked bar chart. Group spending by week for a monthly view and by month for a longer view. Color each category and show precise totals on focus or tap. |
| Details | Pair recent transactions with budget progress. Each transaction shows a name, category, date, and amount. Each budget row shows spent versus planned and identifies an overage in text. |

## Visual system

| Role | Proposed value |
| --- | --- |
| Page background | `#101512` |
| Sidebar | `#141B17` |
| Panel | `#1B2420` |
| Raised panel | `#24312A` |
| Borders | `#35443B` |
| Main text | `#F2F6F3` |
| Secondary text | `#AEBEB4` |
| Primary action and selected state | `#A4E8BF` with dark text on solid fills |
| Chart categories | `#88AFE7`, `#E6AE7A`, `#A4E8BF`, `#C5A7DD` |

Use Inter or the system sans-serif. Set body text at 14–16 px and the hero balance at 36–40 px. Use tabular numerals for amounts. Start with 16 px gaps, 20 px panel padding, and 14 px corners. Use a restrained forest-green gradient on the balance and account illustrations. Keep analytics panels flat so chart labels and colors remain easy to read.

## Interactions

- **Change period.** Offer This month, Last month, and Last 3 months. Update period metrics, the spending chart, and recent transactions together. Keep the available balance labeled “Current balance.”
- **Explore spending.** Toggle categories from the legend. Show the weekly or monthly total and its category breakdown on hover, keyboard focus, or tap. Provide a table with the same figures.
- **Add a transaction.** Open a form for amount, date, category, and account. After saving, reflect it in the relevant account balance and period charts.
- **Handle empty data.** Explain when the selected period has no transactions and offer an action to add one or choose a different period.
- **Use motion for feedback.** Move the selected filter indicator between choices over about 180 ms, and transition chart bars when the range changes. Honor reduced-motion preferences.

## Small screens

Collapse the sidebar below 960 px. Below 640 px, show the balance first, use a two-column summary grid, and stack the spending chart, transactions, and budget progress. Keep the month selector near the chart heading, allow chart labels to simplify at narrow widths, and provide clear focus states and touch targets.
