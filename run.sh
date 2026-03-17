#!/bin/bash
# /srv/projects/tests/puls-e2e/run.sh
# Run Playwright e2e tests for Puls frontend (:3051).
# Usage: ./run.sh [playwright args]
# Examples:
#   ./run.sh                              — all tests
#   ./run.sh e2e/map.spec.ts              — single spec
#   ./run.sh --headed                     — run with browser visible
#   BASE_URL=http://localhost:3051 ./run.sh

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Load NVM
export HOME="${HOME:-/home/dev}"
export NVM_DIR="$HOME/.nvm"
# shellcheck disable=SC1091
[ -s "$NVM_DIR/nvm.sh" ] && source "$NVM_DIR/nvm.sh"

echo "=== Puls Playwright e2e ==="
echo "  Dir    : $SCRIPT_DIR"
echo "  Node   : $(node --version 2>/dev/null)"
echo "  Base   : ${BASE_URL:-http://localhost:3051}"
echo "  Args   : ${*:-(all tests)}"
echo ""

exec npx playwright test "$@"
