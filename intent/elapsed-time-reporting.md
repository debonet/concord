> {#m-t1m1ng} USER: "Add consistent elapsed-time reporting to Concord commands and the project’s test commands.
>
> Follow Concord’s specs-before-code process: first inventory command dispatch, output formats, and test scripts; update the relevant specifications; run `bin/concord remap` and `bin/concord validate`; then implement from those specs. Add tests and documentation. Run the full test suite and `bin/concord validate` at the end.
>
> ## Concord commands
>
> Every standalone `concord <subcommand>` invocation should report its elapsed wall-clock time, including successful runs, errors, and early exits.
>
> - Measure with a monotonic clock.
> - Keep existing command output and exit codes intact. Timing must not corrupt JSON or other machine-readable stdout; choose and specify an appropriate output channel or structured-output field.
> - Avoid duplicate timing lines when commands call shared internal functions. Each top-level CLI invocation reports once.
> - Use a consistent, readable duration format and include precise milliseconds when useful.
> - For slow or multi-phase commands, report phase durations too, so users can distinguish cache/index loading, parsing, analysis, and validation time. Do not add expensive instrumentation that materially slows the commands.
>
> ## Tests and other test commands
>
> Inventory Jest and every other test command declared or used by the project, including package scripts and CI/build targets. Make test runs report:
>
> - Total elapsed wall-clock time.
> - Per-suite or per-test durations where the runner supports them.
> - A clear distinction between wall-clock elapsed time and summed test durations when tests run in parallel.
>
> Keep test results, failure details, exit codes, and existing output consumers working. Cover full and targeted test runs, and ensure failures still report elapsed time.
>
> ## Documentation and verification
>
> Document the timing format and where it appears. Add tests for success, failure, early exit, structured output, and parallel test timing. Do not commit or publish unless separately requested."
