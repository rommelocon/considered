---
name: navigation
description: Use whenever building or reviewing an app's navigation or structure — sidebars, top nav, tab bars, menus, breadcrumbs, page titles, routes, URL state for filters and tabs, adding a new section or page. Decides what goes in the nav, how deep it goes, and how users know where they are.
---

# Navigation & IA

A user should be able to answer three questions on any screen without thinking: **Where am I? What's here? Where can I go?** `responsive` decides what the nav *becomes* on a phone. This skill decides what's *in* it.

## 1. Top-level destinations come from user jobs
- List the jobs the main users come to do (`intent-discovery`). Each frequent job gets a top-level destination; rare jobs go one level down or into a menu.
- **5–7 top-level items at most.** More than that means grouping is missing, not that users need everything at once.
- Name destinations after **what's there, in the user's words** ("Invoices", "Customers"), not after the org chart or the database ("Records", "Module B", "Management").
- Order by frequency of use, not by build order. Settings, help and account sit apart (bottom of a sidebar, account menu).
- A new feature gets a top-level slot only if it's a frequent job. Otherwise it lives inside the destination it belongs to. Don't add a nav item for every release.

## 2. Depth
- **≤ 2 levels deep where possible**: section → item. A third level (section → sub-section → item) needs breadcrumbs and a reason.
- Prefer **filters, tabs or search inside a page** over another level of nav for things that are views of the same data (Invoices: All / Draft / Overdue).
- Don't hide primary destinations in a hamburger on desktop. Hamburgers are for phones and for the long tail.
- Every page is reachable by navigating, not only by a link from an email or another page (except one-off flows like password reset).

## 3. Where am I?
- **Current location is marked** in every nav that contains it: `aria-current="page"` plus a visible state that isn't colour alone (weight, a bar, a fill).
- A parent is marked when you're on its child (Customers is active on a customer's detail page).
- **Breadcrumbs** for anything deeper than one level, or for records reached from several places: `Customers / Hartley Bakery / Invoice INV-1042`. Every crumb except the last is a link, and the last is the page's `<h1>`.
- **Page title = `<h1>` = nav label** (or the record's name), and `<title>` follows the pattern from DESIGN.md: "INV-1042 · Invoices · Ledgerly". Most specific first, so tabs are readable.
- Detail pages show which list they came from and return to it with the same filters and scroll position (see §4).

## 4. State belongs in the URL
Anything a user would want to share, bookmark, refresh or come Back to is in the URL:
- the selected tab (`?tab=payments`), filters and sort (`?status=overdue&sort=-due`), search query, page number, the open record (`/invoices/1042`), and the selected view (list / board).
- Not in the URL: unsaved form input (that goes in a draft — see `/ux-flow`), transient UI like an open dropdown, secrets.
- Changing a filter or tab uses `replaceState`/`replace` so Back isn't flooded. Opening a record uses `push`, so Back returns to the list.
- Loading a URL with state restores exactly that state, including on a fresh tab.

## 5. Patterns
| Need | Use |
|---|---|
| 2–5 sibling views of one thing | Tabs (in the URL) |
| Long list of destinations | Grouped sidebar with section labels; search or a command palette (⌘K) for power users, never as the only way |
| Records within records | Breadcrumbs + the parent's tab for the children |
| Account, settings, sign out | Account menu (avatar), same place on every page |
| Create something from anywhere | One global "New …" action, not one per page |
| Back to where I was | Browser Back must work. An in-app "← Invoices" link restores the list's URL state |

## 6. Consistency
- The nav is the same on every page of a section: same items, same order, same place. Don't hide items on some pages.
- One name per destination everywhere: nav label, page title, breadcrumb, links to it, emails (`ux-copy` Glossary).
- The logo goes home. Home is a real destination (overview or the most frequent job), not a marketing page inside the app.

## Checks
- [ ] Top level ≤ 7 items, named for what's there, ordered by use
- [ ] ≤ 2 levels, or breadcrumbs where deeper
- [ ] Current location marked with `aria-current` and a non-colour cue, parents included
- [ ] `<title>`, `<h1>`, nav label and breadcrumb agree
- [ ] Tabs, filters, sort, search, page and open record are in the URL and restore on reload
- [ ] Back from a detail page returns to the list as it was
