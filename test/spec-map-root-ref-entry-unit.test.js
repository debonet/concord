"use strict";

const { fvaRefEntry } = require( "../scripts/spec-map-index.js" );

// @proves s-lkfk0g
/* {#ut-ek3241} */ test( "flattens root-list references with their owning marker and path", () => {
  const aMarkerA = { sId: "s-root1", sPath: "specs/a.md" };
  const aMarkerB = { sId: "m-root2", sPath: "intent/b.md" };
  const aRefA = { sId: "s-child1", sStamp: "1234567" };
  const aRefB = { sId: "s-child2", sStamp: null };
  const aRefC = { sLabel: "requirement" };

  expect( fvaRefEntry([
    { aMarker: aMarkerA, vaRef: [ aRefA, aRefB ] },
    { aMarker: aMarkerB, vaRef: [ aRefC ] }
  ])).toEqual([
    { sPath: "specs/a.md", aMarker: aMarkerA, aRef: aRefA },
    { sPath: "specs/a.md", aMarker: aMarkerA, aRef: aRefB },
    { sPath: "intent/b.md", aMarker: aMarkerB, aRef: aRefC }
  ]);
  expect( fvaRefEntry([])).toEqual([]);
});
