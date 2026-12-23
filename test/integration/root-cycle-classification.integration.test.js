"use strict";

const {
  faRootRefsCycleMarked, faInclusionResolved
} = require( "../../modules/project-index/scripts/specification-roots.js" );

// @proves s-2r9d5w
// @proves s-6p3k8a
/* {#it-n08ew2} */ test( "marks cyclic root references and classifies bad inclusions", () => {
  const aFirst = { sId: "s-first1", sType: "s" };
  const aSecond = { sId: "s-secon1", sType: "s" };
  const aTail = { sId: "s-tail01", sType: "s" };
  const aEnd = { sId: "s-end001", sType: "s" };
  const aResult = faRootRefsCycleMarked([
    {
      aMarker: aFirst, sReason: null, sReasonBase: null,
      vaRef: [{ aTarget: aSecond }]
    },
    {
      aMarker: aSecond, sReason: null, sReasonBase: null,
      vaRef: [{ aTarget: aFirst }]
    },
    {
      aMarker: aTail, sReason: null, sReasonBase: null,
      vaRef: [{ aTarget: aEnd }]
    }
  ], [
    { aMarker: aFirst, aTarget: aSecond, sReason: null },
    { aMarker: aTail, aTarget: aEnd, sReason: null }
  ]);

  expect( aResult.vaList.map(( a ) => a.sReason )).toEqual([
    "leads back to itself through its roots",
    "leads back to itself through its roots",
    null
  ]);
  expect( aResult.vaInclusion.map(( a ) => a.sReason )).toEqual([
    "lies on a cycle of root references", null
  ]);
  const aCtx = {
    avaMarkerForId: new Map([
      [ aFirst.sId, [ aFirst ] ], [ aSecond.sId, [ aSecond ] ]
    ]),
    avaMarkerForBody: new Map(),
    avaMarkerForLabel: new Map()
  };
  const faResolve = ( sId, asTargetList ) => faInclusionResolved({
    aRef: sId === null ? null : {
      sId, sStamp: null, sLabel: null, sType: sId[ 0 ]
    }
  }, aFirst, aCtx, asTargetList );

  expect( faResolve( null, new Set()).sReason )
    .toBe( "not in the form {s-xxxxxx}" );
  expect( faResolve( aFirst.sId, new Set()).sReason )
    .toBe( "names its own statement" );
  expect( faResolve( aSecond.sId, new Set([ aSecond ])).sReason )
    .toBe( "names a line its root list also names" );
  expect( faResolve( aSecond.sId, new Set()).sReason ).toBeNull();
});
