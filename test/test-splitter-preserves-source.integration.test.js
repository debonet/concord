"use strict";

const { TestSplitter } = require( "./migration-test-api.js" );

// @proves s-3rhim7
/* {#it-yhthc7} */ test( "rewrites only the selected part link in the test source", () => {
  const sText = [
    "// @proves s-old001@abcdef0 part=terminal",
    "test( \"target\", () => { expect( 1 ).toBe( 1 ); });",
    "// keep  two spaces  ",
    ""
  ].join( "\n" );
  const aRef = {
    sId: "s-old001", sPart: "terminal", nLine: 1,
    nRegionStart: 0, nRegionEnd: 1
  };
  const aSplitter = new TestSplitter({
    sPath: "test/selected.test.js",
    sText,
    vaLink: [ aRef ],
    vaImplements: [],
    vaGuard: [],
    vaCall: []
  }, new Map([
    [ "s-old001", {
      aMarker: { sHash: "different-hash" },
      vtLabel: [ [ "terminal", "s-new001" ] ]
    } ]
  ]));

  const aResult = aSplitter.faSplit();

  expect( aResult.sText ).toBe( sText.replace(
    "// @proves s-old001@abcdef0 part=terminal",
    "// @proves s-new001"
  ));
  expect( aResult.vsByHand ).toEqual( [] );
});
