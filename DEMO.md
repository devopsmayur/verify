# End-to-end Verify demo runbook

About 20 minutes. Sources: [Verify overview](https://docs.coderabbit.ai/verify),
[Set up](https://docs.coderabbit.ai/verify/setup.md), [Test PRs](https://docs.coderabbit.ai/verify/pull-requests.md),
[User journeys](https://docs.coderabbit.ai/verify/user-journeys.md), [Results](https://docs.coderabbit.ai/verify/results.md).

## 0. Prerequisites (do before the audience arrives)

- CodeRabbit Cloud org on GitHub Cloud with **Verify** in the sidebar (open beta).
- The CodeRabbit GitHub app installed on `devopsmayur/verify`.
- You are an org Admin with a Review seat or active trial, Coding Agent is enabled, and data retention is on
  (needed to create and prepare environments).
- Verify skips public GitHub repos for *automatic* runs. Either make the repo private, or use the
  `@coderabbitai verify` comment (never filtered).

## 1. Prepare the environment (once)

1. App: **Code > Environments** (app.coderabbit.ai/code/environments) > create an environment, e.g. `acme-shop`.
2. Toolchain: **Node.js 22**. Setup method: **Custom**; paste `demo/environment/setup.sh`.
3. Startup instructions: paste `demo/environment/startup-instructions.md`.
4. Variables (non-production only; the tester can read them): `TEST_USER_EMAIL=demo@acme.test`,
   `TEST_USER_PASSWORD=demo-pass-123`.
5. Assign `devopsmayur/verify`, set the repository's **Startup script** to `demo/environment/startup.sh`, then prepare
   until the status is **Ready**. Re-prepare after changing setup.

## 2. Add the repository to Verify

**Verify > Add repository**: repository `devopsmayur/verify`, default branch `main`, the `acme-shop` environment.
Then **Journey Testing > Settings > Test instructions**: paste `demo/test-instructions.md`.

Talking point: Verify has no `.coderabbit.yaml` settings; everything is configured per repository in the app.

## 3. Pull request run (the headline)

1. Push `main` and `feature/save20-coupon`, open a PR `feature/save20-coupon` into `main` (`scripts/open-demo-pr.sh` or the link git prints).
2. Optional: **Review > Verify**, turn on **Auto Verify** and **Also verify new commits**; paste `demo/selection-rules.md` into
   **Custom selection rules**. Otherwise comment on the PR as a new comment (not a thread reply):

   ```
   @coderabbitai verify
   ```

   Steer it if you like: `@coderabbitai verify check that the charge matches the discounted total after a page reload`.
3. Watch the single **CodeRabbit Verify** comment move: *Planning scenarios* > *Scenarios ready* > final label.
   Progress during testing only appears on the PR's **Verify** tab in CodeRabbit Explain.
4. Expected result: **Bugs found**, roughly like the website's example:
   - Apply the discount at checkout: bug. Confirmation says $80.00, simulated charge is $100.00.
   - Keep the discount after refresh: bug. Reloading `/checkout` drops SAVE20.
   - Reject an invalid coupon: passed.
   Scenarios are written by an LLM, so wording and counts vary; the two bugs are deterministic in the app.
5. Open the **Verify** tab: play the recording, screenshots, API requests, execution log. Show **Edit with a prompt** / **Delete** on a scenario.
6. Talking points: `npm test` is green and the diff looks reasonable, because `calculateTotals` is correct; the bug is
   in `lib/payments.js` and in where the coupon is stored. Verify doesn't block merges (no check run/status).

## 4. Hand findings to a coding agent

On the PR's Verify tab: **Fix issues with AI** > pick findings and evidence > **Copy markdown** or **Open in Codex**.
(PR findings have no Create ticket action; that exists for journey findings.)

## 5. Re-run on a fix

Push the fix and show an *Outdated run* get superseded and the new commit pass:

```bash
git checkout feature/save20-coupon
git cherry-pick origin/demo/save20-fix     # or: ./scripts/apply-fix.sh
git push origin feature/save20-coupon
```

With **Also verify new commits** on, Verify starts itself; otherwise comment `@coderabbitai verify` again. Saved scenarios are reused.
Expected: **All scenarios passed**.

## 6. User journeys (library + schedule)

1. **Journey Testing > User journeys**: **Map with an Agent** (read-only analysis; shows how it discovers checkout and login),
   and/or **Add user journey** from `demo/user-journeys.md`.
2. **Run tests**, branch `feature/save20-coupon` (or `main` after merging the buggy PR). Each journey gets its own sandbox, in parallel.
3. Findings land in **Bugs** / **Blockers**; open one to see Actual vs Expected, repro steps, **View occurrence history**.
4. **Fix with Coding Agent** (prefilled task, you press start). Optional: connect Jira/Linear and **Create ticket**.
5. **Schedules > Create schedule**: tags `coupon`, daily, optional **Auto create issues**. A later run on a fixed branch closes the bug.

## 7. Blocker demo (30 seconds)

Remove `TEST_USER_PASSWORD` or set a wrong one in the environment, re-prepare, run a journey: Verify reports a **Blocker**
(can't sign in) with Impact and Suggested remediation, not a false pass. Restore it afterwards.

## 8. Local changes (optional)

The Verify overview lists a third run type: `coderabbit verify` from a local checkout tests captured Git changes without pushing.
The CLI page I read didn't document that command yet, so run `cr verify --help` on your CLI version before demoing it.

## Reset between demos

Close the PR, then run `scripts/reset-demo.sh`: it force-resets `feature/save20-coupon` to the tag `demo-start`
(the buggy commit). Open a fresh PR with `scripts/open-demo-pr.sh`.

## Local rehearsal (no CodeRabbit needed)

```bash
git checkout feature/save20-coupon && npm start &    # then:
npm run journey                                      # BUGS FOUND (2)
git checkout demo/save20-fix                         # restart server, then:
npm run journey                                      # PASSED
```
