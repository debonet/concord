# Migration effective 2026-12-01: failed coverage test runs

`concord spec-coverage` no longer accepts a measurement run that contains
failed tests as the latest completed measurement. It reports the failed
suite's pass, failure and skip counts, exits non-zero, and preserves the
previous completed measurement. Fix the test failures and rerun coverage to
write a new completed measurement.

No project configuration or link changes are required. Projects that used a
red coverage run as their latest measurement should rerun `concord
spec-coverage` after their test suite passes. An existing measurement remains
available for reports when a later run fails.

Run `concord spec-coverage` from the Concord project root.

After reviewing this migration, update the `Concord migrations applied through: YYYY-MM-DD` line in the project's root `AGENTS.md` to the current date.
