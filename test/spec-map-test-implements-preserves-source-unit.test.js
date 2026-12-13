"use strict";

const { TestSplitter } = require( "./spec-map-migration-api.js" );

// @proves s-9bzl8i
// @proves s-4y7ukm
// @proves s-rn2itq
/* {#it-tw8gzz} */ test( "splits covered labels and leaves uncovered references by hand", () => {
  const splitter = Object.create( TestSplitter.prototype );
  splitter.aTest = {
    vaLink: [{
      sId: "s-old01", sPart: "web", sHash: "1111111",
      nRegionStart: 5, nRegionEnd: 60
    }],
    vaCall: [{ sKind: "test", nStart: 20, nEnd: 40 }]
  };
  splitter.maPartLink = new Map([[ splitter.aTest.vaLink[ 0 ], {
    sId: "s-old01", sPart: "web"
  } ]]);
  splitter.asplitForId = new Map([[
    "s-old01", {
      aMarker: { sHash: "abcdef0" }, vtLabel: [[ "web", "s-new01" ]]
    }
  ]]);
  splitter.sPath = "test/one.test.js";
  splitter.vvsLine = [
    [ "// @implements s-old01@1111111" ],
    [ "test( \"unrelated source\", () => {} );" ],
    [ "// @proves s-old01@1111111 part=web" ],
    [ "test( \"covered source\", () => {} );" ],
    [ "// unrelated comment" ]
  ];
  splitter.vsOut = [];
  splitter.vsByHand = [];
  splitter.bChanged = false;

  splitter.fImplements({
    sId: "s-old01", sHash: "1111111", nLine: 1,
    nRegionStart: 1, nRegionEnd: 60, bWell: true
  });

  expect( splitter.vvsLine.flat().join( "\n" )).toBe([
    "// @implements s-new01",
    "test( \"unrelated source\", () => {} );",
    "// @proves s-old01@1111111 part=web",
    "test( \"covered source\", () => {} );",
    "// unrelated comment"
  ].join( "\n" ));
  expect( splitter.bChanged ).toBe( true );
  expect( splitter.vsOut ).toHaveLength( 1 );
  expect( splitter.vsByHand ).toEqual( [] );

  splitter.aTest.vaLink[ 0 ].nRegionStart = 70;
  splitter.aTest.vaLink[ 0 ].nRegionEnd = 90;
  splitter.vvsLine[ 0 ][ 0 ] = "// @implements s-old01@1111111";
  splitter.vsOut = [];
  splitter.vsByHand = [];
  splitter.bChanged = false;
  splitter.fImplements({
    sId: "s-old01", sHash: "1111111", nLine: 1,
    nRegionStart: 1, nRegionEnd: 60, bWell: true
  });

  expect( splitter.vvsLine[ 0 ][ 0 ] ).toBe(
    "// @implements s-old01@1111111"
  );
  expect( splitter.bChanged ).toBe( false );
  expect( splitter.vsByHand ).toEqual([
    "test/one.test.js:1  s-old01  by hand\n"
  ]);
});
