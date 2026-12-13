"use strict";

const fJavascript = require( "../scripts/languages/javascript.js" );

// @proves s-uuemtd
/* {#ut-qyo87z} */ test( "JavaScript header reader finds the code boundary and last Jest docblock", () => {
  const aReader = fJavascript({
    fnLineAt: ( vnLineStart, nOffset ) => (
      vnLineStart.findLastIndex(( nStart ) => nStart <= nOffset )
    )
  });
  const sText = [
    "/** @jest-environment node */",
    "/** @jest-environment jsdom */",
    "/* ordinary header note */",
    "const x = 1;"
  ].join( "\n" );
  const vnLineStart = [ 0 ];
  for( let n = 0; n < sText.length; n++ ){
    if( sText[ n ] === "\n" ){ vnLineStart.push( n + 1 );}
  }
  const aSource = {
    sText,
    vsLine: sText.split( "\n" ),
    vsLineMasked: [ "", "", "", "const x = 1;" ],
    vnLineStart
  };

  expect( aReader.faHeader( aSource )).toEqual({
    nLineCode: 3, nLineDoc: 2
  });
});

// @proves s-uuemtd
/* {#ut-z4vrzu} */ test( "JavaScript header reader handles ordinary comments and empty files", () => {
  const aReader = fJavascript({
    fnLineAt: ( vnLineStart, nOffset ) => (
      vnLineStart.findLastIndex(( nStart ) => nStart <= nOffset )
    )
  });

  expect( aReader.faHeader({
    sText: "// ordinary comment\nconst x = 1;",
    vsLine: [ "// ordinary comment", "const x = 1;" ],
    vsLineMasked: [ "", "const x = 1;" ],
    vnLineStart: [ 0, 20 ]
  })).toEqual({ nLineCode: 1, nLineDoc: 0 });
  expect( aReader.faHeader({
    sText: "", vsLine: [], vsLineMasked: [], vnLineStart: []
  })).toEqual({ nLineCode: 0, nLineDoc: 0 });
});
