"use strict";

const {
  fbLineRunWhole, ftMaskForPath, fvnLineStart
} = require( "../scripts/spec-map-index.js" );

const faRustSource = ( vsLine ) => {
  const sText = vsLine.join( "\n" );
  const [ sMasked, asnComment ] = ftMaskForPath( sText, "test/owner.test.rs" );
  return {
    sPath: "test/owner.test.rs",
    sText,
    vsLine,
    asnComment,
    vsLineMasked: sMasked.split( "\n" ),
    vnLineStart: fvnLineStart( vsLine )
  };
};

// @proves s-8tx2ob
/* {#ut-tp37e6} */ test( "only whole-line comment directives count as owner lines", () => {
  const vsLine = [
    "// @spec specs/owner.md",
    "  // @proves s-aaaaaa@1234567",
    "// @guards i-bbbbbb@1234567",
    "// @implements s-cccccc@1234567",
    "// ordinary comment",
    "/// @spec docs.rs",
    "let text = \"// @spec not-a-comment.md\";",
    "let code = 1; // @spec after-code.md",
    "/* // @spec block-comment.md */",
    ""
  ];
  const aSource = faRustSource( vsLine );

  [ 0, 1, 2, 3 ].forEach(( nLine ) => {
    expect( fbLineRunWhole( aSource, nLine )).toBe( true );
  });
  [ 4, 5, 6, 7, 8, 9 ].forEach(( nLine ) => {
    expect( fbLineRunWhole( aSource, nLine )).toBe( false );
  });
});
