# Artifact reference syntax

Statement ids: complete

## Purpose

Recognize Concord marker, inclusion, target, and directive-reference token forms in source text.

## API

* {#s-1f7d93 <arch} The module exports the named helper object `aReferenceSyntax` with `reMarkerOpen`, `reMarkerToken`, `rePartLabel`, `reStableLineId`, `reInclusionOpen`, `reInclusionToken`, `reInclusionId`, `reIdPartWell`, `reRefId`, `reRefLabel`, `sTypeLine`, `sTypeRoot`, `sTypeTargeted`, `asNameForType`, `reTargetId`, `reTargetSlug`, `reTargetCollection`, `reTargetPath`, `fsGroup`, `fvnMarkerForText`, `faTokenAt`, `fsTypeLine`, `fsOnType`, and `fsKindForTarget`.
* {#s-3da8c1 <arch} `faTokenAt(sText, nOffset)` returns `{sToken, sIdPart, sType, sList, sTargets, sParts, sSurface, sFor, sVia, bViaEarly, sSupersededBy, bProbe, bNotImplemented, bClosed, bWell, sBody, sLabel}` for the recognized token.
* {#s-68e3b2 <arch} `aReferenceSyntax.fsKindForTarget` uses the target-form classifier defined by `artifact-target-syntax`; reference syntax does not maintain a second target grammar.
* {#s-wakfil <arch} **Labels of every type.** A label reference names its
  placeholder's type letter, as in `<m-?ruling1`, and resolves only to
  the placeholder in its own spec carrying that letter and that label.

## Dependencies

* `specs/artifact-markers.md` defines the marker and directive forms recognized by this provider.
* `specs/artifact-target-syntax.md` defines reusable target-form classification.
* `specs/artifact-parsing.md` defines how the artifact parser consumes these syntax records.
