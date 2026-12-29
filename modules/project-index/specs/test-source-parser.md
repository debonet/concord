# Test Source Parser

Statement ids: complete

{#s-92n8cv <arch} Parse language-aware test source, ownership directives, link groups, and guards for the relationship model.

## API

* {#s-91a6up <arch} `faTestSourceParser({ftMaskForPath, fvnLineStart, faLanguageForPath, fnLineAt, aFormLink, aFormGuard, aFormImplements, fvaRegionScope, reRunLine, reOwnerText, reOwnerLine, reLinkPart, fsPosix})` returns `faParseTest(aFile)` and its source, test-call, identity-marker, ownership, link-group, and guard helpers.
* {#s-c2m7vx <arch} The returned helpers parse test-source records, ownership directives, proof and test-implementation link groups, and guard forms while retaining their source locations.
* {#s-pyfix1 <m-pyfix6} Before matching any directive line, the shared parser replaces the recognized source-comment opener at its indexed comment offset with the literal `$$$CONCORD$$$` token and matches directive forms against that token; this canonicalization is parser-only and does not change source text.
* {#s-1acspc <arch} This provider parses test-source syntax and ownership but does not resolve referenced artifact ids or compute source-overlap relations between test units and link groups.
* {#s-840lj0 <arch} `fvaTestIdentityMarker(aSource, aFile)` returns parsed test-identity marker records with their marker id, test kind, file, and source location for test-identity analysis.
* {#s-k5n8rw <arch} `faTestSourceParser` returns `faParseTest(aFile)`, which returns `{sPath, sText, sSideProblem, bSide, sPathSidecar, sTextSidecar, sTextTarget, vaOverlayDirective, vnLineMap, vaTestIdentity, vaCall, vaOwner, vaLink, vaGuard, vaImplements}`.
* {#s-qnds10 <arch} `faTestSourceParser` receives directive forms from test-directive-syntax and `fvaRegionScope` from implementation-region-index; it does not import the relationship-index composition module.
* {#s-44d684 <arch,m-qu5x9t,m-154s6w} **Test regions.** Test `@proves` groups use indentation-scoped source regions (`specs/artifact-markers.md`, Code references). Group ownership is independent of test declarations and test-framework names. A test file source line is linked to the union of active groups; a new group at the same or lesser indentation replaces the group at that level and closes deeper groups.

## Dependencies

* `modules/language-readers/scripts/directive-comment-sentinel.js` canonicalizes indexed comment openers to the shared parser token.

