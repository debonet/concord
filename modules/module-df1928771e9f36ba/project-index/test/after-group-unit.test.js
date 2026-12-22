"use strict";

const {
  fvaCallForRe, faGroupEnd
} = require( "../scripts/test-call-parser.js" );
const { ftMaskForSource } = require( "../../../module-4a54c738331d3656/scripts/languages/javascript.js" );
const { fvnLineStart } = require( "../../artifact-model/scripts/source-text-utilities.js" );

const faSource = ( sText ) => ({
  sText,
  sMasked: ftMaskForSource( sText )[ 0 ],
  vnLineStart: fvnLineStart( sText.split( "\n" ))
});

// @proves s-k9c32y
/* {#ut-kl9z6k} */ test( "unterminated bracket groups run to end of source", () => {
  const sUnterminated = '(["row", 1]';
  expect( faGroupEnd( sUnterminated, 0 )).toEqual({
    nEnd: sUnterminated.length, bClosed: false
  });

  const sClosed = '(["row ]", 1])';
  expect( faGroupEnd( sClosed, 0 )).toEqual({
    nEnd: sClosed.length, bClosed: true
  });
});
const reTestCall = /(?<![\w$.])(test)(?:\.(?:only|skip|concurrent|failing))*(\.each)?(?=\s*[(`])/g;

// @proves s-k9c32y
// @proves s-xctmyf
// @proves s-9c3m7v
// @proves s-k4m9p2
/* {#ut-q7fhva} */ test( "test-call scanning handles nested delimiters, quoted closers, and unterminated tables", () => {
  const sNested = 'test.each([["row ]", { value: 1 }]])( "case" );';
  expect( fvaCallForRe( faSource( sNested ), reTestCall, false )).toMatchObject([
    { sName: "case", sBody: sNested.slice( 0, -1 ) }
  ]);

  const sEscaped = 'test.each([["value \\" ] still quoted", 1]])( "case" );';
  expect( fvaCallForRe( faSource( sEscaped ), reTestCall, false )).toMatchObject([
    { sName: "case", sBody: sEscaped.slice( 0, -1 ) }
  ]);

  expect( fvaCallForRe(
    faSource( 'test.each([["row", 1]' ), reTestCall, false
  )).toEqual([]);

  const sAfterUnterminatedGroup = 'test.each([["row", 1]\n'
    + 'test( "this follows the unclosed group", () => {} );';
  expect( fvaCallForRe(
    faSource( sAfterUnterminatedGroup ), reTestCall, false
  )).toEqual([]);

  const sTemplate = "test.each(`table \\` text`)( `test` );";
  expect( fvaCallForRe( faSource( sTemplate ), reTestCall, false )).toMatchObject([
    { sName: "test", sBody: sTemplate.slice( 0, -1 ) }
  ]);
  expect( fvaCallForRe(
    faSource( "test.each(`unterminated" ), reTestCall, false
  )).toEqual([]);
});
