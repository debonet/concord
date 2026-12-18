"use strict";

const { fvaRefEntry } = require( "../scripts/specification-roots.js" );

// @spec modules/module-df1928771e9f36ba/specs/specification-roots.md
// @proves s-w3g8d1
/* {#ut-iwizpe} */ test( "flattens valid root references in list order with each marker's path", () => {
  const aMarkerA = { sPath: "specs/a.md" };
  const aMarkerB = { sPath: "specs/nested/b.md" };
  const aRefA1 = { sId: "m-root1" };
  const aRefA2 = { sId: "s-root2" };
  const aRefB = { sId: "m-root3" };

  expect( fvaRefEntry([
    { aMarker: aMarkerA, vaRef: [ aRefA1, aRefA2 ] },
    { aMarker: aMarkerB, vaRef: [ aRefB ] }
  ])).toEqual([
    { sPath: "specs/a.md", aMarker: aMarkerA, aRef: aRefA1 },
    { sPath: "specs/a.md", aMarker: aMarkerA, aRef: aRefA2 },
    { sPath: "specs/nested/b.md", aMarker: aMarkerB, aRef: aRefB }
  ]);
});
