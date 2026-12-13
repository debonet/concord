"use strict";

const assert = require( "assert" );
const { faRecommendation } = require( "../scripts/modularization.js" );

// @proves s-8d2du5
// @proves s-w7v08t
// @proves s-xsny4r
// @proves s-wd7nds
/* {#ut-bni726} */ test( "recommendation identity and scope ignore implementation line ranges", () => {
  const vaGroup = [
    {
      path: "src/alpha.js",
      paths: [ "src/alpha.js" ],
      specification_ids: [ "s-alpha" ],
      test_unit_ids: [ "#ut-alpha" ],
      integration_test_unit_ids: [ "#it-shared" ],
      test_paths: [ "test/alpha.test.js" ],
      motive_root_ids: [ "m-alpha" ],
      implementation_regions: [ "src/alpha.js:10-20" ]
    },
    {
      path: "src/beta.js",
      paths: [ "src/beta.js" ],
      specification_ids: [ "s-beta" ],
      test_unit_ids: [ "#ut-beta" ],
      integration_test_unit_ids: [],
      test_paths: [ "test/beta.test.js" ],
      motive_root_ids: [ "m-beta" ],
      implementation_regions: [ "src/beta.js:30-40" ]
    }
  ];
  const aOriginal = faRecommendation( "code-split", vaGroup, 0.5 );
  const aShifted = faRecommendation( "code-split", vaGroup.map(( aGroup ) => ({
    ...aGroup,
    implementation_regions: aGroup.implementation_regions.map(( sRegion ) => (
      sRegion.replace( /:\d+-\d+$/, ":110-120" )
    ))
  })), 0.5 );

  assert.strictEqual( aShifted.id, aOriginal.id );
  assert.strictEqual( aShifted.evidence_fingerprint, aOriginal.evidence_fingerprint );
  assert.strictEqual(
    faRecommendation( "code-split", vaGroup.slice().reverse(), 0.5 ).id,
    aOriginal.id,
    "input group order does not affect recommendation identity"
  );
  assert.strictEqual(
    faRecommendation( "code-split", vaGroup.slice().reverse(), 0.5 )
      .evidence_fingerprint,
    aOriginal.evidence_fingerprint,
    "sorting module groups makes the evidence fingerprint order-independent"
  );
  assert.deepStrictEqual( aOriginal.scope, {
    kind: "code-split",
    affected_paths: [ "src/alpha.js", "src/beta.js", "test/alpha.test.js", "test/beta.test.js" ]
  });
  assert.deepStrictEqual( aShifted.scope, aOriginal.scope );
  assert.deepStrictEqual( aOriginal.evidence.groups.map(( aGroup ) => aGroup.specification_ids ), [
    [ "s-alpha" ], [ "s-beta" ]
  ]);
  assert.deepStrictEqual( aOriginal.evidence.groups.map(( aGroup ) => aGroup.test_unit_ids ), [
    [ "#ut-alpha" ], [ "#ut-beta" ]
  ]);

  const aChangedSpec = faRecommendation( "code-split", [
    { ...vaGroup[ 0 ], specification_ids: [ "s-other" ] }, vaGroup[ 1 ]
  ], 0.5 );
  const aChangedUnit = faRecommendation( "code-split", [
    { ...vaGroup[ 0 ], test_unit_ids: [ "#ut-other" ] }, vaGroup[ 1 ]
  ], 0.5 );
  assert.notStrictEqual( aChangedSpec.id, aOriginal.id );
  assert.notStrictEqual( aChangedSpec.evidence_fingerprint, aOriginal.evidence_fingerprint );
  assert.notStrictEqual( aChangedUnit.id, aOriginal.id );
  assert.notStrictEqual( aChangedUnit.evidence_fingerprint, aOriginal.evidence_fingerprint );
  const aChangedGrouping = faRecommendation( "code-split", [
    { ...vaGroup[ 0 ], specification_ids: [ "s-alpha", "s-beta" ],
      test_unit_ids: [ "#ut-alpha", "#ut-beta" ] },
    { ...vaGroup[ 1 ], specification_ids: [], test_unit_ids: [] }
  ], 0.5 );
  assert.notStrictEqual( aChangedGrouping.id, aOriginal.id,
    "moving the same semantic ids between module groups changes recommendation identity" );
  assert.notStrictEqual( aChangedGrouping.evidence_fingerprint,
    aOriginal.evidence_fingerprint,
    "moving the same semantic ids between module groups changes the evidence fingerprint" );
  const aChangedPath = faRecommendation( "code-split", vaGroup.map(( aGroup ) => (
    aGroup.path === "src/alpha.js" ? {
      ...aGroup, path: "src/renamed-alpha.js", paths: [ "src/renamed-alpha.js" ],
      implementation_regions: [ "src/renamed-alpha.js:10-20" ]
    } : aGroup
  )), 0.5 );
  assert.notStrictEqual( aChangedPath.id, aOriginal.id,
    "changing an affected source path changes recommendation identity" );
  assert.notStrictEqual( aChangedPath.evidence_fingerprint,
    aOriginal.evidence_fingerprint,
    "changing an affected source path changes the evidence fingerprint" );
  assert.notStrictEqual(
    faRecommendation( "specification-split", vaGroup, 0.5 ).id, aOriginal.id
  );
  assert.notStrictEqual(
    faRecommendation( "code-split", vaGroup, 0.5, {
      additional_paths: [ "specs/modularity.md" ]
    }).id,
    aOriginal.id
  );

  const aIdentity = faRecommendation( "specification-split", vaGroup, NaN, {
    identity: { articulation_specification_ids: [ "s-bridge" ] }
  });
  const aChangedIdentity = faRecommendation( "specification-split", vaGroup, NaN, {
    identity: { articulation_specification_ids: [ "s-other-bridge" ] }
  });
  assert.deepStrictEqual( aIdentity.evidence.extra, {
    articulation_specification_ids: [ "s-bridge" ]
  });
  assert.notStrictEqual( aChangedIdentity.id, aIdentity.id );
  assert.notStrictEqual(
    aChangedIdentity.evidence_fingerprint, aIdentity.evidence_fingerprint
  );
});
