# Concord context packs

Statement ids: complete

## Purpose


`concord context` turns Concord's links into a compact, role-specific bundle an agent can use to begin work without loading unrelated project material.

## Command

* {#s-5rpo9u <m-yzk3ge@48080f7,m-akl3xi@c683b83} `concord context --for <role> --intent <description> --budget <tokens>` builds a context pack from the current project's Concord map. `<role>` is `architect` or `fixer`; `<description>` is the new, non-empty intent text supplied directly to the command, not a stored motive id; `<tokens>` is a positive integer budget for the rendered pack.
* {#s-n9ifqc <m-yzk3ge@48080f7,m-akl3xi@c683b83,m-djixd2@7c5280d} The command reads project configuration from its working directory.
* {#s-abvpic <m-yzk3ge@48080f7,m-akl3xi@c683b83,m-djixd2@7c5280d} The command reads Concord artifacts from its working directory.
* {#s-rs19jb <m-yzk3ge@48080f7,m-akl3xi@c683b83,m-djixd2@7c5280d} When it produces a context pack, the command writes the pack to standard output.
* {#s-wof07t <m-yzk3ge@48080f7,m-akl3xi@c683b83,m-djixd2@7c5280d} The command does not modify project source files.
* {#s-6i2eqi <m-yzk3ge@48080f7,m-akl3xi@c683b83,m-djixd2@7c5280d} The command exits 0 when it produces a pack, 1 when the available budget cannot hold the required context manifest, and 2 for invalid arguments, invalid project configuration, or when no recorded motives match the supplied intent.
* {#s-64jr5f <m-djixd2@7c5280d} When no recorded motive matches the supplied intent, the command emits no context pack and writes an actionable error to standard error asking the caller to generalize and elaborate the intent in 2–3 complete paragraphs that describe the underlying capability or domain, affected area, desired outcome, and known constraints. The message says to preserve the user's request, distinguish inference from stated requirements, and not invent requirements before retrying with the fuller description.
* {#s-cejf8l <arch} Before motive matching, Concord rejects an intent that contains fewer than two non-empty paragraphs separated by a blank line.
* {#s-nota3s <arch} Before motive matching, Concord rejects an intent that contains fewer than 20 distinct content tokens under the motive-matching tokenizer.
* {#s-kwrho8 <arch} When Concord rejects a sparse intent, it emits no context pack and exits 2.
* {#s-6htuib <arch} When Concord rejects a sparse intent, it writes the same elaboration guidance to standard error as it writes when no recorded motive matches.
* {#s-rq77hv <m-ys83wz@b8b500d} The context pack is Markdown with sections for metadata, detailed nodes and pointers. Every discovered node is represented once as either detail or a pointer, and is identified by type (`m`, `s`, `t`, `c` or `i`), id or path, and source location where available.

## Graph walk

* {#s-l7o3mk <m-ewg9r6@41d7a65,m-akl3xi@c683b83} The supplied intent description is transient input, not a project node.
* {#s-0s1xq0 <m-ewg9r6@41d7a65,m-akl3xi@c683b83} Concord matches the supplied intent description against recorded motive text.
* {#s-dmd19e <m-ewg9r6@41d7a65,m-akl3xi@c683b83} From each matching motive, Concord follows its root references to its conclusion statements.
* {#s-9ussv8 <m-ewg9r6@41d7a65,m-akl3xi@c683b83} From each reached statement, Concord follows its root references to that statement's conclusion statements.
* {#s-e2p7qo <m-ewg9r6@41d7a65} When a reached statement names another motive as a root, Concord records that motive as related to the reached statement and adds it to the graph.
* {#s-7clqp3 <m-ewg9r6@41d7a65} Concord follows the conclusion statements of each added motive.
* {#s-bvdft3 <m-ewg9r6@41d7a65} Concord repeats root expansion until no new motives or statements are reached.
* {#s-3e5zk8 <m-ewg9r6@41d7a65} A node reached by several paths appears once and retains every distinct incoming relationship.
* {#s-em1ktd <m-akl3xi@c683b83} Concord tokenizes the supplied description and each recorded motive as lowercase Unicode word tokens, ignoring tokens shorter than three characters and tokens in a built-in English stop-word list.
* {#s-uu2ku2 <m-akl3xi@c683b83} A motive matches when it shares at least the smaller of two and the query's distinct content-token count; if the query has no distinct content tokens, no motives match.
* {#s-fy8szt <m-akl3xi@c683b83} Concord includes every matching motive and ranks them by shared distinct token count from highest to lowest, then by motive id; a lexical match is a candidate, not a claim that the motive is relevant.
* {#s-mttcur <m-akl3xi@c683b83} Concord reports each match's shared tokens and the fraction of query content tokens matched.
* {#s-1ig26d <m-ewg9r6@41d7a65,m-2xr2e6@7e323df} For either role, the walk includes every motive and specification statement reachable by root references from the matched motives.
* {#s-s0ly8j <m-ewg9r6@41d7a65,m-2xr2e6@7e323df} For the fixer role, the walk includes each test unit that proves or guards a reached statement.
* {#s-clt7np <m-ewg9r6@41d7a65,m-2xr2e6@7e323df} For the fixer role, the walk includes each implementation region or file-wide implementation that implements a reached statement.
* {#s-wczz3r <m-ewg9r6@41d7a65,m-2xr2e6@7e323df} For the fixer role, the walk includes each test unit named by a modern `@tested-by` reference and the whole test file named by a legacy path-only reference.
* {#s-27j72w <m-ewg9r6@41d7a65,m-2xr2e6@7e323df} For the fixer role, the walk includes each interactive check named by a reached implementation region's `@checks` reference.
* {#s-qb1zch <arch} A source file is the parent node for its code regions, and each scoped code region is a separate child with its original source line range.
* {#s-hedgh3 <arch} A scoped code region's identity uses the source path, directive-group location, and original source line range.
* {#s-1efwfu <arch} A scoped code region's detail contains only its complete source region.
* {#s-2ci94r <arch} A file-wide implementation uses the code-file node, whose detail contains the complete file.
* {#s-ujpx7b <arch} Concord budgets each scoped code region independently; a region that does not fit remains a pointer and does not prevent later regions from being considered.
* {#s-prordk <m-gd4p2n@a6899de,m-crpm38@dfb3e45} A test node for a parsed call is identified by its explicit `#ut-` or `#it-` marker and carries only that call's source range and effective resolving proof or guard links.
* {#s-tksqmb <m-gd4p2n@a6899de,m-crpm38@dfb3e45} A specification statement reaches a test unit directly only through that call's proof or guard relationship; a test reached through an implementation's `@tested-by` relationship follows the code-to-test edge.
* {#s-2846ir <m-gd4p2n@a6899de,m-crpm38@dfb3e45} A modern `@tested-by #ut-…` or `@tested-by #it-…` link reaches that same test-unit node and includes no unrelated calls from its file.
* {#s-ntbxd3 <m-gd4p2n@a6899de,m-crpm38@dfb3e45} A legacy `#t-` or path-and-location `#tu-` link resolves to its corresponding test node during migration.
* {#s-l6m7tk <arch} When a relevant parsed test call has no current or legacy test-identity marker, Concord represents it with one legacy test node for the whole test file instead of a call-level node.
* {#s-qi3gai <m-ewg9r6@41d7a65} For the architect role, tests and implementation files reached from the matched statement graph appear only as pointers; their contents are not included in detail. Test and implementation nodes are leaves of the walk.
* {#s-ixtkjn <m-ewg9r6@41d7a65,m-akl3xi@c683b83} Lexical matching selects only the starting motives; after that selection, the walk follows Concord's recorded relationships only and does not add downstream nodes because their text appears similar.
* {#s-pn6jz3 <m-ewg9r6@41d7a65,m-akl3xi@c683b83} The walk records the relationship path by which each node was reached.
* {#s-lcw0l7 <m-ewg9r6@41d7a65} Reaching a node more than once does not repeat its content or increase its graph distance; traversal terminates when the reachable set stops changing.
* {#s-vl9z7f <m-ys83wz@b8b500d,m-akl3xi@c683b83} Concord discovers the complete reachable graph independently of the detail budget.

## Detail and pointers

* {#s-mx8w34 <m-ys83wz@b8b500d,m-akl3xi@c683b83} Concord orders discovered nodes by shortest distance from the supplied intent. At equal distance, motives precede statements, tests, and code; matched motives at equal distance are ordered by shared-token count from highest to lowest, then remaining ties are ordered by id or path.
* {#s-iokfxu <m-ys83wz@b8b500d,m-akl3xi@c683b83} The supplied intent description is always included verbatim in pack metadata.
* {#s-fhtsx6 <m-ys83wz@b8b500d,m-akl3xi@c683b83} If the supplied description, complete pointer manifest, and required pack metadata cannot fit the budget, the command exits 1 without emitting a partial pack.
* {#s-iww57t <m-ys83wz@b8b500d,m-akl3xi@c683b83} The command considers each matching motive and other node in the order defined above, rendering its complete detail when it fits the remaining budget and otherwise retaining its pointer before considering the next node.
* {#s-7bh252 <m-ys83wz@b8b500d} A motive's detail is its verbatim text.
* {#s-ocndnd <m-ys83wz@b8b500d} A statement's detail is its full marked statement text.
* {#s-q9tdw2 <m-ys83wz@b8b500d} An interactive check's detail is its complete `Do` and `Look for` text.
* {#s-g5k75w <m-ys83wz@b8b500d} A test unit's detail contains only its complete source lines.
* {#s-tnw4o8 <m-ys83wz@b8b500d} A scoped code region's detail contains only its complete source lines, and a file-wide code node's detail contains the complete file.
* {#s-yhqoz3 <m-ys83wz@b8b500d} For the architect role, test and implementation nodes are pointers only and their contents are not included in detail.
* {#s-hsm1y3 <m-ys83wz@b8b500d} Each detailed node includes its id or path, original source location where available, and every relationship path leading to it.
* {#s-rj5i3n <m-ys83wz@b8b500d} A pointer gives the node's type, id or path, source location where available, shortest distance, and direct relationship paths from included nodes, so an agent can retrieve it from the project when needed.
* {#s-1fnspp <m-ys83wz@b8b500d} The command never splits detailed node content.
* {#s-hxpbqi <m-ys83wz@b8b500d} The pack reports the requested budget and a deterministic estimated token count for its rendered output; that estimate does not claim to match every model tokenizer.

## Output safety

* {#s-2mr2du <m-yzk3ge@48080f7} A context pack visibly distinguishes node detail from pointer detail. {#s-csxk1a <m-yzk3ge@48080f7} Pack metadata is labeled as metadata.
* {#s-iucepc <m-yzk3ge@48080f7} A pointer-only node is not presented as reviewed or understood; the agent reads the referenced project material before relying on its content.
