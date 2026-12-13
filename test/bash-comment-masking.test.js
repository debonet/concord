"use strict";

const assert = require( "assert" );
const { ftMaskBash } = require( "../scripts/languages/bash.js" );

// @proves s-9fk6j3
// @proves s-fptplo
// @proves s-3rt4nj
// @proves s-vdv2uu
// @proves s-mfkc16
// @proves s-yrnp5s
// @proves s-wbx0sc
/* {#ut-260rba} */ test( "Bash masks only comments and keeps reading after a here-string", () => {
  const sText = [
    "printf '%s\\n' '# inside single quotes'",
    'printf "%s\\n" "# inside double quotes"',
    "printf '%s\\n' $'ANSI # quote'",
    "printf '%s\\n' \\#escaped-word",
    "cat <<'EOF'",
    "# here-document body, not a comment",
    "EOF",
    "# actual comment",
    "cat <<< \"$input\"",
    "# visible comment after here-string"
  ].join( "\n" );
  const [ , vnComment ] = ftMaskBash( sText );

  expect( vnComment.map(( nStart ) => sText.slice( 0, nStart ).split( "\n" ).length ))
    .toEqual([ 8, 10 ]);
  assert.deepStrictEqual(
    vnComment.map(( nStart ) => sText.slice( nStart, nStart + 1 )),
    [ "#", "#" ]
  );

  const sCrLf = "cat <<E\\\r\nOF\r\nbody # hidden\r\nEOF\r\n"
    + "cat <<E\"O\"\\F\r\nbody # hidden too\r\nEOF\r\n"
    + "value=$((1 << 2))\r\n"
    + "echo \\\r\n# comment after continuation\r\n"
    + "# final comment\r\n";
  const [ sMaskedCrLf, vnCommentCrLf, aRangesCrLf ] = ftMaskBash( sCrLf );
  expect( sMaskedCrLf ).toHaveLength( sCrLf.length );
  expect( vnCommentCrLf.map(( nStart ) => sCrLf[ nStart ]))
    .toEqual([ "#", "#" ]);
  expect( vnCommentCrLf.map(( nStart ) => sCrLf.slice( 0, nStart ).split( "\n" ).length ))
    .toEqual([ 10, 11 ]);
  expect( aRangesCrLf.vtComment.map(([ nStart, nEnd ]) => (
    sCrLf.slice( nStart, nEnd )
  ))).toEqual([
    "# comment after continuation\r",
    "# final comment\r"
  ]);
  expect( sMaskedCrLf.slice( sCrLf.indexOf( "body # hidden" ),
    sCrLf.indexOf( "body # hidden" ) + "body # hidden".length ) )
    .toBe( " ".repeat( "body # hidden".length ));
  expect( sMaskedCrLf.slice( sCrLf.indexOf( "body # hidden too" ),
    sCrLf.indexOf( "body # hidden too" ) + "body # hidden too".length ) )
    .toBe( " ".repeat( "body # hidden too".length ));
  expect( aRangesCrLf.vtLiteral.every(([ nStart, nEnd ]) => (
    nStart >= 0 && nEnd <= sCrLf.length && nEnd > nStart
  ))).toBe( true );
  expect( aRangesCrLf.vtLiteral.map(([ nStart, nEnd ]) => (
    sCrLf.slice( nStart, nEnd )
  )).some(( sLiteral ) => sLiteral.includes( "body # hidden" ))).toBe( true );
});
