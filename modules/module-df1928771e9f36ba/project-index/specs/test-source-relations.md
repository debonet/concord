# Test Source Relations

Statement ids: complete

* {#s-otgk79 <arch} `faTestSourceRelations({aTestUnits, aProofGroups, aTestImplementationGroups})` returns the proof and test-implementation relation records whose source ranges overlap each test unit.
* {#s-kixod1 <arch} This provider does not assign test identities, resolve referenced artifact ids, or decide whether implementation regions have unit-test coverage.
* {#s-7wpvln <arch} The result is `{vaTestProofRelation, vaTestImplementationRelation}`; each array contains one `{aTestUnit, aGroup}` record for every test unit and corresponding proof or test-implementation group whose source ranges overlap.
## Dependencies

