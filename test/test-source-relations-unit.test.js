"use strict";

const { faTestSourceRelations } = require(
  "../scripts/test-source-relations.js"
);

// @proves s-otgk79
// @proves s-kixod1
// @proves s-7wpvln
/* {#ut-9x3vwd} */ test(
  "returns source-overlap relations without resolving or rewriting records",
  () => {
    const aTestUnit = {
      nStart: 20, nEnd: 30, sUnitId: "ut-example"
    };
    const aProofOverlap = {
      nRegionStart: 18, nRegionEnd: 23, sId: "missing-statement"
    };
    const aImplementationOverlap = {
      nRegionStart: 24, nRegionEnd: 35, sId: "another-missing-statement"
    };
    const aInputs = {
      aTestUnits: [ aTestUnit ],
      aProofGroups: [
        { nRegionStart: 0, nRegionEnd: 20 },
        aProofOverlap,
        { nRegionStart: 21, nRegionEnd: 22 },
        { nRegionStart: 30, nRegionEnd: 40 }
      ],
      aTestImplementationGroups: [ aImplementationOverlap ]
    };

    const aRelations = faTestSourceRelations( aInputs );

    expect( aRelations ).toEqual({
      vaTestProofRelation: [
        { aTestUnit, aGroup: aProofOverlap },
        { aTestUnit, aGroup: aInputs.aProofGroups[ 2 ] }
      ],
      vaTestImplementationRelation: [{
        aTestUnit, aGroup: aImplementationOverlap
      }]
    });
    expect( aProofOverlap.sId ).toBe( "missing-statement" );
    expect( aImplementationOverlap.sId ).toBe( "another-missing-statement" );
  }
);
