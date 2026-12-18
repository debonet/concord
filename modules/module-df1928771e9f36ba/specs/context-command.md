# Context

Statement ids: complete

{#s-5rpo9u <m-yzk3ge,m-akl3xi} `concord context --for <role> --intent <description> --budget <tokens>` builds a context pack from the current project's Concord map. `<role>` is `architect` or `fixer`; `<description>` is the new, non-empty intent text supplied directly to the command, not a stored motive id; `<tokens>` is a positive integer budget for the rendered pack.
* {#s-64jr5f <m-djixd2} When no recorded motive matches the supplied intent, the command emits no context pack and writes an actionable error to standard error asking the caller to generalize and elaborate the intent in 2–3 complete paragraphs that describe the underlying capability or domain, affected area, desired outcome, and known constraints. The message says to preserve the user's request, distinguish inference from stated requirements, and not invent requirements before retrying with the fuller description.
* {#s-6htuib <arch} When Concord rejects a sparse intent, it writes the same elaboration guidance to standard error as it writes when no recorded motive matches.
* 

## Graph walk

* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* {#s-6i2eqi <m-yzk3ge,m-akl3xi,m-djixd2} The command exits 0 when it produces a pack, 1 when the available budget cannot hold the required context manifest, and 2 for invalid arguments, invalid project configuration, or when no recorded motives match the supplied intent.
* {#s-abvpic <m-yzk3ge,m-akl3xi,m-djixd2} The command reads Concord artifacts from its working directory.
* {#s-cejf8l <arch} Before motive matching, Concord rejects an intent that contains fewer than two non-empty paragraphs separated by a blank line.
* {#s-fhtsx6 <m-ys83wz,m-akl3xi} If the supplied description, complete pointer manifest, and required pack metadata cannot fit the budget, the command exits 1 without emitting a partial pack.
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 
* 

## Output safety

* 
* 
{#s-kwrho8 <arch} When Concord rejects a sparse intent, it emits no context pack and exits 2.
* {#s-n9ifqc <m-yzk3ge,m-akl3xi,m-djixd2} The command reads project configuration from its working directory.
* {#s-nota3s <arch} Before motive matching, Concord rejects an intent that contains fewer than 20 distinct content tokens under the motive-matching tokenizer.
* {#s-rs19jb <m-yzk3ge,m-akl3xi,m-djixd2} When it produces a context pack, the command writes the pack to standard output.
* {#s-vl9z7f <m-ys83wz,m-akl3xi} Concord discovers the complete reachable graph independently of the detail budget.

## Detail and pointers

* 
* 
* {#s-wof07t <m-yzk3ge,m-akl3xi,m-djixd2} The command does not modify project source files.
* 

* {#s-hp433f <m-yzk3ge} `context` is a utility command that builds a role-specific, budgeted context pack from the project's Concord graph (`specs/context.md`).
* 
* {#s-wq42my <m-yzk3ge} `concord context` dispatches to the context builder specified in `specs/context.md`, preserving its working directory, standard streams and exit status.
