"use strict";

const { faModel } = require( "../project-index/scripts/relationship-index.js" );

// @spec modules/module-df1928771e9f36ba/specs/specification-inclusion-expansion.md
// @proves s-m9w2vx
/* {#it-ghwyog} */ test( "included text resolves recursively before normalization", () => {
  const aModel = faModel({ vaSpec: [{
    sPath: "specs/example.md",
    sText: "# Example\n\n"
      + "* {#s-root01} Root {s-mid001} and {s-miss01}\n"
      + "* {#s-mid001} Middle {s-leaf01}\n"
      + "* {#s-leaf01} Leaf   statement\n"
  }], vaTest: [] });
  const aRoot = aModel.vaMarker.find(( aMarker ) => (
    aMarker.sId === "s-root01"
  ));
  expect( aRoot.sTextIncluded ).toBe(
    "Root Middle Leaf statement and {s-miss01}"
  );
});
