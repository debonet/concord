> {#m-fna28a} USER: "Make Concord’s checks reuse prior successful evidence and validate only the parts that could have been affected by changes.
>
> If Concord can cheaply establish that the project state and all relevant check inputs match a previously successful run, return pass immediately and say that the saved evidence was reused. If inputs changed, identify and check only affected specifications, code regions, test units, coverage records, and module relationships. Run everything only for the first baseline when no usable evidence exists, or when the changed inputs genuinely affect most of the project. This must be an uncommon, explainable fallback—not the default.
>
> Persist versioned successful evidence atomically; use Git tree identity for clean projects and dirty journals, index freshness, and metadata to locate candidates in dirty worktrees. Recompute content identities only for candidates that may have changed. Propagate changes through relevant relationships and dependencies, preserve complete coverage only when all records remain valid, and explain every expanded or full run. Make normal tests and coverage incremental by default, provide explicit full-run commands, and use a measurable full-run threshold. Never replace good evidence with failed, partial, interrupted, or uncertain results." 

> {#m-cmxlc7} USER: "Yes, and all this should be done through concord not through direct npm run test calls."
>
> Context: "all this" is the incremental test and coverage workflow that reuses
> per-test evidence when its actual inputs remain unchanged, runs only affected
> tests when inputs change, and falls back only when the affected set cannot be
> established safely. Agents request these checks through Concord commands.
