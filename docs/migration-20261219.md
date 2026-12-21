# Migration effective 2026-12-19: strict coverage results

`concord spec-coverage` now exits nonzero whenever a full measurement or
`--report` contains a finding under **Uncovered**, **Covered but unspecified**,
**Review file problems**, or **Unmeasured execution**. The full report remains
available on either exit status. Focused `--sid` and `--file` queries keep
their useful output while also failing when they find uncovered work: `--sid`
exits nonzero when no test proves the requested statement, and `--file` exits
nonzero when any printed source region is uncovered.

Run the project's full test suite, then run `concord spec-coverage` and resolve
every listed finding before treating coverage as passing. A measurement may
have completed successfully while its coverage report still fails; completion
of the test runner alone is not a coverage pass. Do not suppress findings with
review entries or file-wide links.

No project configuration changes are required. Projects with a saved report
that already contains findings should rerun the full test suite to refresh the
measurement, then resolve the resulting findings.

After reviewing this migration, update the `Concord migrations applied through:
YYYY-MM-DD` line in the project's root `AGENTS.md` to the current date.
