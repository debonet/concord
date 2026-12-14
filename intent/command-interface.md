> {#m-97esna} USER: "let's rename/refactor. I want a:
>
> * validate - verifies that all links are present and not stale
> * reamp - remaps semantic ids to proper ids
> * clean - erases cached information
> * find-conflicts - finds potential conflics between specs, motives, guidance
>
> validate is the gate. It should prohibit file-wide tags, with a flag to allow. It should also require that all code is covered (again, a flag can turn that off). Errors should direct the model to the tools that can help fix (e.g. link-refine, test-refine)"

> {#m-3xe0af} USER: "Yes, make diagnostics, then depricate spec-map and put it somewhere the agent will have to work to find it."

> {#m-xaxdow} USER: "`reamp` is a typo! The utility should be called `remap`."

> {#m-x6ducn} USER: "Refactor Concord to eliminate the legacy `spec-map` name and remove its compatibility command, while preserving Concord’s current behavior.
>
> First inventory every remaining `spec-map` reference in commands, libraries, tests, specs, documentation, hooks, package files, and cache paths. Distinguish compatibility references from core mapping behavior. Identify callers that must migrate and any historical references that should remain for migration history.
>
> Follow Concord’s specs-before-code process:
>
> 1. Update the specifications first. Move the contracts in `specs/spec-map*.md` into responsibility-named specifications for the shared Concord model and the relevant commands or libraries. Preserve every existing statement’s text, roots, and stable `#s-` ID when relocating it. Do not create replacement IDs for statements that already have IDs.
> 2. Define the removal of `bin/spec-map` and the compatibility adapter, including the release boundary and migration instructions for projects still invoking them.
> 3. Specify clear names and interfaces for the remaining source-reading, parsing, indexing, analysis, validation, remapping, cache, and migration libraries. The names should describe their responsibilities and must not use `spec-map`.
> 4. After the spec changes, run `bin/concord remap` and `bin/concord validate`.
>
> Then implement from those specifications:
>
> - Remove the legacy command and adapter according to the specified release boundary.
> - Rename the remaining libraries, tests, cache paths, and active documentation references.
> - Update every caller, hook, package file, and test import.
> - Keep behavior and test coverage intact. Rename or reorganize tests; do not delete tests merely because their filenames contain `spec-map`.
> - Preserve existing `#s-`, `#ut-`, `#it-`, and persistent `#im-` identities. Do not regenerate IDs for existing artifacts.
> - Keep dated migration history when it needs to explain the old command, unless a specification explicitly requires removing that historical reference.
>
> Run the full test suite after the final implementation changes and run `bin/concord validate`. Report which legacy references were removed, which historical references remain and why, the new library boundaries, and both verification results. Do not commit or publish unless separately requested."
