"use strict";

const fCreateTypeScript = require( "../scripts/languages/typescript.js" );

// @proves s-qkq11z
/* {#it-yt0pcf} */ test( "TypeScript test-unit reader delegates to JavaScript test-call discovery", () => {
  const vaCall = [
    { sName: "test", nStart: 12 },
    { sName: "it", nStart: 3 }
  ];
  const vaInvocation = [];
  const fvaCallForRe = ( aSource, reCall, bWrapper ) => {
    vaInvocation.push({ aSource, reCall, bWrapper });
    return bWrapper ? [] : vaCall;
  };
  const aReader = fCreateTypeScript({ fvaCallForRe });
  const aSource = { sText: "it(\"a\"); test(\"b\");", reCallWrapper: null };

  expect( aReader.fvaTestUnit( aSource )).toEqual([
    { sName: "it", nStart: 3 },
    { sName: "test", nStart: 12 }
  ]);
  expect( vaInvocation ).toHaveLength( 1 );
  expect( vaInvocation[ 0 ].aSource ).toBe( aSource );
  expect( vaInvocation[ 0 ].reCall ).toBeInstanceOf( RegExp );
  expect( vaInvocation[ 0 ].bWrapper ).toBe( false );
});

// @proves s-qkq11z
/* {#it-xmfj22} */ test( "TypeScript test-unit reader delegates its source to JavaScript", () => {
  const vaCall = [ { sName: "test", nStart: 0 } ];
  const aReader = fCreateTypeScript({
    fvaCallForRe: () => vaCall
  });

  expect( aReader.fvaTestUnit({
    sText: "test(\"works\");", reCallWrapper: null
  })).toEqual( vaCall );
});
