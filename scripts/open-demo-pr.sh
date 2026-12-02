#!/usr/bin/env bash
# Demo step 3: open the PR (needs GitHub CLI: `gh auth login`). Falls back to printing the URL.
set -euo pipefail
REPO="devopsmayur/verify"
if command -v gh >/dev/null 2>&1; then
  gh pr create --repo "$REPO" --base main --head feature/save20-coupon \
    --title "Apply SAVE20 at checkout" \
    --body "Adds the SAVE20 coupon (20% off) to checkout and shows the discount on the order confirmation."
else
  echo "gh not installed. Open: https://github.com/$REPO/compare/main...feature/save20-coupon?expand=1"
fi
