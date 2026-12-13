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
