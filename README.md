# Acme Shop: a CodeRabbit Verify demo

A tiny, dependency-free Node app (login, cart, checkout) built to demo
[CodeRabbit Verify](https://docs.coderabbit.ai/verify) end to end: PR scenarios, user journeys,
evidence, and the hand-off of bugs to Coding Agent.

The story: **tests pass and the code reads fine, but the customer is shown $80 while the
recorded charge is $100.** Only running the app catches it.

| Branch | Purpose |
| - | - |
| `main` | Correct baseline: checkout without coupons. |
| `feature/save20-coupon` | Open a PR from this one. Adds `SAVE20`, with two planted bugs. |
| `demo/save20-fix` | One commit on top of the feature branch that fixes both bugs (for the re-run step). |

Full walkthrough: **[DEMO.md](DEMO.md)**.

## Run locally

```bash
npm start            # http://localhost:3000, login demo@acme.test / demo-pass-123
npm test             # unit tests (pass on every branch, which is the point)
npm run journey      # HTTP walkthrough of the checkout journey; exit 1 = bugs found
```

Override the account with `TEST_USER_EMAIL` and `TEST_USER_PASSWORD`. Requires Node 20+.

## Layout

```
server.js                    routes and in-memory state
lib/{pricing,payments,views}.js
test/pricing.test.js
scripts/simulate-journey.js  local stand-in for a Verify run
demo/environment/            setup + startup scripts and instructions to paste into the CodeRabbit environment
demo/test-instructions.md    repo "Test instructions" for Verify
demo/user-journeys.md        five journeys to add to the library
```
