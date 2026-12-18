# Test source parser

Statement ids: complete

## Purpose

{#s-92n8cv <arch} Parse language-aware test source, ownership directives, link groups, and guards for the relationship model.

## API

* {#s-91a6up <arch} `faTestSourceParser({ftMaskForPath, fvnLineStart, faLanguageForPath, fnLineAt, aFormLink, aFormGuard, aFormImplements, fvaRegionScope, reRunLine, reOwnerText, reOwnerLine, reLinkPart, fsPosix})` returns `faParseTest(aFile)` and its source, test-call, identity-marker, ownership, link-group, and guard helpers.
* {#s-c2m7vx <arch} The returned helpers parse test-source records, ownership directives, proof and test-implementation link groups, and guard forms while retaining their source locations.
* {#s-1acspc <arch} This provider parses test-source syntax and ownership but does not resolve referenced artifact ids or compute source-overlap relations between test units and link groups.
* {#s-840lj0 <arch} `fvaTestIdentityMarker(aSource, aFile)` returns parsed test-identity marker records with their marker id, test kind, file, and source location for test-identity analysis.
* {#s-k5n8rw <arch} `faTestSourceParser` returns `faParseTest(aFile)`, which returns `{sPath, sText, sSideProblem, bSide, sPathSidecar, sTextSidecar, sTextTarget, vaOverlayDirective, vnLineMap, vaTestIdentity, vaCall, vaOwner, vaLink, vaGuard, vaImplements}`.
* {#s-qnds10 <arch} `faTestSourceParser` receives directive forms from test-directive-syntax and `fvaRegionScope` from implementation-region-index; it does not import the relationship-index composition module.
* {#s-44d684 <arch,m-qu5x9t,m-154s6w} **Test regions.** Test `@proves` groups use indentation-scoped source regions (`specs/artifact-markers.md`, Code references). Group ownership is independent of test declarations and test-framework names. A test file source line is linked to the union of active groups; a new group at the same or lesser indentation replaces the group at that level and closes deeper groups.

## Dependencies

* {#p-yc7sgj >modules/module-df1928771e9f36ba/specs/artifact-parsing.md} `artifact-parsing.md` defines the normalized source records and parsed artifact records used in parser composition.
* {#p-y3c1aw >modules/module-df1928771e9f36ba/specs/source-text-utilities.md} `source-text-utilities.md` defines the injected source line offset helpers.
* {#p-h4m2rd >specs/language-readers.md} `language-readers.md` defines the injected path-based language selection and comment masking helpers.
* `specs/project-path-utilities.md` defines the injected POSIX path normalizer.
* `specs/test-directive-syntax.md` defines the `@proves`, `@guards`, and `@implements` form records consumed by the parser.
* `specs/implementation-region-index.md` defines the source-region scope helper consumed by the parser.
* {#p-gayyvr >modules/module-4a54c738331d3656/specs/concord-core/artifact-model-shared-contracts.md#test-files-and-owner-lines,specs/artifact-model.md#statements-that-describe-a-test,modules/module-df1928771e9f36ba/specs/concord-core/artifact-markers.md#code-references} The artifact specifications define test ownership, proof and test-implementation links, and guard forms recognized by this parser.
