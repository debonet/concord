// @spec specs/artifact-model.md
"use strict";
const assert = require( "assert" );
const { faTestSourceParser } = require(
  "../scripts/test-source-parser.js"
);
const { fvnLineStart, fnLineAt } = require(
  "../../artifact-model/scripts/source-text-utilities.js"
);
const {
  faCallBelowRun, ftCommentAt
} = faTestSourceParser({
  faLanguageForPath: () => ({
    fsDirectiveLine: ( sLine ) => sLine,
    fbDirectiveGapLine: ( sLine ) => /^\s*(?:#\[|\/\/\/)/.test( sLine )
  }),
  fnLineAt,
  reRunLine: /^\s*\$\$\$CONCORD\$\$\$\s*@(?:spec|proves|guards|implements)/
});

const faRustSource = ( vsLine ) => {
  const sText = vsLine.join( "\n" );
  const asnComment = new Set();
  let nOffset = 0;
  vsLine.forEach(( sLine ) => {
    const nComment = sLine.indexOf( "//" );
    if( nComment >= 0 ){ asnComment.add( nOffset + nComment );}
    nOffset += sLine.length + 1;
  });
  const sMasked = vsLine.map(( sLine ) => sLine.replace( /\/\/.*$/, "" ))
    .join( "\n" );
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
/* {#ut-6op1f9} */ test( "finds the unit after contiguous owner lines, Rust attributes, and doc comments", () => {
  const vsLine = [
    "// @spec specs/artifact-model.md",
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
    [ 0, vsLine[ 0 ], " @spec specs/artifact-model.md" ]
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
