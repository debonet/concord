# Migration guide: incremental successful-evidence checkpoints

Effective date: 2026-12-28

This migration changes the default test, coverage, and validation commands from
full recomputation to safe reuse of successful Concord evidence.

## Adopted projects

Review the project's `concord.json` coverage suites and make sure every test
command that must be checked appears in the declared suites. If `npm test`
currently runs a supported test suite directly, change it to `concord test`.
Add `test:full` as `concord test --full` for a deliberate complete run. Keep
custom test commands only when their execution is represented in Concord's
coverage configuration and dependency records. Do not overwrite a custom
script until its suites and setup are represented.

Use `concord validate`, `concord test`, and `concord spec-coverage` for normal
work. They reuse saved successful evidence or check the affected closure. Use
`concord validate --full`, `concord test --full`, and
`concord spec-coverage --full` when a full audit is intended. In the Concord
source package, use `npm test` for the incremental test command and
`npm run test:full` for the full Jest suite.

The first run after this update or after `concord clean` builds a full
baseline. The full-run threshold is 60 percent of test units after dependency
expansion. The report explains any broad fallback. Cache loss requires a new
baseline but cannot create a false pass. No cache file needs to be committed.

Update the project's migration record in `AGENTS.md` to 2026-12-28 after this
guide is reviewed and applied or found inapplicable.
