# Test proof resolution

Statement ids: complete

## Purpose

Resolve parsed test relationships and associate proof and test-implementation groups with the test calls whose source they cover.

## API

* {#s-w6n3k9 <arch} `faCreateTestProofResolution({faParseTest, fTestSourceRelations, faLinkResolved})` returns `{faTestLinked, fvaTestResolved}` and binds the configured test parser, source-relations provider, and test-reference resolver; the returned methods retain the signatures and result records defined below.
* {#s-v0q6n1 <arch} `faTestLinked(aTest, aIndex, fTestSourceRelations)` resolves the test's proof links and guards, obtains source-overlap edges by calling `fTestSourceRelations({aTestUnits, aProofGroups, aTestImplementationGroups})`, and returns the test record with resolved links, annotated calls, and test-implementation groups associated with overlapping calls.
* {#s-k8t2pc <arch} The source-overlap result consumed by `faTestLinked` is `{vaTestProofRelation, vaTestImplementationRelation}`; each array contains `{aTestUnit, aGroup}` for one overlapping unit and proof or test-implementation group.
* {#s-g2t7n4 <arch} Each call returned by `faTestLinked` carries its effective `vaStmt` and `vaStmtLinked` statement sets, enclosing names, source line range, legacy and explicit test identity data, test kind, and `sUnitId` when an explicit identity resolves.
* {#s-r6j3cp <arch} `fvaTestResolved(vaTest, aIndex, aParseCache)` returns enriched test-file records; files that are not already parsed are parsed through `aParseCache.fxParse('test', aFile, faParseTest)` before link, proof, identity, guard-backing, and ownership analysis is applied.
* {#s-v7r4p2 <arch,m-154s6w} A test region proves each statement in its effective `@proves` set.
* {#s-j5c9x3 <arch,m-154s6w} Repeating a statement id in another group is valid and creates another region link.
* {#s-xsusri <arch,m-154s6w} A discovered test call proves the union of resolving `@proves` groups whose owned source ranges overlap its body. Test-framework nesting does not extend a group's range or add inherited links.
* {#s-7b920d <arch} `faUnlinkedForCalls(vaCallTest)` returns `{cTestRead, cUnlinked, vaUnlinkedFile:[{sPath,c}]}`.
* {#s-tvuwev <arch,m-154s6w} **Unlinked tests.** Beside the other lists the command reports (21) each discovered test call whose source range intersects no resolving `@proves` region. It reports one count per test file and an overall count. Link regions are determined only from directive groups and indentation; test declarations are used only to identify a test call intersecting the region.
  {#s-ggaonb <arch} With no argument it reports (21) over the whole tree; with a spec path, over that spec's test files; (21) never changes the exit code. 
* {#s-zvzlp8 <arch} A test call in overlapping proof regions receives the union of their effective statements and is unlinked only if that union is empty.
* {#s-kp5s9z <arch,m-qu5x9t,m-154s6w} **Test regions.** Test `@proves` groups use indentation-scoped source regions (`specs/artifact-markers.md`, Code references). Group ownership is independent of test declarations and test-framework names. A test file source line is linked to the union of active groups; a new group at the same or lesser indentation replaces the group at that level and closes deeper groups.

## Dependencies

* `specs/test-source-parser.md` supplies parsed test files, test calls, identity markers, ownership directives, proof groups, guards, and test-implementation groups.
* `specs/test-source-relations.md` supplies source-overlap edges between groups and test calls.
* `specs/test-reference-resolution.md` resolves references written in test directives.
* `specs/test-identity-analysis.md` supplies stable test-unit identity and kind records associated with parsed test calls.
* `specs/test-owner-analysis.md` defines derived test-file ownership.
* `specs/test-identity-analysis.md` defines test identity association and classification.
* `specs/specification-roots.md` defines indexed target identities and proof satisfaction.
* `specs/artifact-markers.md` defines proof, guard, test-implementation, and test identity forms.
* `specs/parse-cache.md` defines cached parsing of test files.
