#!/usr/bin/env bash
# Copies the Ledgerly fixture app into the eval workspace (the current directory).
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
cp -R "$here/ledgerly/." .
