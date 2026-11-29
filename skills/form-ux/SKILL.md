---
name: form-ux
description: Use whenever a UI has inputs — forms, settings, filters, checkout, sign-up, inline edit. Covers field grouping, label placement, validation strategy, smart defaults and progressive disclosure.
---

# Form UX

## Fields
- **Ask less.** For each field: is it needed for the job *now*? Can it be inferred, defaulted or asked later? Remove before you style.
- **Group** related fields under a short heading (Contact, Delivery, Payment). 3–7 fields per group.
- **Order** the way the user thinks about it, not the way the database stores it.
- **One column.** Side-by-side only for parts of one value.
- **Width hints length:** postcode field is short, address is long.

## Labels
- Always a visible `<label>` above the field. Placeholders are examples, never labels.
- Mark the minority: if most fields are required, mark "(optional)"; otherwise mark "required". Don't use a lone `*` without a legend.
- Help text sits under the label, before the user has to guess.

## Inputs
- Use the right control and keyboard: `type="email"`, `inputmode="numeric"`, `autocomplete` tokens (`name`, `email`, `street-address`, `cc-number`, `one-time-code`).
- ≤5 options → radio buttons; more → select or combobox; binary setting → switch only when it applies immediately, checkbox when it applies on submit.
- Don't split values the user thinks of as one (phone, date) unless a real constraint needs it.
- **Native apps:** the same rules, with each platform's controls:
  | Web | iOS (SwiftUI / RN) | Android (Compose / RN) | Flutter |
  |---|---|---|---|
  | `type` / `inputmode` | `.keyboardType(.emailAddress / .numberPad / .decimalPad)` (RN `keyboardType`) | `KeyboardOptions(keyboardType = KeyboardType.Email / Number)` | `TextInputType.emailAddress / number` |
  | `autocomplete` | `.textContentType(.emailAddress / .oneTimeCode / .postalCode)` (RN `textContentType`) | `Modifier.semantics { contentType = … }` / autofill (RN `autoComplete`) | `autofillHints: [AutofillHints.email]` |
  | Enter submits / moves on | `.submitLabel(.next / .done)` + `@FocusState` to move | `ImeAction.Next / Done` + `FocusRequester` | `textInputAction` + `FocusNode` |
  | `<label>` above | a visible label above the field. Placeholder-only fields fail here too | `OutlinedTextField(label = …)` (the label stays visible as it floats) | `InputDecoration(labelText:)` |
  | Date / time | the platform picker (`DatePicker`, `.graphical` or compact), never a hand-built one | Material `DatePicker` dialog | `showDatePicker` |
  Secure fields (`SecureField`, `PasswordVisualTransformation`, `obscureText`) get a show/hide toggle.

## Validation
- Validate **on blur** for format, **on submit** for everything; re-validate **on input** only once a field has shown an error (so the error clears as they fix it).
- Never validate an empty field on blur. Never disable the submit button to signal errors — let them press it and show what's wrong.
- On submit failure: error summary at the top linking to each field, focus moves to the summary or first invalid field, each field has its message next to it (`aria-describedby`, `aria-invalid`).
- Messages say how to fix: "Enter a date after 1 Dec 2026", not "Invalid date". Wording rules for labels, help and errors are in `ux-copy`.
- Server errors map back to the field when possible. **Never clear the user's input on error.**

## Smart defaults
Prefill from what's known (account, last time, locale, most common choice). Default to the safe option when the choice has a worst case.

## Progressive disclosure
Show advanced options behind a clearly labelled toggle ("More options"), reveal conditional fields only when the triggering answer is given, split long flows into steps with a progress indicator and a review step before commit.

## Submit
Button label = the outcome ("Create invoice", not "Submit"). Disable *during* submission and show progress on the button; guard against double submit. Preserve form state across navigation and refresh for long forms.
