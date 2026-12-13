"use strict";

const { faFactsForFile } = require( "../scripts/link-propose-source.js" );

// @proves s-50fqg8
/* {#ut-6x2gor} */ test( "JavaScript and TypeScript declaration patterns are defined terms", () => {
  const aJavaScript = faFactsForFile( "src/names.js", [
    "function fFunction( fParameter ){}",
    "class fClass { fMethod(){} fProperty = 1; [ fComputed ](){} }",
    "const fArrow = ( x ) => x;",
    "const { fNamed, alias: fAlias, ...fRest } = source;",
    "const [ fFirst, , ...fTail ] = values;",
    "const { fDefault = fallback } = input;"
  ].join( "\n" ));

  expect( Array.from( aJavaScript.asDefine )).toEqual(expect.arrayContaining([
    "fFunction", "fClass", "fMethod", "fProperty", "fArrow", "fNamed",
    "fAlias", "fRest", "fFirst", "fTail", "fDefault"
  ]));
  for( const sReference of [
    "fParameter", "fComputed", "source", "values", "fallback", "input"
  ]){
    expect( aJavaScript.asDefine.has( sReference )).toBe( false );
  }

  const aTypeScript = faFactsForFile( "src/names.ts", [
    "interface TShape { fMethod(): void; }",
    "type TAlias = string;",
    "enum TColor { Red, Blue }"
  ].join( "\n" ));

  expect( Array.from( aTypeScript.asDefine )).toEqual(expect.arrayContaining([
    "TShape", "TAlias", "TColor"
  ]));
});
