"use strict";

const { fvaClaimForModel } = require( "../scripts/find-conflicts-claims.js" );

const faMarker = ( sType, sId ) => ({
  sType, sId, sPath: `${sType}/${sId}.md`, nLine: 1, sText: `${sType} claim ${sId}`
});

// @proves s-iib1an
// @proves s-l1ejuq
// @proves s-mdie6i
// @proves s-x8rqkl
// @proves s-jd1hx6
// @proves s-q61vzh
/* {#ut-3m7o39} */ test( "claim modeling filters markers and derives precise artifact anchors", () => {
  const aSpec = faMarker( "s", "s-aaa111" );
  const aUnanchored = faMarker( "s", "s-bbb222" );
  const aMotive = faMarker( "m", "m-ccc333" );
  const aInsideGuidance = faMarker( "g", "g-ddd444" );
  const aOutsideGuidance = faMarker( "g", "g-eee555" );
  const aCodeGuidance = faMarker( "g", "g-fff666" );
  const sTestPath = "test/units.test.js";
  const sTestText = "testOne();\ntestTwo();\n// follows guidance\n";
  const aModel = {
    vaMarker: [
      aSpec, aUnanchored, aMotive, aInsideGuidance, aOutsideGuidance,
      aCodeGuidance, faMarker( "p", "p-ggg777" ),
      faMarker( "d", "d-hhh888" )
    ],
    vaObsoleteSpec: [],
    vaSupersession: [],
    aLines: {
      vaImplements: [
        { sId: aSpec.sId, sPath: "src/service.js", bTest: false },
        { sId: aSpec.sId, sPath: sTestPath, bTest: true }
      ],
      vaFollows: [
        { sId: aInsideGuidance.sId, sPathCode: sTestPath, nLine: 1,
          sReason: null, bStale: false },
        { sId: aOutsideGuidance.sId, sPathCode: sTestPath, nLine: 3,
          sReason: null, bStale: false },
        { sId: aCodeGuidance.sId, sPath: "src/consumer.js", nLine: 1,
          sReason: null, bStale: false }
      ]
    },
    vaTestParsed: [{
      sPath: sTestPath,
      sText: sTestText,
      vaCall: [
        { sKind: "test", nStart: 0, nEnd: 10, nLine: 0,
          vaStmtLinked: [{ sId: aSpec.sId }] },
        { sKind: "test", nStart: 11, nEnd: 21, nLine: 1,
          vaStmtLinked: [{ sId: aSpec.sId }] }
      ]
    }]
  };

  const vaClaim = fvaClaimForModel( aModel, () => ({ vaRoot: [{
    aMarker: aMotive,
    vaConclusion: [{ aMarker: aSpec }]
  }]}) );
  const maClaim = new Map( vaClaim.map(( aClaim ) => [ aClaim.sId, aClaim ]));

  expect( Array.from( maClaim.keys()).sort()).toEqual([
    aCodeGuidance.sId, aInsideGuidance.sId, aMotive.sId,
    aOutsideGuidance.sId, aSpec.sId
  ].sort());
  expect( maClaim.get( aSpec.sId ).asAnchor ).toEqual([
    "code:src/service.js",
    `test:${sTestPath}:1`, `test:${sTestPath}:2`
  ]);
  expect( maClaim.get( aMotive.sId ).asAnchor ).toEqual(
    maClaim.get( aSpec.sId ).asAnchor
  );
  expect( maClaim.get( aInsideGuidance.sId ).asAnchor )
    .toEqual([ `test:${sTestPath}:1` ]);
  expect( maClaim.get( aOutsideGuidance.sId ).asAnchor ).toEqual([
    `test:${sTestPath}:1`, `test:${sTestPath}:2`
  ]);
  expect( maClaim.get( aCodeGuidance.sId ).asAnchor )
    .toEqual([ "code:src/consumer.js" ]);
  expect( maClaim.has( aUnanchored.sId )).toBe( false );
  expect( maClaim.has( "p-ggg777" )).toBe( false );
  expect( maClaim.has( "d-hhh888" )).toBe( false );
});

// @proves s-q61vzh
// @proves s-mdie6i
// @proves s-l1ejuq
// @proves s-iib1an
// @proves s-x8rqkl
// @proves s-jd1hx6
/* {#ut-5o935s} */ test( "claim model derives code, test and guidance anchors for current claims", () => {
  const aSpec = faMarker( "s", "s-current" );
  const aUnanchored = faMarker( "s", "s-unanchored" );
  const aMotive = faMarker( "m", "m-current" );
  const aGuidanceInside = faMarker( "g", "g-inside" );
  const aGuidanceOutside = faMarker( "g", "g-outside" );
  const aGuidanceCode = faMarker( "g", "g-code" );
  const sTestPath = "test/units.test.js";
  const sTestText = "testOne();\ntestTwo();\n// follows guidance\n";
  const aModel = {
    vaMarker: [
      aSpec, aUnanchored, aMotive, aGuidanceInside, aGuidanceOutside,
      aGuidanceCode
    ],
    vaObsoleteSpec: [],
    vaSupersession: [],
    aLines: {
      vaImplements: [
        { sId: aSpec.sId, sPath: "src/service.js", bTest: false },
        { sId: aSpec.sId, sPath: sTestPath, bTest: true }
      ],
      vaFollows: [{
        sId: aGuidanceInside.sId, sReason: null, bStale: false,
        sPathCode: sTestPath, nLine: 1
      }, {
        sId: aGuidanceOutside.sId, sReason: null, bStale: false,
        sPathCode: sTestPath, nLine: 3
      }, {
        sId: aGuidanceCode.sId, sReason: null, bStale: false,
        sPath: "src/consumer.js", nLine: 1
      }]
    },
    vaTestParsed: [{
      sPath: sTestPath,
      sText: sTestText,
      vaCall: [
        { sKind: "test", nStart: 0, nEnd: 10, nLine: 0,
          vaStmtLinked: [{ sId: aSpec.sId }] },
        { sKind: "test", nStart: 11, nEnd: 21, nLine: 1,
          vaStmtLinked: [{ sId: aSpec.sId }] }
      ]
    }]
  };

  const vaClaim = fvaClaimForModel( aModel, () => ({ vaRoot: [{
    aMarker: aMotive,
    vaConclusion: [{ aMarker: aSpec }]
  }]}));
  const maClaim = new Map( vaClaim.map(( aClaim ) => [ aClaim.sId, aClaim ]) );
  const asSpecAnchor = [
    "code:src/service.js", `test:${sTestPath}:1`, `test:${sTestPath}:2`
  ];
  expect( maClaim.get( aSpec.sId ).asAnchor ).toEqual( asSpecAnchor );
  expect( maClaim.get( aMotive.sId ).asAnchor ).toEqual( asSpecAnchor );
  expect( maClaim.get( aGuidanceInside.sId ).asAnchor )
    .toEqual([ `test:${sTestPath}:1` ]);
  expect( maClaim.get( aGuidanceOutside.sId ).asAnchor ).toEqual([
    `test:${sTestPath}:1`, `test:${sTestPath}:2`
  ]);
  expect( maClaim.get( aGuidanceCode.sId ).asAnchor )
    .toEqual([ "code:src/consumer.js" ]);
  expect( maClaim.has( aUnanchored.sId )).toBe( false );
});

// @proves s-4ourqh
/* {#ut-04hbbi} */ test( "claim modeling excludes superseded motives and obsolete specs", () => {
  const aOldMotive = faMarker( "m", "m-old001" );
  const aMiddleMotive = faMarker( "m", "m-middle" );
  const aCurrentMotive = faMarker( "m", "m-current" );
  const aObsoleteSpec = faMarker( "s", "s-old001" );
  const aCurrentSpec = faMarker( "s", "s-new001" );
  const aGuidance = faMarker( "g", "g-active1" );
  const aModel = {
    vaMarker: [
      aOldMotive, aMiddleMotive, aCurrentMotive,
      aObsoleteSpec, aCurrentSpec, aGuidance
    ],
    vaObsoleteSpec: [{ sId: aObsoleteSpec.sId }],
    vaSupersession: [
      { sOld: aOldMotive.sId, sNew: aMiddleMotive.sId },
      { sOld: aMiddleMotive.sId, sNew: aCurrentMotive.sId }
    ],
    aLines: {
      vaImplements: [{
        sId: aCurrentSpec.sId, sPath: "src/current.js", bTest: false
      }],
      vaFollows: [{
        sId: aGuidance.sId, sReason: null, bStale: false,
        sPath: "src/guidance.js"
      }]
    },
    vaTestParsed: []
  };
  const vaRoot = [
    { aMarker: aOldMotive, vaConclusion: [{ aMarker: aObsoleteSpec }] },
    { aMarker: aMiddleMotive, vaConclusion: [{ aMarker: aObsoleteSpec }] },
    { aMarker: aCurrentMotive, vaConclusion: [{ aMarker: aCurrentSpec }] }
  ];
  const vaClaim = fvaClaimForModel( aModel, () => ({ vaRoot }));
  const maClaim = new Map( vaClaim.map(( aClaim ) => [ aClaim.sId, aClaim ]));

  expect( maClaim.has( aOldMotive.sId )).toBe( false );
  expect( maClaim.has( aMiddleMotive.sId )).toBe( false );
  expect( maClaim.has( aObsoleteSpec.sId )).toBe( false );
  expect( maClaim.get( aCurrentMotive.sId ).asAnchor )
    .toEqual([ "code:src/current.js" ]);
  expect( maClaim.get( aCurrentSpec.sId ).asAnchor )
    .toEqual([ "code:src/current.js" ]);
  expect( maClaim.get( aGuidance.sId ).asAnchor )
    .toEqual([ "code:src/guidance.js" ]);
});
