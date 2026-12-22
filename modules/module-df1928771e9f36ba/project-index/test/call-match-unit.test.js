"use strict";

const { fvaCallForRe } = require( "../scripts/test-call-parser.js" );
const { ftMaskForSource } = require( "../../../module-4a54c738331d3656/scripts/languages/javascript.js" );
const { fvnLineStart } = require( "../../artifact-model/scripts/source-text-utilities.js" );

const faSource = ( sText ) => ({
  sText,
  sMasked: ftMaskForSource( sText )[ 0 ],
  vnLineStart: fvnLineStart( sText.split( "\n" ))
});
const reCall = /(?<![\w$.])(describe|test|it)(?:\.(?:only|skip|concurrent|failing))*(\.each)?(?=\s*[(`])/g;

// @proves s-62b8ec
// @proves s-8xr9d5
// @proves s-ns2gme
// @proves s-cwbb50
// @proves s-8t1m6p
// @proves s-9c3m7v
// @proves s-b3n5w9
// @proves s-q6d2h7
/* {#ut-eo4q0r} */ test( "test calls preserve source ranges, literal names, and wrapper filtering", () => {
  const sText = [
    'test( "claude-opus, `token`", () => {} );',
    'it( "alpha-" + "beta", () => {} );',
    'test.each([ "a", "b" ])( "row name", () => {} );',
    'describe( "suite", () => { test( "inner", () => {} ); } );',
    "test( nameFromCall, () => {} );",
    'const note = "test( \\\"not a call\\\" )";'
  ].join( "\n" );
  const aSource = faSource( sText );
  const vaCall = fvaCallForRe( aSource, reCall, false );

  expect( vaCall.map(({ sKind, sName, nLine }) => [ sKind, sName, nLine ])).toEqual([
    [ "test", "claude-opus, `token`", 0 ],
    [ "test", "alpha-beta", 1 ],
    [ "test", "row name", 2 ],
    [ "describe", "suite", 3 ],
    [ "test", "inner", 3 ],
    [ "test", "", 4 ]
  ]);
  expect( vaCall[ 2 ].sBody ).toContain( "test.each" );
  vaCall.forEach(( aCall ) => {
    expect( aCall.sBody ).toBe( sText.slice( aCall.nStart, aCall.nEnd ));
  });

  const sWrapper = 'host( nameFromCall, () => {} ); host( "declared", () => {} );';
  expect( fvaCallForRe(
    faSource( sWrapper ), /\b(host)(?=\s*\()/g, true
  ).map(({ sName }) => sName )).toEqual([ "declared" ]);
});
