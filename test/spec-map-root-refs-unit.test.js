"use strict";

const { faRootRefs } = require( "../scripts/spec-map-index.js" );

// @proves s-cid631
// @proves s-gymqyq
// @proves s-lkfk0g
// @proves s-ixasv4
/* {#ut-xecqcn} */ test( "resolves motive roots, statement conclusions and inclusions while rejecting malformed lists", () => {
  const fMarker = ( sId, sType, sList = null, vaInclusion = [] ) => ({
    sId,
    sType,
    sPath: "specs/example.md",
    sList,
    sLabel: null,
    bPlaceholder: false,
    bMalformed: false,
    vaInclusion
  });
  const aMotive = fMarker( "m-goal01", "m" );
  const aRoot = fMarker( "s-root01", "s" );
  const aConclusion = fMarker( "s-child1", "s", "m-goal01" );
  const aIncluded = fMarker( "s-child2", "s", null, [{
    sWritten: "{s-root01}",
    aRef: {
      sRef: "s-root01",
      sId: "s-root01",
      sStamp: null,
      sLabel: null,
      sType: "s"
    }
  }] );
  const aMalformed = fMarker( "s-bad001", "s", "arch,arch" );
  const vaMarker = [ aMotive, aRoot, aConclusion, aIncluded, aMalformed ];
  const aRootRefs = faRootRefs({
    vaMarker,
    avaMarkerForId: new Map( vaMarker.map(( aMarker ) => (
      [ aMarker.sId, [ aMarker ] ]
    ))),
    avaMarkerForBody: new Map()
  });

  const aConclusionList = aRootRefs.vaList.find(( aList ) => (
    aList.aMarker === aConclusion
  ));
  const aMalformedList = aRootRefs.vaList.find(( aList ) => (
    aList.aMarker === aMalformed
  ));
  expect( aConclusionList.vaRef[ 0 ].aTarget ).toBe( aMotive );
  expect( aRootRefs.vaInclusion ).toMatchObject([{
    aMarker: aIncluded,
    aTarget: aRoot,
    sReason: null
  }]);
  expect( aMalformedList ).toMatchObject({
    sReason: "arch written twice",
    vaRef: []
  });
});
