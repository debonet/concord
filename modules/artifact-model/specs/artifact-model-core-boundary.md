# Artifact Model and Core Boundary: Artifact Model

Statement ids: complete

## Purpose

This module exposes parsed artifact syntax and identity semantics to project analysis and commands.

* {#s-wrizbl <arch} A specification marker whose id part is `s-?`, with or without a label, is represented as a placeholder with no active statement id.
* {#s-u8h5rt <arch,m-q5zmcy,m-cujp57} Only a motive marker may carry a `superseded-by` attribute; it may carry at most one such attribute, and it may not name itself.
* {#s-hqr5tm <arch} A specification statement's root list is marker metadata and is excluded from the statement text used for its integrity hash.
* {#s-ymmgey <arch,m-k55xs4} A motive marker that records an architect's ruling or reason rather than the human's words carries `arch` in its root list.
* {#s-ul3zfe <arch} An unclosed Markdown fence extends to the end of its specification text.
* {#s-5g60sn <m-xjun0a} A guidance marker may carry `via=prompt` after its audience list, and the parsed guidance record identifies that delivery mode.
* {#s-176x96 <arch} A newly minted artifact id has the placeholder's type letter and a six-character lowercase-letter-or-digit body that is not already used by any artifact.
* {#s-88fcif <m-4c6636} A specification relationship target is resolved by its stable `s-` id; hashes on other artifact types retain their artifact-specific meaning.
* {#s-bjb16j <arch} A pointer marker carries a non-empty target list, and only a pointer marker may carry that list.
* {#s-q8x4mr <arch} Artifact Model classifies a pointer marker as malformed when it has no target list, carries an empty target, or names a target outside the accepted target forms; it also classifies a target list on a non-pointer marker as malformed.
* {#s-r8fvxf <arch} A malformed specification inclusion does not resolve and does not make its containing marker malformed.
* {#s-28u3dy <arch} Marker ids with the same six-character body are treated as duplicate ids regardless of their type letters.
* {#s-a4ix9a <m-4c6636} During the compatibility period ending 2027-03-11, a specification relationship accepts either a bare statement id or that id followed by its legacy content hash.
