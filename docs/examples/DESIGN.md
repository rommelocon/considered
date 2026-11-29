# DESIGN.md — Ledgerly

> An example of the finished shape, for a small invoicing app (the same app the evals use). Every contrast ratio below was computed with `scripts/contrast.mjs`.

## Character
Ledgerly is where small businesses (bakeries, florists, workshops) chase the money they're owed. Three nouns: **ledger, receipt, counter**. Feeling: **calm**, because money is stressful enough. The reference is a well-kept paper ledger: warm off-white paper, green-black ink, ruled lines rather than boxes, figures that line up in columns. One green accent means "paid / go". Warnings are rare and specific.

## Type
| Token | Family | Use | Loads via |
|---|---|---|---|
| `--font-display` | Source Serif 4, 600 | Page titles, invoice totals | Google Fonts `<link>`, `display=swap` |
| `--font-text` | IBM Plex Sans, 400 / 500 / 600 | Everything else | Google Fonts `<link>`, `display=swap` |
| `--font-figures` | IBM Plex Mono, 400 / 500 | Amounts, invoice numbers, dates in tables | Google Fonts `<link>`, `display=swap` |
Fallbacks: `Georgia, serif` · `system-ui, sans-serif` · `ui-monospace, monospace`.

Scale (1.2 ratio, rem): `--text-xs` 0.75/1rem · `--text-sm` 0.875/1.25rem · `--text-base` 1/1.5rem · `--text-lg` 1.2/1.6rem · `--text-xl` 1.44/1.8rem · `--text-2xl` 1.728/2.1rem.
Numbers: `font-variant-numeric: tabular-nums` everywhere amounts appear. Max line length 68ch.

## Colour
| Token | Light | Dark | Use |
|---|---|---|---|
| `--paper` | #f6f4ee | #161b18 | Page background |
| `--surface` | #ffffff | #1e2420 | Cards, tables, dialogs (dark: lifted, not shadowed) |
| `--ink` | #1f2a24 | #e8ebe7 | Body text |
| `--ink-muted` | #5d655f | #a4ada6 | Secondary text, captions |
| `--rule` | #c9c4b8 | #2c332e | Decorative dividers only (not control borders) |
| `--border-control` | #7c8279 | #68716a | Input and checkbox borders |
| `--accent` | #2f6b4f | #7fc2a0 | Primary action, "paid" (dark: desaturated, lighter) |
| `--on-accent` | #ffffff | #161b18 | Text on filled accent |
| `--danger` | #a8372b | #f09a8e | Overdue, destructive |
| `--warning` | #8a5a00 | #e0b35c | Due soon |

| Pair (fg on bg) | Theme | Ratio | Use | Passes |
|---|---|---|---|---|
| `--ink` on `--paper` | light | 13.49:1 | body text | text, aaa |
| `--ink` on `--surface` | light | 14.84:1 | table text | text, aaa |
| `--ink-muted` on `--paper` | light | 5.46:1 | captions | text |
| `--ink-muted` on `--surface` | light | 6.01:1 | table secondary | text |
| `--on-accent` on `--accent` | light | 6.29:1 | primary button | text |
| `--accent` on `--paper` | light | 5.72:1 | links, "Paid" | text |
| `--danger` on `--paper` | light | 5.88:1 | "Overdue" | text |
| `--warning` on `--paper` | light | 5.38:1 | "Due soon" | text |
| `--border-control` on `--paper` | light | 3.58:1 | input borders | ui |
| `--rule` on `--paper` | light | 1.58:1 | dividers (decorative, exempt) | — |
| `--ink` on `--paper` | dark | 14.50:1 | body text | text, aaa |
| `--ink` on `--surface` | dark | 13.14:1 | table text | text, aaa |
| `--ink-muted` on `--paper` | dark | 7.56:1 | captions | text, aaa |
| `--ink-muted` on `--surface` | dark | 6.85:1 | table secondary | text |
| `--on-accent` on `--accent` | dark | 8.41:1 | primary button | text, aaa |
| `--accent` on `--paper` | dark | 8.41:1 | links, "Paid" | text, aaa |
| `--danger` on `--paper` | dark | 8.07:1 | "Overdue" | text, aaa |
| `--warning` on `--paper` | dark | 8.94:1 | "Due soon" | text, aaa |
| `--border-control` on `--paper` | dark | 3.45:1 | input borders | ui |

Themes: system preference plus a System / Light / Dark toggle in Settings, applied before first paint (`design-system` §6).

## Space
Base 4 px. Scale `--space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-6` 24 · `-8` 32 · `-12` 48. Content width 72rem; forms 36rem. Density: **compact** tables (36 px rows), comfortable forms. Sections separated by space and a rule, not cards.

## Finish
Radius: `--radius-sm` 4 px (inputs, buttons), `--radius-md` 8 px (dialogs). No pill shapes. Separation by **rules, not shadows**; one shadow (`--shadow-overlay`) for menus and dialogs in light, none in dark. Texture: none.
Motion: `--motion-fast` 120 ms · `--motion-base` 200 ms · `--motion-slow` 320 ms. Enter `cubic-bezier(0,0,0.2,1)`, exit `cubic-bezier(0.4,0,1,1)` at 75 % of the duration. Only state changes and spatial continuity. Reduced motion: fades only.

## Components
| Component | Variants | States |
|---|---|---|
| Button | primary (filled accent), secondary (outlined ink), quiet (text), destructive (outlined danger) | default, hover, active, focus-visible (2 px `--accent` ring, 2 px offset), disabled with reason, loading ("Sending…") |
| Input | text, amount (right-aligned figures), date, select | default, focus, error (`--danger` border + message below), disabled |
| Status | Paid, Due soon, Overdue, Draft | Each is a word plus an icon, never colour alone |
| Table | invoices, customers | sortable header (`aria-sort`), selected row, empty, loading skeleton |

## Patterns
- One primary action per view: **Create invoice** on lists, **Send invoice** on drafts.
- Destructive: delete is **undo** for 8 s ("Invoice INV-1042 deleted · Undo"); voiding a sent invoice is a confirmation naming the invoice.
- Feedback: inline for validation; a toast for completed actions; the error stays in place with Retry.
- Empty: first use says what will appear and offers **Create invoice**; no results echo the filter with **Clear filters**.
- Forms validate on blur, then on input once an error has shown; submit is never disabled to signal errors.

## Responsive
Breakpoints `--bp-sm` 640 · `--bp-md` 960. Under 640 px: invoice tables become cards (customer, amount, status; the rest on tap), the primary action sits in a sticky bottom bar above `env(safe-area-inset-bottom)`, the sidebar becomes a 4-item bottom tab bar, filters open in a sheet with an active count.

## Voice
Plain and calm. Sentence case. Second person ("your invoices"). Say the amount and the customer ("€1,240.00 from Hartley Bakery is 5 days overdue"). Never "Oops", never "successfully".

### Glossary
| Use | Not | Means |
|---|---|---|
| Invoice | Bill, record | A request for payment sent to a customer |
| Customer | Client, contact, account | Who pays the invoice |
| Send | Submit, issue | Email the invoice to the customer |
| Void | Cancel, delete | Cancel a sent invoice; it stays in the ledger |
| Delete | Remove, trash | Remove a draft; undoable for 8 s |
| Overdue | Late, past due | Unpaid after the due date |

## Don'ts
- No gradients, no glassmorphism, no shadow on cards.
- No colour-only status. No red for anything that isn't overdue or destructive.
- No truncated amounts. Ever.
- No product tour; teach at the empty state.
