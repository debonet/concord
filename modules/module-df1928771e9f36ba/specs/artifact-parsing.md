# Artifact parsing

Statement ids: complete

## Purpose

Parse configured source text and sidecar views into typed Concord artifact records.

## API

* {#s-63cb8e <m-x6ducn} The artifact-parser module exports `faParser({aMarkdownStructure, aReferenceSyntax})`, which returns `faParseSpec(aSpec)` for parsed specification records.
* {#s-65d3a4 <arch} `faParseSpec(aSpec)` returns `{sPath, sText, vsLine, vsKind, vaBlock, asSlug, bComplete, vaFenceUnclosed, vaMarker, vaUnmarked}`.
* {#s-8f7a24 <m-x6ducn} The specification parser consumes normalized specification source records, including virtual views and source mappings supplied by the configured reader, and returns typed marker, reference, statement, and implementation-region records with their source locations.
* {#s-pbmpz2 <m-x6ducn} Parsing does not read process arguments, select commands, write project files, or render diagnostic output.
* {#s-1e92cb <m-x6ducn} The artifact-parser module exports `faParser`; `faParseSpec` is returned by that factory rather than exported as a separate module function.
* {#s-4h7j2k <arch,m-b4h874} The artifact parser assembles typed records from token records supplied by reference-syntax and block context supplied by Markdown-structure; it attaches statement and body context and detects unmarked statements without duplicating either provider's syntax grammar.
* {#s-12f8a3 <arch} `faParser` receives the named helper objects `aMarkdownStructure` and `aReferenceSyntax`; these objects own Markdown block structure and marker/reference token syntax respectively.
* {#s-5a2d71 <arch} The artifact-parser's public behavior-test boundary is `faParser({aMarkdownStructure, aReferenceSyntax})` and its returned `faParseSpec(aSpec)` operation; behavior tests do not depend on private parsing helpers.

## Dependencies

* `specs/project-source-reading.md` defines the source records and source locations consumed by the parser.
* `specs/artifact-markers.md` defines the marker and reference forms recognized in those records.
* `specs/specification-roots.md` defines parsed reference records used to resolve specification inclusions.
* {#p-462bca >modules/module-df1928771e9f36ba/specs/artifact-markdown-structure.md,modules/module-df1928771e9f36ba/specs/artifact-reference-syntax.md} The named helper objects that supply structure and reference-token syntax.
* {#p-kbind7 >modules/module-df1928771e9f36ba/specs/artifact-target-syntax.md} The reference-syntax provider uses the reusable target-form classifier instead of maintaining a second target syntax grammar.
* The `artifact-markdown-structure` and `artifact-reference-syntax` modules supply the parser's structural and token-recognition operations.
