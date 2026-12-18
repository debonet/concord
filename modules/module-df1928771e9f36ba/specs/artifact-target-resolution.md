# Artifact target resolution

Statement ids: complete

## Purpose

Resolve specification pointer and inclusion targets, and supply target-hashing behavior to the indexed model.

## API

* {#s-3ok5yk <arch} `fvaTargetForModel(aModel, aEnv)` resolves specification pointers and `derived-from` targets against the indexed model and project environment, including declared project-collection paths.
* {#s-udgvnc <arch} `faLineForId(aIndex, sId)` returns `{aLine, cPlace, sIdRetyped, aNamed}` for the id or body lookup in the indexed marker set.
* {#s-a2a778 <arch} `fsReasonForFound({aLine, cPlace, sIdRetyped}, sNone, sTwice)` returns `sTwice` when `cPlace > 1`; otherwise it returns `retyped: now <id>, a line of type <label>` when `sIdRetyped` is non-null, `sNone` when `aLine` is null, or `null` when the target is uniquely resolved without retyping.
* {#s-h8q2vk <arch,m-ulzcp5,m-tpuy30} A spec's `p` pointer resolves to a spec file, a heading in a spec, a marked line in the same project, or a declared project-collection target; a pointer to a test or implementation file is reported as an invalid target (`specs/artifact-markers.md`, Pointers).
* {#s-dhs2hx <arch,m-tpuy30} A line-id target resolves when its id is
  held by exactly one marker in a spec.
* {#s-0f78mr <arch} A spec-path target resolves when its path names a
  `.md` file under any of the project's declared spec directories.
* {#s-u2gns6 <arch} A target with a heading slug resolves when the named
  spec holds a heading of any level whose slug matches the target slug.

## Dependencies

* {#p-t8svmi >modules/module-df1928771e9f36ba/specs/concord-core/artifact-markers.md#pointers,modules/module-df1928771e9f36ba/specs/concord-core/artifact-markers.md#code-references,modules/module-df1928771e9f36ba/specs/concord-core/artifact-markers.md#test-identity-markers} `artifact-markers.md` defines reference syntax, target types, and resolution conditions.
* {#p-qpufj0 >modules/module-df1928771e9f36ba/specs/concord-core/artifact-model.md#statement-ids,modules/module-df1928771e9f36ba/specs/concord-core/artifact-model.md#statement-roots} `artifact-model.md` defines the indexed statement and root identities referenced by artifacts.
* {#p-4otqzn >modules/module-df1928771e9f36ba/specs/artifact-target-syntax.md} `artifact-target-syntax.md` defines reusable syntax classification before target resolution.
* `specs/project-path-utilities.md` defines normalized project-relative target paths.
