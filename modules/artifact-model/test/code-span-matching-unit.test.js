"use strict";

const assert = require( "assert" );
const { fvtSpanForText } = require( "../scripts/artifact-markdown-structure.js" );

// @proves s-ytmdql
// @proves s-mm67bx
/* {#ut-9hfpdh} */ test( "pairs exact-length backtick runs across lines and ignores unmatched runs", () => {
  const sBlock = "`one\n~~~\ntwo` and ``same ` run`` and `open";
  const nSingleEnd = sBlock.indexOf( "` and" );
  const nDoubleStart = sBlock.indexOf( "``" );
  const nDoubleEnd = sBlock.indexOf( "``", nDoubleStart + 2 );

  assert.deepStrictEqual( fvtSpanForText( sBlock ), [
    [ 0, nSingleEnd, 1 ],
    [ nDoubleStart, nDoubleEnd, 2 ]
  ]);
});
