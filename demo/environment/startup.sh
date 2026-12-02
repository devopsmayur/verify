#!/usr/bin/env bash
# Paste into the environment's "Startup script" for this repository.
# Verify runs this on EVERY run, after restoring the snapshot and checking out
# the code under test. Per the Verify docs: start every service, then end with
# a readiness check so the log shows when the app is up.
set -euo pipefail

export PORT=3000
# TEST_USER_EMAIL / TEST_USER_PASSWORD come from the environment's variables
# and secrets; the app falls back to demo defaults if they are unset.

node server.js > /tmp/app.log 2>&1 &

until curl -sf "http://localhost:${PORT}/healthz" > /dev/null; do sleep 1; done
echo "Acme Shop is up on http://localhost:${PORT}"
