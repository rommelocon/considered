---
name: ux-copy
description: Use whenever UI text is written or reviewed — button labels, links, errors, empty states, toasts, confirmations, loading text, headings, form help, string/i18n files, translations, locale formatting, right-to-left layouts. Actions named by outcome, errors that say what happened and what to do, empty states that name the next step, one term per concept, sentence case, no blame.
---

# UX Copy

Words are interface. A button that says "Submit" hides what will happen, and "Something went wrong" leaves the user with nothing to do. Copy is decided with the same care as layout.

## 0. Before writing a word
- Read `DESIGN.md` → **Voice** and its **Glossary** (`design-system`). Use those terms and that capitalisation.
- No glossary yet? Collect the nouns the product already uses (routes, headings, model names users see). Where two words name the same thing, pick one and add a Glossary to DESIGN.md.
- Use the user's words, not the database's: "invoice", not "record", "entity" or "item"; "teammate", not "user object".

## 1. Actions — say the outcome
| Rule | Not | But |
|---|---|---|
| Verb + object; the label tells you what happens | Submit · OK · Continue · Yes | Create invoice · Send 3 reminders · Save changes |
| The same verb from button to result | button "Remove", toast "Deleted" | button "Delete project", toast "Project deleted" |
| The dismiss option also names its outcome | Yes / No · OK / Cancel | Delete project / Keep project · Discard draft / Keep editing |
| Links name where they go | Click here · Learn more · Read more | See pricing · How refunds work |
| An ellipsis (…) only when the action needs more input first | Delete… (it deletes immediately) | Rename… · Export as… |
| Front-load the word that differs | Click to download the PDF | Download PDF |

- At most one action labelled with the word "new" or "create" per view. The primary action's label is the screen's job (`information-hierarchy`).
- Toggle labels describe the setting, not the action: "Email me weekly summaries" (on/off), not "Turn on emails".

## 2. Errors — what happened + what to do
Every error message answers two questions, in plain words and in this order: **what went wrong** (specifically) and **what the user can do now**.

| Not | But |
|---|---|
| Something went wrong. | We couldn't save your changes — the connection dropped. Your edits are kept here; try again. |
| Invalid input. | Enter a date after 1 Dec 2026. |
| Error 403. | You don't have access to this project. Ask an owner to invite you. |
| You entered an incorrect password. | That password doesn't match this account. Try again or reset it. |
| Oops! 😅 | (no jokes in errors — the user has just been blocked) |

- **No blame:** describe the problem, not the user ("That card was declined", not "You entered a bad card").
- **No jargon:** no stack traces, status codes or field keys in the main text. A code may go in small secondary text for support ("Ref: 8F2A").
- **Specific beats generic:** if the code can tell a timeout from a permission error, the copy says which.
- **Never lose their work:** the message says what was kept ("Your draft is saved").
- **Put it where the problem is:** field errors go under the field, page errors at the top with a link to each field (`form-ux`), action errors next to the action.
- The way forward is a real control (Retry, Reconnect, Request access), not just a sentence.

## 3. Empty states — name the next action
| Kind | Says | Example |
|---|---|---|
| First use | What will be here + the one action that creates it | "Invoices you send appear here." **Create invoice** |
| No results | Echo the query + how to widen it | "No invoices match 'acme' in Overdue." **Clear filters** |
| Cleared / done | Confirms the good outcome | "All caught up — no unpaid invoices." |
| No permission | Why + who can grant it | "Only owners can see billing. Ask Dana for access." |

Never just "No data", "Nothing here" or an illustration with no words.

## 4. Success, progress and confirmations
- **Success:** say what happened and to what, in past tense: "Invoice sent to dana@acme.co", not "Success!". If it can be undone, the toast says so: "3 invoices deleted · Undo".
- **Loading:** name what's loading when it takes more than a second: "Loading invoices…", "Uploading 2 of 5…". The button keeps its verb in the present continuous: "Saving…".
- **Confirm dialogs** (`feedback-affordance`): the title is a question naming action and object ("Delete project 'Atlas'?"), the body states the consequence ("Its 214 tasks are deleted for everyone. This can't be undone."), and the button repeats the verb.
- **Warnings come before the action**, not after it: "This sends an email to 1,204 customers" sits next to the button.

## 5. Terminology — one term per concept
- One concept, one word, everywhere: UI, emails, docs, errors. Pick one of each pair and list it in the Glossary: delete / remove / trash · sign in / log in · workspace / team / org · cancel / void.
- Use different words for different things: "remove" (from a list, reversible) and "delete" (gone) may both exist, but only if they mean different things.
- **Glossary format** in DESIGN.md → Voice:
  ```markdown
  ### Glossary
  | Use | Not | Means |
  |---|---|---|
  | Sign in | Log in, Login | Starting a session |
  | Delete | Remove, Trash | Gone for everyone, not recoverable |
  ```

## 6. Mechanics
- **Sentence case** for everything (buttons, headings, menus, tabs): "Create invoice", not "Create Invoice". Proper nouns and product names keep their capitals. No ALL CAPS in the text itself (use CSS `text-transform` if the design needs it, so screen readers don't spell it out).
- **Second person:** "your invoices", not "my invoices", except where the user is speaking ("I agree to the terms").
- **Numbers as digits** ("3 files"); real plurals (never "1 items" or "file(s)"); dates, numbers and currency formatted for the locale; relative time ("2 min ago") with the absolute time available on hover or focus.
- **Short:** buttons 1–3 words, toasts one line, errors two sentences at most. Cut "please", "simply", "just", "successfully" and exclamation marks.
- **No ambiguous icons standing in for words** where the action isn't universal (`feedback-affordance`).

## 7. Strings in code, other languages, right-to-left
**Strings**
- User-visible strings live in one place (an i18n/strings file, or constants next to the component when there's no i18n), keyed by meaning (`invoice.delete.confirm`), not by English text.
- No string built by concatenation (`"Delete " + count + " item"`) or by gluing parts of sentences together. Word order changes between languages. Use the platform's plural/ICU format: `{count, plural, one {Delete # invoice} other {Delete # invoices}}`.
- Give translators context: a note for ambiguous words ("Close" the dialog vs "close" the account).

**Room to grow**
- Translations run **30–40 % longer** than English (German, Finnish), and short labels can double. No fixed widths on buttons, tabs or table headers sized to English. Let text wrap or truncate with the full value available, and test with a pseudo-locale (`[Ŝåṽé çĥåñĝéš one two]`) or a long language.
- CJK and Thai have no spaces to break on. Don't rely on word-break for layout.

**Formatting** — never hand-format numbers, dates or money:
- `Intl.NumberFormat(locale, { style: 'currency', currency })` for money: symbol position, separators and decimals vary (€1,240.00 vs 1.240,00 € vs 1 240,00 €).
- `Intl.DateTimeFormat` for dates (12/03 is March in the UK and December in the US). Show unambiguous dates ("12 Mar 2027") where both audiences meet. `Intl.RelativeTimeFormat` for "2 days ago".
- Units, percentages and lists (`Intl.ListFormat`: "A, B, and C" vs "A, B et C") follow the locale too.
- The locale comes from the user's setting or the browser, not from the currency. A French user can pay in USD.

**Right-to-left** (Arabic, Hebrew, Persian, Urdu):
- `dir="rtl"` on `<html>` (or `dir="auto"` on user-generated text). Never flip with `transform: scaleX(-1)` on layout.
- **Logical CSS properties** everywhere: `margin-inline-start` not `margin-left`, `padding-inline`, `inset-inline-end`, `text-align: start`, `border-start-start-radius`. Tailwind: `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`, `text-start`. Physical `left`/`right` is a finding unless it means physical (a map).
- **Mirror icons that show direction** (back/forward arrows, chevrons in breadcrumbs, "send", progress that fills, undo/redo). **Don't mirror** icons of real objects or time: clocks, play/pause media controls, checkmarks, logos, a phone, a slash.
- Numbers stay LTR inside RTL text. Wrap mixed runs with `<bdi>` or `unicode-bidi: isolate` so "INV-1042" and phone numbers don't scramble.
- Test with `dir="rtl"` on the root and look for things that stay stuck to the left.

Find physical properties quickly:
```bash
grep -rnE "(margin|padding)-(left|right)|[^-](left|right):|text-align: *(left|right)|\b(ml|mr|pl|pr|left|right)-[0-9]" --include=*.{css,scss,tsx,jsx,vue,svelte,html} .
```

## 8. Find the usual suspects
```bash
grep -rniE ">(submit|ok|yes|no|click here|learn more)<|something went wrong|an error occurred|oops|invalid (input|value)|no data|\(s\)" --include=*.{tsx,jsx,vue,svelte,astro,html,json} .
```
Each hit is a candidate. Check it in context before reporting it.

## Severity (for `ux-auditor` / `/ux-review`)
| Finding | Severity |
|---|---|
| An error with no way forward, or one that hides that work was lost | **Major** |
| Generic action labels on a destructive or money action ("OK" on a payment) | **Major** |
| Generic errors and empty states, blame, jargon, the same concept under two names | **Minor** |
| Title Case, exclamation marks, "please"/"successfully", wordiness | **Polish** |

## Checks
- [ ] Every button and link names its outcome or destination; no Submit / OK / Click here
- [ ] Every error says what happened and what to do, offers a control to do it, and blames no one
- [ ] Every empty state names the next action (or confirms the good outcome)
- [ ] Success toasts say what happened to what; loading text says what's loading
- [ ] One term per concept, matching the DESIGN.md Glossary
- [ ] Sentence case, second person, real plurals, locale formatting
- [ ] No concatenated strings; room for longer translations
