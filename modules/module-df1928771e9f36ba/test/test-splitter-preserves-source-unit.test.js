"use strict";

const { TestSplitter } = require( "../../../test/migration-test-api.js" );

// @proves s-3rhim7
/* {#ut-3phtwk} */ test( "faSplit preserves all untouched test-file characters", () => {
  const sText = [
    "// link  keep",
    "test( 'keep spacing', () => {} );",
    "// implementation  keep",
    "// guard\tkeep",
    ""
  ].join( "\n" );
  const aSplitter = Object.create( TestSplitter.prototype );
  const vsCallOrder = [];
  aSplitter.aTest = {
    vaImplements: [{ nLine: 3 }],
    vaLink: [{ nLine: 1 }],
    vaGuard: [{ nLine: 4 }]
  };
  aSplitter.vvsLine = sText.split( "\n" ).map(( sLine ) => [ sLine ]);
  aSplitter.vsOut = [];
  aSplitter.vsByHand = [];
  aSplitter.bChanged = false;
  aSplitter.fLink = ( aRef ) => {
    vsCallOrder.push([ "link", aRef.nLine ]);
    aSplitter.vvsLine[ aRef.nLine - 1 ] = [ "// link  changed" ];
    aSplitter.bChanged = true;
  };
  aSplitter.fImplements = ( aRef ) => {
    vsCallOrder.push([ "implements", aRef.nLine ]);
  };
  aSplitter.fGuard = ( aRef ) => {
    vsCallOrder.push([ "guard", aRef.nLine ]);
  };

  const aResult = aSplitter.faSplit();

  expect( aResult.sText ).toBe( sText.replace( "// link  keep", "// link  changed" ));
  expect( aResult.sText.split( "\n" ).slice( 1 )).toEqual(
    sText.split( "\n" ).slice( 1 )
  );
  expect( vsCallOrder ).toEqual([
    [ "link", 1 ], [ "implements", 3 ], [ "guard", 4 ]
  ]);
  expect( aResult.vsOut ).toEqual( [] );
  expect( aResult.vsByHand ).toEqual( [] );
});
