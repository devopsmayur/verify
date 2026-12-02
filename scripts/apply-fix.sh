#!/usr/bin/env bash
# Demo step 5: land the fix commit on the PR branch.
set -euo pipefail
git fetch origin demo/save20-fix
git checkout feature/save20-coupon
git cherry-pick origin/demo/save20-fix
git push origin feature/save20-coupon
echo "Pushed. Verify re-runs automatically if 'Also verify new commits' is on; otherwise comment: @coderabbitai verify"
