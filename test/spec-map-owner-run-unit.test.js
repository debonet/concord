// @spec specs/spec-map.md
"use strict";
const assert = require( "assert" );
const {
  faCallBelowRun, ftCommentAt, ftMaskForPath, fvnLineStart
} = require( "../scripts/spec-map-index.js" );

const faRustSource = ( vsLine ) => {
  const sText = vsLine.join( "\n" );
  const [ sMasked, asnComment ] = ftMaskForPath( sText, "test/owner.test.rs" );
  return {
    sPath: "test/owner.test.rs",
    sText,
    vsLine,
    sMasked,
    asnComment,
    vsLineMasked: sMasked.split( "\n" ),
    vnLineStart: fvnLineStart( vsLine )
  };
};

// @proves s-bnkk62
// @proves s-8tx2ob
/* {#ut-6op1f9} */ test( "finds the unit after contiguous owner lines, Rust attributes, and doc comments", () => {
  const vsLine = [
    "// @spec specs/spec-map.md",
    "// @proves s-bnkk62@2b3da81",
    "#[cfg(test)]",
    "/// test documentation",
    "#[test]",
    "fn owner_case() {}"
  ];
  const aSource = faRustSource( vsLine );
  const aCall = { nLine: 5, nStart: aSource.vnLineStart[ 5 ] };

  assert.deepStrictEqual(
    ftCommentAt( aSource, Array.from( aSource.asnComment )[ 0 ] ),
    [ 0, vsLine[ 0 ], " @spec specs/spec-map.md" ]
  );
  assert.strictEqual( faCallBelowRun( aSource, [ aCall ], 0 ), aCall );

  const vsWithBlank = vsLine.slice();
  vsWithBlank.splice( 4, 0, "" );
  const aBlankSource = faRustSource( vsWithBlank );
  const aLaterCall = {
    nLine: 6, nStart: aBlankSource.vnLineStart[ 6 ]
  };
  assert.strictEqual(
    faCallBelowRun( aBlankSource, [ aLaterCall ], 0 ), null
  );
});
