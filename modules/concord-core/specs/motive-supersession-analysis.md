# Motive supersession analysis

Statement ids: complete

## Purpose

Resolve superseding motive relationships and identify specification obligations made obsolete by them.

## API

{#s-sxksqw <arch,m-q5zmcy,m-cujp57} The checker reports each invalid supersession attribute in
  diagnostic list (37), with its source path, line and reason. A malformed
  attribute, unresolved or ambiguous endpoint, non-motive endpoint, multiple
  replacements on one motive, a self-edge, or a cycle (including an incoming
  chain that reaches the cycle) is invalid; `concord validate` exits non-zero
  while any (37) entry remains. No invalid edge is used by queries, the tree
  or conflict finding.

## Dependencies

* `specs/specification-roots.md` defines motive roots and derivation relationships.
* `specs/artifact-markers.md` defines motive marker syntax.
