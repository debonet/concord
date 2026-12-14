# Test reference resolution

Statement ids: complete

## Purpose

Resolve targets named by references in test directives against the indexed project artifacts.

## API

* {#s-9up8ca <arch} `faLinkResolved(aLink, sPath, aIndex)` returns the input link extended with `{sPath, sReason, aStmtNamed, aStmt, bStale, bIdAbsent}`; it resolves the target against the indexed artifact identities, reports legacy-stamp staleness under the active specification-link policy, and supplies a unique named and resolved statement only for a valid reference.

## Observable Behaviour

* {#s-b8m4q1 <arch,m-154s6w} A reference resolves when it is well formed and names an id marked at exactly one place.
* {#s-9d2h6w <arch} A guard reference is a test link for the reference-retyping rules in this section.

## Dependencies

* `specs/artifact-target-resolution.md` defines indexed target resolution.
* `specs/specification-links.md` defines the active specification-link stamp policy.
