"use strict";

const { faTestSourceParser } = require(
  "../scripts/test-source-parser.js"
);
const { fvnLineStart, fnLineAt } = require(
  "../../artifact-model/scripts/source-text-utilities.js"
);
const { fbLineRunWhole } = faTestSourceParser({
  faLanguageForPath: () => ({
    fsDirectiveLine: ( sLine ) => sLine.startsWith( "///" ) ? "" : sLine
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
    asnComment,
    vsLineMasked: sMasked.split( "\n" ),
    vnLineStart: fvnLineStart( vsLine )
  };
};

// @proves s-bnkk62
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
