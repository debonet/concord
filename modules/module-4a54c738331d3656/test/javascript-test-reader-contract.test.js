"use strict";

const fCreateJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-dnog08
// @proves s-1lzwxr
// @proves s-cn3oqp
// @proves s-24nin4
/* {#it-dkevq4} */ test( "JavaScript reader classifies supported test files and exposes their reader operations", () => {
  const vaCall = [{ sName: "test", nStart: 24 }];
  const aReader = fCreateJavaScript({
    fnLineAt: () => 0,
    fvaCallForRe: ( aSource, reCall, bWrapper ) => (
      bWrapper ? [] : vaCall
    ),
    fsCodeNormal: ( sText ) => sText,
    fvaFollowsForCommentReader: () => []
  });

  expect( aReader.vsTestSuffix ).toEqual([ "js", "mjs", "cjs", "jsx" ]);
  expect( aReader.fbHasTestFiles()).toBe( true );

  const sText = "// @spec specs/widget.md\nconst value = true;\n";
  const aSource = aReader.faSource( sText, "test/widget.test.js" );
  expect( aSource.asnComment.size ).toBeGreaterThan( 0 );
  expect( aSource.sMasked ).toContain( "const value = true;" );
  expect( aReader.faHeader({
    vsLineMasked: [ "", "const value = true;" ],
    sText: "\nconst value = true;",
    vnLineStart: [ 0, 1 ]
  })).toEqual({ nLineCode: 1, nLineDoc: 0 });

  const aTestSource = { ...aSource, reCallWrapper: null };
  expect( aReader.fvaTestUnit( aTestSource )).toEqual( vaCall );
});
