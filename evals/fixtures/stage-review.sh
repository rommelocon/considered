#!/usr/bin/env bash
# Stages Ledgerly as a git repo on `main`, then a feature branch whose diff adds a
# "Send reminder" dialog with known problems — the input for the /ux-review case.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/ledgerly/." .

git init -q -b main
git config core.autocrlf false
git config user.email "evals@example.invalid"
git config user.name "Considered evals"
git add -A
git commit -q -m "Ledgerly base"

git checkout -q -b feature/reminder-dialog
cp "$here/review-diff/reminder.html" reminder.html
cp "$here/review-diff/reminder.js" reminder.js
cat "$here/review-diff/reminder.css" >> styles.css
git add -A
git commit -q -m "Add send reminder dialog"
