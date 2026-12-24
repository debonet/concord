# Query check target hashes

Statement ids: complete

## Purpose

Collect the current implementation-content hashes for an interactive check's valid code targets.

## API

* {#s-4quwlu <arch} `fasHashForTargets(aMarker, hasher)` returns an object keyed by each unique `sPathCode || sPath` among `hasher.aModel.vaCodeRef` entries with `sKind === "checks"`, `sReason === null`, and `sId === aMarker.sId`; each value is `hasher.fsHashForCheckTarget(path, aMarker.sId)`.

## Dependencies

* `specs/human-check-analysis.md` defines valid check references and content hashing.
* `specs/human-checks.md` defines the target hashes stored with check verdicts.







* {#s-kyro7r <arch} **The hash table.** `--hashes` is a query form taking no id.
  It prints one line per id held by exactly one marker, of every line type,
  `<id> <hash> <spec path>`, the hash as `--hash` prints it, ordered by spec
  path and then by line, and exits 0. {#s-95ao2f <arch} It writes nothing, and
  it prints no line for a placeholder or a duplicate id.



* {#s-9d7b4a <m-4c6636} Query options that explicitly request statement content hashes may continue returning a hash as query data; that output is not a relationship and must not be appended to an `s-` target.

