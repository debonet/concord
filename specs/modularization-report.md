# Modularization report for the tree

Statement ids: complete

## Report generation and module names

* {#s-en28jf <m-dg1el7@e210975} Running `concord modularize` writes a current `.concord/modularization-report.json`.
* {#s-hiuha7 <m-dg1el7@e210975} Running `concord modularize` emits a structured module-naming worklist containing each module id, its member specification ids, and any saved name.
* {#s-4k7klr <m-dg1el7@e210975} After the module-naming worklist, `concord modularize` prints the current open recommendation count.
* {#s-yb28n8 <m-dg1el7@e210975} The `concord modularize` worklist asks the model to assign each unnamed module a concise one-to-four-word name based on its listed specification statements, save it with `concord modularize --name <module-id> <name>`, and then continue with `concord modularize --next`.
* {#s-g0swg3 <m-dg1el7@e210975} `concord modularize --count` preserves numeric-only output of the current open recommendation count.
* {#s-hij4vx <m-n8jbfb@dc1278b} Each module record contains its deterministic module id, member specification ids, implementation group identities, project-relative source paths, and base color token.
* {#s-kzu5e6 <m-msemdh@f4d3b9f} Every implementation-group identity in a module or recommendation record is the persistent `#im-` id stored beside that group's `@implements` directives. Rebuilding a report after a source move or line change updates the group's path and range but preserves its identity.
* {#s-xaljji <m-msemdh@f4d3b9f} Modularization report schema version 2 stores each module implementation-group identity as `implementation_id: "#im-<8 lowercase hexadecimal characters>"`; each proposed result-module record lists its affected identities in `implementation_group_ids`. A report reader rejects version 1 and malformed or missing identity fields.
* {#s-dwxrnh <m-c7c59d@6885d52} Every test-unit identity in a modularization report uses its explicit `#ut-` unit-test or `#it-` integration-test tag.
* {#s-jfjxwk <m-c7c59d@6885d52} Unit-test identities contribute to module-independence evidence; integration-test identities appear only as integration evidence and do not contribute to module-independence evidence.
* {#s-aby0n5 <m-n8jbfb@dc1278b} Each recommendation record contains its stable recommendation id and kind, source module ids, proposed result module memberships, affected specification ids and source paths, and the evidence already available from `concord modularize`.
* {#s-5x8vfx <m-n8jbfb@dc1278b} Split recommendations identify the source module and each resulting module's specification ids, implementation groups, and files; merge recommendations identify all source modules and the resulting union of their memberships.
* {#s-4ysfoc <arch,m-gn0n1u@ea012ad} A file-split recommendation record identifies its `recommendation_kind`, one affected file path, module groups, and the specification or test-unit ids assigned to each group; it may include an unassigned group when the same file also contains artifacts assigned to multiple modules, and it does not represent a change to module membership.
* {#s-ul56pn <arch,m-gn0n1u@ea012ad} A file-split `result_modules` entry identifies the existing module id and name, its original color, the artifact ids in the file assigned to it, and the source file path; an unassigned group uses the `unassigned` label without a module color, and entries preserve existing module identities and colors.
* {#s-zlkapo <arch,m-gn0n1u@ea012ad} The tree shows file-split recommendations as proposed file partitions grouped under existing module names and colors, with any unassigned group labeled separately, and labels them as file organization changes rather than proposed module splits.
* {#s-d5iq0i <m-n8jbfb@dc1278b} `concord modularize --name <module-id> <name>` saves a model-supplied name for a current module in `.concord/module-names.json` without changing graph membership, recommendations, specifications, or gate decisions.
* {#s-s4jv0j <m-n8jbfb@dc1278b} A module name contains one to four non-empty words; invalid names and identifiers that do not name a current module are rejected without changing the saved names.
* {#s-24b6lh <m-p64n2g@7bbdbdc} The report has a schema version, a deterministic fingerprint of the graph it describes, current module records, and open recommendation records; its graph fingerprint excludes saved module names.
* {#s-aoey0z <m-75f660@d6698cc} A module id is `module-` followed by the first 16 lowercase hexadecimal characters of the SHA-256 of the JSON encoding of `["module-anchor", <anchor implementation id>]`, where the anchor is the lexicographically smallest persistent implementation-group id in the module.
* {#s-hwqitc <m-75f660@d6698cc} `.concord/module-names.json` version 4 stores saved names by anchor-derived module id, so changes to specification membership or non-anchor implementation groups do not require renaming while the anchor remains in the module.
* {#s-84nnom <m-75f660@d6698cc} A version 4 module-names file contains an object-valued `names` map keyed by anchor-derived module id and an object-valued `legacy_names` map retaining names from earlier schema versions.
* {#s-aec5x1 <m-75f660@d6698cc} When module inference changes, a current module keeps the name associated with its anchor implementation group; a newly formed module whose anchor has no saved name is added to the naming worklist, and names for anchors outside current modules remain stored without reassignment.
* {#s-4x6zii <m-75f660@d6698cc} When migrating module names from versions 1 through 3, Concord transfers an old name when the previous report identifies the same persistent anchor implementation group in a current module; only if no previous report exists may it use a unique exact legacy composition-key match, and unmatched names remain in `legacy_names`.
* {#s-1p6mbf <m-75f660@d6698cc} Running `concord modularize --name <module-id> <name>` stores the supplied name under that stable module id and refreshes the module report so the tree displays the saved name immediately.
* {#s-m8a5yo <m-n8jbfb@dc1278b} Generating or refreshing the modularization report preserves module names and recommendation decision records.
* {#s-uvoyya <arch} A persisted module-names file is accepted only when it is valid JSON with a supported version and an object-valued names field; an absent file is treated as having no saved names.
* {#s-1rmjts <arch} When the persisted module-names file is invalid or unreadable, `concord modularize` exits with an error instead of silently discarding it.
* {#s-kgnw53 <arch} When the persisted module-names file is invalid or unreadable, `concord tree` identifies in its generated page that module names could not be read.
* {#s-k07am6 <m-n8jbfb@dc1278b} `concord clean` clears parse caches but does not delete the modularization report, saved module names, or modularization decisions.

## Report validity

* {#s-pan26u <m-n8jbfb@dc1278b} The tree accepts the report only when its schema is supported, its data is structurally valid, and its graph fingerprint matches the current inferred module graph.
* {#s-owsy86 <m-n8jbfb@dc1278b} Writing a report is atomic: an interrupted or failed write leaves the last complete report intact.
* {#s-oh9m03 <m-n8jbfb@dc1278b} The report contains only recommendations currently open under modularization dispositions and active intent suppression; a recommendation already acted upon, declined, or currently deferred is not presented as an open suggestion.
* {#s-if5ad2 <m-n8jbfb@dc1278b} Report generation is a derived view of current Concord data and does not modify specifications.
* {#s-s7yq4d <m-n8jbfb@dc1278b} Report generation does not modify source code.
* {#s-lfuv1c <m-n8jbfb@dc1278b} Report generation does not modify tests.
* {#s-i088ic <m-n8jbfb@dc1278b} Report generation does not modify modularization decision records.
