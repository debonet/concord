# Module validation
Statement ids: complete

## Purpose

* {#s-ace983 <m-1eac59} `concord validate-modules` validates the materialized accepted module map independently of semantic module proposal generation.
* {#s-b4559b <m-1eac59} `concord validate-modules` reads the accepted module map and current Concord index; it does not read, score, store, or modify model proposals.
* {#s-4z8c1m <m-9c8e7q} If no accepted module map exists, Concord validates the project as one implicit whole-project module, excludes registered child-project roots from that module, and recommends `concord propose-modules --prompt` for semantic modularization.

## Valid module invariants

* {#s-x6q3va <m-k8v4za} A valid module has no relationship from a module-level tag (`#s-`, `#im-`, or `#ut-`) in one module to a module-level tag in another module, and no module-level tag outside a module refers to a module-level tag inside it.
* {#s-f4w8n2 <m-k8v4za} Integration-test identities remain unassigned to modules and may refer to module-level tags in multiple modules without violating module relationship closure.
* {#s-a7n4kz <m-h4v9kx} Adding, removing, or relinking tags within unchanged module directories does not make the accepted module map stale; validation instead checks the changed relationships against directory-boundary closure.
* {#s-t4n8w2 <m-h4v9kx,m-3x7kqv} A module map is stale when a listed module directory no longer exists, an explicitly assigned module source file is missing, or a current module-level artifact has no unique module owner under the directory and source-file ownership rules.
* {#s-b77f27 <m-21003a} A valid accepted module map gives each module one project-relative root directory; roots may nest only when a child records its direct containing module and follows the private-child root rule, and every other overlapping root is invalid.
* {#s-y6p2c4 <m-h4v9kx,m-3x7kqv} Every current `#s-`, `#im-`, and `#ut-` artifact's source file belongs to exactly one module, either beneath that module's root directory or as an explicitly listed project-relative source file; integration-test files may remain unassigned.
* {#s-0842a8 <m-21003a,m-3x7kqv} Each module owns files beneath its root except files beneath nested child roots; it may list project-relative source files outside its root, but each file belongs to exactly one module and may not be listed beneath another module root.
* {#s-9d8f93 <m-21003a} An accepted nested module records exactly one `parent_module_id` naming its containing module; a top-level module omits `parent_module_id`, and every parent id resolves to exactly one accepted module other than itself.
* {#s-6647e7 <m-21003a} A nested module root is exactly `<parent-directory>/modules/<readable-child-slug>`; nested roots may not be placed elsewhere beneath a module, and top-level module roots remain non-overlapping.
* {#s-eed545 <m-21003a} A file beneath nested module roots is owned only by the deepest containing module root; an ancestor module owns files beneath its root except files beneath any child module root.
* {#s-d94f7c <m-21003a} Parent-module references form an acyclic hierarchy, and a nested directory must name its nearest containing module as its parent; invalid, missing, self, or cyclic parent relationships fail module validation.
* {#s-f658c1 <m-21003a} A module dependency on a private child is valid only from that child's direct parent; another module, including a sibling or ancestor beyond the direct parent, may not depend on that child.
* {#s-fa5b45 <m-21003a} Private-child visibility governs module dependency edges; specification, implementation, and unit-test ownership and their Concord tag relationships remain module-exclusive, and integration tests remain unassigned.
* {#s-r6w2qy <m-h4v9kx} A `.concord` sidecar contributes its parsed tags to the module root containing its target source file and is not assigned a separate module root.
* {#s-q8c4m6 <m-3x7kqv} Module validation checks ownership, link closure, and dependencies on the module-owned source of a generated project file, not on its copied output tags.
* {#s-9c3a7f <m-3x7kqv} An accepted module entry may list `source_files`, a list of exact project-relative files outside its root directory that belong to that module.
* {#s-4d8b1c <m-3x7kqv} Each `source_files` path is normalized, exists, is unique across module entries, and is not beneath any other module's root directory; invalid, duplicate, or overlapping assignments are module-validation findings.
* {#s-7ad418 <m-1eac59} A valid module map has no directed dependency cycle between its modules.
* {#s-755698 <m-1eac59} Integration tests remain unassigned and do not create module ownership or unit-test coverage.
* {#s-55ace7 <m-1eac59} An artifact or file not assigned to a module is reported separately from an identity or file shared by multiple modules.
* {#s-bae177 <m-1eac59} Module dependency edges are recomputed from current statically resolved project-local code dependencies and module ownership rather than trusted from the saved map.
* {#s-bb4aa3 <m-1eac59} A dependency cycle finding includes an ordered module-id path that traces the cycle.

## Command behavior

* {#s-4j5n8q <arch} `concord validate-modules --help` prints command usage to stdout, exits 0, and returns before reading the accepted module map or building project context.
* {#s-5a1772 <m-1eac59} `concord validate-modules` exits 1 when any of the listed module-validity invariants fail.
* {#s-4z8c1n <m-9c8e7q} With no accepted module map, `concord validate-modules` checks the implicit whole-project module and exits 1 only for an actual module invariant failure; otherwise it exits 0 and recommends semantic modularization.
* {#s-v7qc2x <arch} For each dependency reference in module-owned code whose project-local target is dynamic, ambiguous, unresolved, unsupported by the language reader, or outside the project, `concord validate-modules` reports unexamined project-dependency evidence with the source path, line, written specifier when available, and reason; it does not treat that dependency as absent.
* {#s-a9m6k3 <arch} A dependency that the language reader identifies as an external package or runtime built-in is reported separately as external evidence, when dependency evidence is displayed, and is not treated as an unresolved project dependency or an edge between project modules.
* {#s-c3r9vt <m-1eac59} If any unexamined-dependency finding exists, `concord validate-modules` does not report the accepted module map as valid and exits 1, even when the checked dependency graph has no cycle.
* {#s-a3bc17 <m-1eac59} `concord validate-modules` does not modify the module map, project files, or proposal decisions.
* {#s-4z8c1p <m-9c8e7q} `concord validate` validates a valid accepted module map when one exists; when the map is absent it validates the project as one implicit whole-project module and recommends semantic modularization without failing solely because no map exists.
* {#s-d37738 <m-9f4e1c} `concord validate` checks module ownership for all specification, implementation, and unit-test artifacts; each artifact and source file has exactly one module owner, while integration tests remain unassigned.
* {#s-4z8c1q <m-9c8e7q} A pending or submitted model proposal is not evaluated by `concord validate`; absent an accepted map, the gate checks the implicit whole-project module and does not require a proposal to pass.
* {#s-4z8c1r <m-9c8e7q} The implicit whole-project module is validation-only: Concord does not persist it, assign it a durable module identity, or treat it as an accepted semantic module map.

## Reviewed runtime extensions

* {#s-r4v8n2 <arch,m-z2mod1} A model proposal may list `reviewed_external_dependencies`; each entry names an exact current unexamined dependency location and evidence plus a rationale for treating that runtime extension as outside the project module graph.
* {#s-x6p3m9 <arch,m-z2mod1} Module validation accepts a reviewed external dependency only when its source path, line, dependency kind, specifier, and reason match current scanner evidence; it reports the matched review separately and reports a stale or unmatched review as a finding.
* {#s-b7k2w4 <arch,m-z2mod1} A reviewed external dependency is excluded from module graph edges only as an explicitly documented runtime extension boundary; it is not treated as evidence that the dependency is absent, and any statically resolved project-local dependency remains a module edge.

## Map-file and entry validation

* {#s-xpvyrx <m-odgdkr} Module validation treats each accepted module's stored project-relative directory as authoritative and does not require its basename to match the current display name.
* {#s-gexzl9 <m-odgdkr} New module roots use readable lowercase hyphen-separated semantic slugs; an accepted hash-named legacy root is reported with a pointer to `concord migrate module-directories` until its dated migration is applied.
* {#s-qh7ynb <m-odgdkr} A stored module root must be a normalized project-relative directory with no absolute path, parent traversal, empty component, or symlink traversal; unsafe roots fail module validation before ownership checks use them.

* {#s-k7m2v9 <arch} A schema-version-1 accepted module map is reported as a retired per-tag map and directs the project to prepare and apply a directory-root proposal with `concord propose-modules --prompt`.
* {#s-w8q3m1 <arch} If the accepted module-map file is unreadable or contains invalid JSON, module validation reports the map path and read or parse error and does not treat the file as missing or valid.
* {#s-a8q3n6 <arch} The accepted module-map JSON must be an object with schema version 2 and a `modules` array; optional `retired_modules` and `reviewed_external_dependencies` fields must be arrays when present, and each optional `source_files` field must be an array of strings. A violation reports an invalid module-map schema.
* {#s-y6c4p8 <arch} Each module entry must be an object with a unique `module-` id followed by 16 lowercase hexadecimal characters, a one-to-four-word non-empty name, a non-empty purpose, and a project-relative directory beneath the project root; each invalid field yields a module validation finding.
* {#s-p8x4m2 <arch} When present, a module entry's `dependencies` field must be an array of strings; another type or a non-string entry is a module-validation finding.
* {#s-m9r4w2 <arch} A repeated module id is reported once as a duplicate module id and is not accepted as a second owner.
* {#s-p3v7k1 <arch} A reviewed external dependency entry requires a path string, integer source line, reason string, and non-empty rationale; an entry missing any required field is reported as malformed evidence. Its optional kind and specifier participate in the exact match against current scanner evidence.
* {#s-t8q2m5 <arch} Two reviewed external dependency entries with the same normalized path, line, kind, specifier, and reason are reported as a duplicate reviewed dependency; the duplicate does not create a second review.

## Dependencies

* `specs/module-proposals.md` defines model-generated module plans and their review lifecycle.
* `specs/module-proposals.md` defines proposed module maps and their review lifecycle.


{#s-c86db3 <m-9f4e1c} `concord validate` applies module validation to the accepted directory-root module map as part of the complete project gate; `concord validate-modules` remains available as a focused module-only check and does not evaluate pending proposals.


* {#s-t28pi4 <arch,m-vm1gl8} A dependency with a dynamic or computed target is reported as unexamined evidence, never treated as an absent dependency.

* {#s-bnd014 <m-3x7kqv} A generated output's source reference resolves only when it names one existing project file inside a declared module root.
