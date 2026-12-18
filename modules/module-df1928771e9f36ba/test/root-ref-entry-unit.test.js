"use strict";

const { faRoots } = require( "../scripts/specification-roots.js" );

// @proves s-rq89wb
/* {#ut-ek3241} */ test( "flattens root-list references with their owning marker and path", () => {
  const aRootA = {
    sId: "s-root01", sType: "s", sPath: "specs/a.md",
    sList: null, vaInclusion: [], bMalformed: false
  };
  const aRootB = {
    sId: "m-root02", sType: "m", sPath: "intent/b.md",
    sList: null, vaInclusion: [], bMalformed: false
  };
  const aChildA = {
    sId: "s-child1", sType: "s", sPath: "specs/child-a.md",
    sList: "s-root01", vaInclusion: [], bMalformed: false
  };
  const aChildB = {
    sId: "s-child2", sType: "s", sPath: "specs/child-b.md",
    sList: "s-root01", vaInclusion: [], bMalformed: false
  };
  const aChildC = {
    sId: "s-child3", sType: "s", sPath: "specs/child-c.md",
    sList: "m-root02", vaInclusion: [], bMalformed: false
  };
  const vaMarker = [ aRootA, aRootB, aChildA, aChildB, aChildC ];
  const aRoots = faRoots({
    vaMarker,
    avaMarkerForId: new Map( vaMarker.map(( aMarker ) => (
      [ aMarker.sId, [ aMarker ] ]
    ))),
    avaMarkerForBody: new Map()
  }, new Set());

  expect( aRoots.vaRoot.find(( aRoot ) => aRoot.aMarker === aRootA ) )
    .toMatchObject({
      sPath: "specs/a.md",
      vaConclusion: [{ aMarker: aChildA }, { aMarker: aChildB }]
    });
  expect( aRoots.vaRoot.find(( aRoot ) => aRoot.aMarker === aRootB ) )
    .toMatchObject({
      sPath: "intent/b.md", vaConclusion: [{ aMarker: aChildC }]
    });
});
