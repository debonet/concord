"use strict";

const { fvaCallForRe } = require( "../scripts/test-call-parser.js" );
const { ftMaskForSource } = require( "../../../module-4a54c738331d3656/scripts/languages/javascript.js" );
const { fvnLineStart } = require( "../../artifact-model/scripts/source-text-utilities.js" );

const faSource = ( sText ) => ({
  sText,
  sMasked: ftMaskForSource( sText )[ 0 ],
  vnLineStart: fvnLineStart( sText.split( "\n" ))
});
const reTestCall = /(?<![\w$.])(test)(?:\.(?:only|skip|concurrent|failing))*(\.each)?(?=\s*[(`])/g;

// @proves s-cwbb50
// @proves s-k4m9p2
/* {#ut-qzizvl} */ test( "test call names decode quoted, template, escaped, and adjacent literals", () => {
  const sText = [
    'test( "double" );',
    "test( 'single' );",
    "test( `template` );",
    'test( "a\\\"b" );',
    'test( "first" + ` second` );',
    "test( nameFromCall );",
    'test( "unterminated'
  ].join( "\n" );
  const vaCall = fvaCallForRe( faSource( sText ), reTestCall, false );
  expect( vaCall.map(( aCall ) => aCall.sName )).toEqual([
    "double", "single", "template", 'a"b', "first second", "", ""
  ]);
  expect( vaCall[ 6 ].sBody ).toBe( 'test( "unterminated' );
});
