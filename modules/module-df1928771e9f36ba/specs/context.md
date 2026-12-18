# Context

Statement ids: complete

{#s-0s1xq0 <m-ewg9r6,m-akl3xi} Concord matches the supplied intent description against recorded motive text.
* {#s-1efwfu <arch} A scoped code region's detail contains only its complete source region.
* {#s-1fnspp <m-ys83wz} The command never splits detailed node content.
* {#s-1ig26d <m-ewg9r6,m-2xr2e6} For either role, the walk includes every motive and specification statement reachable by root references from the matched motives.
* {#s-27j72w <m-ewg9r6,m-2xr2e6} For the fixer role, the walk includes each interactive check named by a reached implementation region's `@checks` reference.
* {#s-2846ir <m-gd4p2n,m-crpm38} A modern `@tested-by #ut-…` or `@tested-by #it-…` link reaches that same test-unit node and includes no unrelated calls from its file.
* {#s-2ci94r <arch} A file-wide implementation uses the code-file node, whose detail contains the complete file.
* {#s-2mr2du <m-yzk3ge} A context pack visibly distinguishes node detail from pointer detail. 
* {#s-3e5zk8 <m-ewg9r6} A node reached by several paths appears once and retains every distinct incoming relationship.
* {#s-7bh252 <m-ys83wz} A motive's detail is its verbatim text.
* {#s-7clqp3 <m-ewg9r6} Concord follows the conclusion statements of each added motive.
* {#s-9ussv8 <m-ewg9r6,m-akl3xi} From each reached statement, Concord follows its root references to that statement's conclusion statements.
* {#s-bvdft3 <m-ewg9r6} Concord repeats root expansion until no new motives or statements are reached.
* {#s-clt7np <m-ewg9r6,m-2xr2e6} For the fixer role, the walk includes each implementation region or file-wide implementation that implements a reached statement.
* {#s-csxk1a <m-yzk3ge} Pack metadata is labeled as metadata.
* {#s-dmd19e <m-ewg9r6,m-akl3xi} From each matching motive, Concord follows its root references to its conclusion statements.
* {#s-e2p7qo <m-ewg9r6} When a reached statement names another motive as a root, Concord records that motive as related to the reached statement and adds it to the graph.
* {#s-em1ktd <m-akl3xi} Concord tokenizes the supplied description and each recorded motive as lowercase Unicode word tokens, ignoring tokens shorter than three characters and tokens in a built-in English stop-word list.
* {#s-fy8szt <m-akl3xi} Concord includes every matching motive and ranks them by shared distinct token count from highest to lowest, then by motive id; a lexical match is a candidate, not a claim that the motive is relevant.
* {#s-g5k75w <m-ys83wz} A test unit's detail contains only its complete source lines.
* {#s-hedgh3 <arch} A scoped code region's identity uses the source path, directive-group location, and original source line range.
* {#s-hsm1y3 <m-ys83wz} Each detailed node includes its id or path, original source location where available, and every relationship path leading to it.
* {#s-hxpbqi <m-ys83wz} The pack reports the requested budget and a deterministic estimated token count for its rendered output; that estimate does not claim to match every model tokenizer.
* {#s-iokfxu <m-ys83wz,m-akl3xi} The supplied intent description is always included verbatim in pack metadata.
* {#s-iucepc <m-yzk3ge} A pointer-only node is not presented as reviewed or understood; the agent reads the referenced project material before relying on its content.
* {#s-iww57t <m-ys83wz,m-akl3xi} The command considers each matching motive and other node in the order defined above, rendering its complete detail when it fits the remaining budget and otherwise retaining its pointer before considering the next node.
* {#s-ixtkjn <m-ewg9r6,m-akl3xi} Lexical matching selects only the starting motives; after that selection, the walk follows Concord's recorded relationships only and does not add downstream nodes because their text appears similar.
* {#s-l6m7tk <arch} When a relevant parsed test call has no current or legacy test-identity marker, Concord represents it with one legacy test node for the whole test file instead of a call-level node.
* {#s-l7o3mk <m-ewg9r6,m-akl3xi} The supplied intent description is transient input, not a project node.
* {#s-lcw0l7 <m-ewg9r6} Reaching a node more than once does not repeat its content or increase its graph distance; traversal terminates when the reachable set stops changing.
* {#s-mttcur <m-akl3xi} Concord reports each match's shared tokens and the fraction of query content tokens matched.
* {#s-mx8w34 <m-ys83wz,m-akl3xi} Concord orders discovered nodes by shortest distance from the supplied intent. At equal distance, motives precede statements, tests, and code; matched motives at equal distance are ordered by shared-token count from highest to lowest, then remaining ties are ordered by id or path.
* {#s-ntbxd3 <m-gd4p2n,m-crpm38} A legacy `#t-` or path-and-location `#tu-` link resolves to its corresponding test node during migration.
* {#s-ocndnd <m-ys83wz} A statement's detail is its full marked statement text.
* {#s-pn6jz3 <m-ewg9r6,m-akl3xi} The walk records the relationship path by which each node was reached.
* {#s-prordk <m-gd4p2n,m-crpm38} A test node for a parsed call is identified by its explicit `#ut-` or `#it-` marker and carries only that call's source range and effective resolving proof or guard links.
* {#s-q9tdw2 <m-ys83wz} An interactive check's detail is its complete `Do` and `Look for` text.
* {#s-qb1zch <arch} A source file is the parent node for its code regions, and each scoped code region is a separate child with its original source line range.
* {#s-qi3gai <m-ewg9r6} For the architect role, tests and implementation files reached from the matched statement graph appear only as pointers; their contents are not included in detail. Test and implementation nodes are leaves of the walk.
* {#s-rj5i3n <m-ys83wz} A pointer gives the node's type, id or path, source location where available, shortest distance, and direct relationship paths from included nodes, so an agent can retrieve it from the project when needed.
* {#s-rq77hv <m-ys83wz} The context pack is Markdown with sections for metadata, detailed nodes and pointers. Every discovered node is represented once as either detail or a pointer, and is identified by type (`m`, `s`, `t`, `c` or `i`), id or path, and source location where available.
* {#s-s0ly8j <m-ewg9r6,m-2xr2e6} For the fixer role, the walk includes each test unit that proves or guards a reached statement.
* {#s-tksqmb <m-gd4p2n,m-crpm38} A specification statement reaches a test unit directly only through that call's proof or guard relationship; a test reached through an implementation's `@tested-by` relationship follows the code-to-test edge.
* {#s-tnw4o8 <m-ys83wz} A scoped code region's detail contains only its complete source lines, and a file-wide code node's detail contains the complete file.
* {#s-ujpx7b <arch} Concord budgets each scoped code region independently; a region that does not fit remains a pointer and does not prevent later regions from being considered.
* {#s-uu2ku2 <m-akl3xi} A motive matches when it shares at least the smaller of two and the query's distinct content-token count; if the query has no distinct content tokens, no motives match.
* {#s-wczz3r <m-ewg9r6,m-2xr2e6} For the fixer role, the walk includes each test unit named by a modern `@tested-by` reference and the whole test file named by a legacy path-only reference.
* {#s-yhqoz3 <m-ys83wz} For the architect role, test and implementation nodes are pointers only and their contents are not included in detail.

* {#s-z3q5vp <arch} Tree snippets for a sidecar-backed source region use the virtual-line map to show only the corresponding original target lines; sidecar directive lines have no target text.
* {#s-h6k4p9 <m-4c6636} `concord context` displays each specification relationship using its bare stable `s-xxxxxx` id, including when it reads a legacy stamped link during the migration period.