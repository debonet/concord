"use strict";

const { fvaCallForRe } = require( "../scripts/spec-map-index.js" );
const fsMaskStrings = ( sText ) => sText.replace(
  /"(?:\\.|[^"\\])*"/g,
  ( sLiteral ) => '"' + " ".repeat( sLiteral.length - 2 ) + '"'
);

// @proves s-62b8ec
// @proves s-8xr9d5
// @proves s-ns2gme
// @proves s-cwbb50
/* {#ut-eo4q0r} */ test( "test calls retain literal names as free text and unnamed direct calls have no name", () => {
  const sText = [
    'test( "claude-opus, `token`", () => {} );',
    'it( "alpha-" + "beta", () => {} );',
    'test.each([ "a", "b" ])( "row name", () => {} );',
    'describe( "suite", () => { test( "inner", () => {} ); } );',
    "test( nameFromCall, () => {} );",
    'const note = "test( \\\"not a call\\\" )";'
  ].join( "\n" );
  const sMasked = fsMaskStrings( sText );
  const vnLineStart = [ 0 ];
  for( let n = 0; n < sText.length; n++ ){
    if( sText[ n ] === "\n" ){ vnLineStart.push( n + 1 );}
  }
  const aSource = { sText, sMasked, vnLineStart };
  const reCall = /(?<![\w$.])(describe|test|it)(?:\.(?:only|skip|concurrent|failing))*(\.each)?(?=\s*[(`])/g;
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

  const sWrapper = 'host( nameFromCall, () => {} ); host( "declared", () => {} );';
  const aWrapperSource = {
    sText: sWrapper,
    sMasked: fsMaskStrings( sWrapper ),
    vnLineStart: [ 0 ]
  };
  expect( fvaCallForRe( aWrapperSource, /\b(host)(?=\s*\()/g, true )
    .map(({ sName }) => sName )).toEqual([ "declared" ]);
});
