"use strict";

const {
  faRootRefs,
  faRefParsed, favaMarkerForLabel, faTargetForRef, faListForMarker,
  faRoots
} = require( "../scripts/specification-roots.js" );

const faMotive = ( sId, sSupersededBy = null ) => ({
  sId,
  sType: "m",
  sSupersededBy,
  sList: null,
  vaInclusion: [],
  bClosed: true,
  sPath: "intent/motives.md",
  nLine: 1
});

const faStatement = ( sId, sList = null, vaInclusion = []) => ({
  sId,
  sType: "s",
  sSupersededBy: null,
  sList,
  vaInclusion,
  bClosed: true,
  bMalformed: false,
  bPlaceholder: false,
  sLabel: null,
  sPath: "specs/child.md",
  nLine: 4
});

const faModel = ( vaMarker ) => ({
  vaMarker,
  avaMarkerForId: new Map( vaMarker.filter(( aMarker ) => aMarker.sId !== null )
    .map(( aMarker ) => [ aMarker.sId, [ aMarker ] ])),
  avaMarkerForBody: new Map()
});

// @proves s-m9rz74
/* {#ut-v8r7k2} */ test( "root references resolve a statement to its motive", () => {
  const aMotive = faMotive( "m-root01" );
  const aStatement = {
    sId: "s-child1", sType: "s", sList: "m-root01", vaInclusion: [],
    sPath: "specs/child.md", nLine: 4, bMalformed: false,
    bPlaceholder: false, sLabel: null
  };
  const aModel = faModel([ aStatement, aMotive ]);
  const aResult = faRootRefs( aModel );

  expect( aResult.vaList ).toHaveLength( 1 );
  expect( aResult.vaList[ 0 ] ).toMatchObject({
    aMarker: aStatement,
    sReason: null,
    vaRef: [{ aTarget: aMotive, sReason: null }]
  });
  expect( aResult.vaInclusion ).toEqual([]);
});

// @proves s-9q4j2v
/* {#ut-hc7q2d} */ test( "root references parse ids, stamps, labels and invalid forms", () => {
  expect( faRefParsed( "s-abcdef@1234567" )).toMatchObject({
    sId: "s-abcdef", sStamp: "1234567", sType: "s", sLabel: null
  });
  expect( faRefParsed( "s-?heading" )).toMatchObject({
    sId: null, sStamp: null, sType: "s", sLabel: "heading"
  });
  expect( faRefParsed( "not a reference" )).toBeNull();
});

// @proves s-5w8r1c
/* {#ut-4k0m2w} */ test( "root reference labels are indexed by file and type", () => {
  const aFirst = {
    ...faStatement( null ), sType: "s", sLabel: "overview",
    bPlaceholder: true
  };
  const aOtherFile = {
    ...aFirst, sPath: "specs/other.md"
  };
  const aIndex = favaMarkerForLabel([ aFirst, aOtherFile ]);

  expect( aIndex.get( "specs/child.md\ns-overview" )).toEqual([ aFirst ]);
  expect( aIndex.get( "specs/other.md\ns-overview" )).toEqual([ aOtherFile ]);
});

// @proves s-3m6k9d
/* {#ut-n8s6ra} */ test( "root reference targets resolve labels and ids with reasons", () => {
  const aTarget = {
    ...faStatement( null ), sLabel: "overview", bPlaceholder: true
  };
  const aSource = faStatement( "s-source" );
  const aCtx = {
    avaMarkerForId: new Map([[ aSource.sId, [ aSource ] ]]),
    avaMarkerForBody: new Map(),
    avaMarkerForLabel: favaMarkerForLabel([ aTarget ])
  };
  const aLabelRef = faRefParsed( "s-?overview" );
  const aIdRef = faRefParsed( "s-source" );

  expect( faTargetForRef( aLabelRef, aSource, aCtx ).aTarget ).toBe( aTarget );
  expect( faTargetForRef( aIdRef, aSource, aCtx ).aTarget ).toBe( aSource );
  expect( faTargetForRef( faRefParsed( "s-missng" ), aSource, aCtx ) )
    .toMatchObject({ aTarget: null, sReason: "names an id marked nowhere" });
});

// @proves s-1c7v4m
/* {#ut-f2vb9c} */ test( "root lists validate forms and retain root entry details", () => {
  const aMotive = faMotive( "m-list01" );
  const aStatement = faStatement( "s-list01", aMotive.sId );
  const aCtx = {
    avaMarkerForId: new Map([
      [ aStatement.sId, [ aStatement ] ], [ aMotive.sId, [ aMotive ] ]
    ]),
    avaMarkerForBody: new Map(),
    avaMarkerForLabel: new Map()
  };
  const aList = faListForMarker( aStatement, {
    ...aCtx
  });

  expect( aList ).toMatchObject({
    aMarker: aStatement, sReason: null,
    vaRef: [{ aTarget: aMotive, sReason: null }]
  });
  expect( faListForMarker({ ...aStatement, sList: "arch,arch" }, aCtx ))
    .toMatchObject({ sReason: "arch written twice" });
  expect( faListForMarker({ ...aStatement, sList: "invalid" }, aCtx ))
    .toMatchObject({ sReason: "not a root list" });
});

// @proves s-2r9d5w
/* {#ut-g5m2vz} */ test( "root reference cycles are marked on lists and inclusions", () => {
  const aListFirst = faStatement( "s-list01", "s-list02" );
  const aListSecond = faStatement( "s-list02", "s-list01" );
  const aInclFirst = faStatement( "s-incl01", null, [{
    sRef: "s-incl02", aRef: faRefParsed( "s-incl02" )
  }]);
  const aInclSecond = faStatement( "s-incl02", null, [{
    sRef: "s-incl01", aRef: faRefParsed( "s-incl01" )
  }]);
  const aModel = faModel([
    aListFirst, aListSecond, aInclFirst, aInclSecond
  ]);
  const aRoots = faRootRefs( aModel );

  expect( aRoots.vaList.map(( aList ) => aList.sReason)).toEqual([
    "leads back to itself through its roots",
    "leads back to itself through its roots"
  ]);
  expect( aRoots.vaInclusion.map(( aIncl ) => aIncl.sReason )).toEqual([
    "lies on a cycle of root references",
    "lies on a cycle of root references"
  ]);
});

// @proves s-rq89wb
/* {#ut-q7d3lp} */ test( "root analysis returns the derived-root relationships", () => {
  const aMotive = faMotive( "m-proof1" );
  const aStatement = faStatement( "s-proof1", aMotive.sId );
  const aModel = {
    ...faModel([ aMotive, aStatement ]), vaCallTest: []
  };
  const aRoots = faRoots( aModel, new Set([ aStatement.sId ]) );
  expect( aRoots.asMarkerRoot ).toEqual( new Set([ aMotive ]));
  expect( aRoots.fbSatisfied( aStatement )).toBe( true );
  expect( aRoots.vaRootBad ).toEqual([]);
});
