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

// @proves s-k9c32y
// @proves s-q6d2h7
/* {#ut-vwrshz} */ test( "test calls after bracket and template table arguments retain their names", () => {
  const sBracket = 'test.each([["alpha", 1]])( "case" );';
  expect( fvaCallForRe( faSource( sBracket ), reTestCall, false )).toMatchObject([
    { sName: "case", sKind: "test", sBody: sBracket.slice( 0, -1 ) }
  ]);
  expect( fvaCallForRe(
    faSource( 'test.each([["alpha", 1]' ), reTestCall, false
  )).toEqual([]);

  const sTemplate = "test.each(`table ${value}`)( `row` );";
  expect( fvaCallForRe( faSource( sTemplate ), reTestCall, false )).toMatchObject([
    { sName: "row", sKind: "test", sBody: sTemplate.slice( 0, -1 ) }
  ]);
  expect( fvaCallForRe(
    faSource( "test.each(`unclosed" ), reTestCall, false
  )).toEqual([]);
});
