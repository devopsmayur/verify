#!/usr/bin/env bash
# Reset the PR branch to its buggy starting point (tag demo-start) so you can demo again.
# Close the existing PR first (or it will show the force-push as new commits).
set -euo pipefail
git fetch origin --tags
git checkout feature/save20-coupon
git reset --hard demo-start
git push --force-with-lease origin feature/save20-coupon
echo "Branch reset to demo-start. Re-open or re-run the PR."
