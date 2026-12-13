"use strict";

const { fvaClaimForModel } = require( "../scripts/find-conflicts-claims.js" );

const faMarker = ( sType, sId ) => ({
  sType, sId, sPath: `${sType}/${sId}.md`, nLine: 1, sText: `${sType} claim ${sId}`
});

// @proves s-4ourqh
/* {#it-3xnawt} */ test( "claim model excludes superseded motives and their obsolete conclusions", () => {
  const aOldMotive = faMarker( "m", "m-old" );
  const aMiddleMotive = faMarker( "m", "m-middle" );
  const aCurrentMotive = faMarker( "m", "m-current" );
  const aOldSpec = faMarker( "s", "s-old" );
  const aCurrentSpec = faMarker( "s", "s-current" );
  const aGuidance = faMarker( "g", "g-active" );
  const aModel = {
    vaMarker: [
      aOldMotive, aMiddleMotive, aCurrentMotive,
      aOldSpec, aCurrentSpec, aGuidance
    ],
    vaObsoleteSpec: [{ sId: aOldSpec.sId }],
    vaSupersession: [
      { sOld: aOldMotive.sId, sNew: aMiddleMotive.sId },
      { sOld: aMiddleMotive.sId, sNew: aCurrentMotive.sId }
    ],
    aLines: { vaImplements: [{
      sId: aCurrentSpec.sId, sPath: "src/current.js", bTest: false
    }], vaFollows: [{
      sId: aGuidance.sId, sPath: "src/guidance.js", nLine: 1,
      sReason: null, bStale: false
    }] },
    vaTestParsed: []
  };
  const vaRoot = [
    { aMarker: aOldMotive, vaConclusion: [{ aMarker: aOldSpec }] },
    { aMarker: aMiddleMotive, vaConclusion: [{ aMarker: aOldSpec }] },
    { aMarker: aCurrentMotive, vaConclusion: [{ aMarker: aCurrentSpec }] }
  ];

  const maClaim = new Map( fvaClaimForModel( aModel, () => ({ vaRoot }))
    .map(( aClaim ) => [ aClaim.sId, aClaim ]) );
  expect( maClaim.has( aOldMotive.sId )).toBe( false );
  expect( maClaim.has( aMiddleMotive.sId )).toBe( false );
  expect( maClaim.has( aOldSpec.sId )).toBe( false );
  expect( maClaim.get( aCurrentMotive.sId ).asAnchor )
    .toEqual([ "code:src/current.js" ]);
  expect( maClaim.get( aGuidance.sId ).asAnchor )
    .toEqual([ "code:src/guidance.js" ]);
});

// @proves s-4ourqh
/* {#it-bgfibg} */ test( "claim model keeps only the terminal motive in a supersession chain", () => {
  const aOldMotive = faMarker( "m", "m-old" );
  const aCurrentMotive = faMarker( "m", "m-current" );
  const aSpec = faMarker( "s", "s-current" );
  const aGuidance = faMarker( "g", "g-active" );
  const aModel = {
    vaMarker: [ aOldMotive, aCurrentMotive, aSpec, aGuidance ],
    vaObsoleteSpec: [],
    vaSupersession: [{ sOld: aOldMotive.sId, sNew: aCurrentMotive.sId }],
    aLines: {
      vaImplements: [{
        sId: aSpec.sId, sPath: "src/current.js", bTest: false
      }],
      vaFollows: [{
        sId: aGuidance.sId, sPath: "src/guidance.js", nLine: 1,
        sReason: null, bStale: false
      }]
    },
    vaTestParsed: []
  };
  const vaRoot = [{
    aMarker: aCurrentMotive, vaConclusion: [{ aMarker: aSpec }]
  }];
  const maClaim = new Map( fvaClaimForModel( aModel, () => ({ vaRoot }))
    .map(( aClaim ) => [ aClaim.sId, aClaim ]) );

  expect( maClaim.has( aOldMotive.sId )).toBe( false );
  expect( maClaim.get( aCurrentMotive.sId ).asAnchor )
    .toEqual([ "code:src/current.js" ]);
  expect( maClaim.get( aGuidance.sId ).asAnchor )
    .toEqual([ "code:src/guidance.js" ]);
});
