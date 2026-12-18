# Test source relations

Statement ids: complete

## Purpose

Associate parsed test-source groups with the test units whose source they cover.

## API

* {#s-otgk79 <arch} `faTestSourceRelations({aTestUnits, aProofGroups, aTestImplementationGroups})` returns the proof and test-implementation relation records whose source ranges overlap each test unit.
* {#s-kixod1 <arch} This provider does not assign test identities, resolve referenced artifact ids, or decide whether implementation regions have unit-test coverage.
* {#s-7wpvln <arch} The result is `{vaTestProofRelation, vaTestImplementationRelation}`; each array contains one `{aTestUnit, aGroup}` record for every test unit and corresponding proof or test-implementation group whose source ranges overlap.
## Dependencies

* {#p-b49bpi >modules/module-df1928771e9f36ba/specs/concord-core/artifact-model.md#statement-ids,specs/artifact-model.md#statements-that-describe-a-test} `artifact-model.md` defines test proof groups, test-source overlap, and test-implementation relations.
* `specs/artifact-parsing.md` defines the parsed test units and source groups supplied to this provider.
