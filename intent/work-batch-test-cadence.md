> {#m-98trx9} USER: "Change Concord’s development workflow so the full test suite runs once per completed architectural work batch, not once per fixer.
>
> Follow Concord’s specs-before-code process. First inspect the current specifications, portable AGENTS.md, architect/fixer roles, orchestration guidance, and test/validation commands. Update the owning specifications first, then run `bin/concord remap` and the appropriate scoped Concord checks. Implement the workflow and instructions from those specifications. Add or update tests and documentation.
>
> ## Work-batch lifecycle
>
> 1. A user request opens one architectural work batch.
> 2. The architect examines the request, records any human intent, updates the relevant specifications, and produces a coordinated fixer plan.
> 3. Run `bin/concord remap` and checks scoped to the architectural changes. Do not run the full project test suite yet.
> 4. Launch parallel fixers for independent plan items. Each fixer:
>    - owns a defined set of files or responsibilities;
>    - writes or updates unit tests first;
>    - runs those tests and confirms they fail for the intended reason before implementation;
>    - implements the change;
>    - confirms the new tests pass;
>    - updates the required implementation and test links and other Concord records;
>    - reports completion without running the full project suite.
> 5. Wait until every fixer in the batch has finished. Resolve any shared-file coordination before proceeding.
> 6. Run Concord checks scoped to all changed motives, specs, files, relationships, and affected modules. Include all affected test units, runtime-coverage evidence, and module invariants. Use `concord validate --changed` or the current supported equivalent when it can safely establish the affected set.
> 7. If the index or dependency evidence is stale, incomplete, dynamic, or otherwise insufficient to prove the affected set, expand the scoped checks or fall back to the full relevant Concord gate. Never report an incremental pass when required evidence is missing.
> 8. Only after all fixers are done and the scoped Concord gates pass, run the full project test suite once.
> 9. If that final full suite finds a failure, fix it and rerun the full suite before declaring the batch complete.
>
> ## Required changes
>
> - Remove or revise instructions that require the full test suite after each individual fixer completion.
> - Make clear that targeted tests are required during each fixer’s work, while the full suite is a batch-level check.
> - Keep Concord validation strict. Do not weaken gates or omit affected tests to save time.
> - Preserve the full-suite command and existing failure reporting.
> - Define how one batch is recognized, how parallel fixer completion is tracked, and what evidence is required before the final full suite.
> - Audit all shipped instructions and role files for contradictory test cadence.
>
> ## Tests and documentation
>
> Add tests for the workflow rules where they are represented in code. Update portable agent instructions and relevant role/orchestration documentation so agents follow the same sequence.
>
> At the end, report:
> - which instructions and specifications changed;
> - how the batch boundary and fixer completion are tracked;
> - which scoped checks run before the full suite;
> - the full-suite result and elapsed wall time;
> - the final Concord validation result.
>
> Do not commit or publish unless separately requested."
