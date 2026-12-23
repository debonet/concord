"use strict";

const fCreateJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-rh750h
/* {#ut-z9th0h} */ test( "JavaScript reading is exported by its dedicated language module", () => {
  expect( require.resolve( "../scripts/languages/javascript.js" ))
    .toMatch( /[\\/]scripts[\\/]languages[\\/]javascript\.js$/ );
  expect( fCreateJavaScript.sLanguageName ).toBe( "javascript" );
  for( const sOperation of [
    "faProgramForPath", "faReadingForPath", "faDependenciesForPath",
    "faDependenciesForProgram", "fvaNamedFunctionForPath",
    "fvaNamedFunctionForProgram", "ftMaskForSource", "fvsClassForReading",
    "ftRangeJsx", "fsBlankedForRanges", "fvsKindForJsx"
  ]){
    expect( typeof fCreateJavaScript[ sOperation ]).toBe( "function" );
  }
});
