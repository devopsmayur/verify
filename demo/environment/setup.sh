#!/usr/bin/env bash
# Paste into the environment's "Setup script" (Setup method: Custom).
# Runs ONCE when the environment is prepared, not on every Verify run.
# Toolchain to select in the environment: Node.js 22.
set -euo pipefail

node --version
# The app has zero npm dependencies, so there is nothing to install.
# For a real app this is where `npm ci`, builds and codegen belong.
npm test
