"use strict";

const { fbCallsShareRegion, TestSplitter } = require(
  "../../../test/migration-test-api.js"
);

// @proves s-rn2itq
/* {#ut-3f6t8a} */ test( "test calls must overlap both implementation and proof regions", () => {
  const aImpl = { nRegionStart: 2, nRegionEnd: 30 };
  const aProof = { nRegionStart: 12, nRegionEnd: 18 };
  const aSharedCall = { sKind: "test", nStart: 13, nEnd: 16 };
  const aOnlyImplCall = { sKind: "test", nStart: 3, nEnd: 10 };

  expect( fbCallsShareRegion([ aSharedCall ], aImpl, aProof )).toBe( true );
  expect( fbCallsShareRegion([ aOnlyImplCall ], aImpl, aProof )).toBe( false );
  expect( fbCallsShareRegion([
    { ...aSharedCall, sKind: "describe" }
  ], aImpl, aProof )).toBe( false );
  expect( fbCallsShareRegion([
    { ...aSharedCall, nStart: 18, nEnd: 20 }
  ], aImpl, aProof )).toBe( false );
});

// @proves s-rn2itq
// @proves s-9bzl8i
// @proves s-4y7ukm
/* {#ut-jnk3zp} */ test( "test implementation links split by covered label or remain by hand", () => {
  const splitter = Object.create( TestSplitter.prototype );
  splitter.aTest = {
    vaLink: [
      { sId: "s-old01", sPart: "web", sHash: "1111111",
        nRegionStart: 5, nRegionEnd: 60 },
      { sId: "s-old01", sPart: "terminal", sHash: "1111111",
        nRegionStart: 5, nRegionEnd: 60 }
    ],
    vaCall: [{ sKind: "test", nStart: 20, nEnd: 40 }]
  };
  splitter.maPartLink = new Map( splitter.aTest.vaLink.map(( aLink ) => [
    aLink, { sId: aLink.sId, sPart: aLink.sPart }
  ]));
  splitter.asplitForId = new Map([[
    "s-old01", {
      aMarker: { sHash: "abcdef0" },
      vtLabel: [[ "web", "s-web01" ], [ "terminal", "s-term01" ]]
    }
  ]]);
  splitter.sPath = "test/feature.test.js";
  splitter.vvsLine = [[ "// @implements s-old01@1111111" ]];
  splitter.vsOut = [];
  splitter.vsByHand = [];
  splitter.bChanged = false;

  splitter.fImplements({
    sId: "s-old01", sHash: "1111111", nLine: 1,
    nRegionStart: 1, nRegionEnd: 70, bWell: true
  });

  expect( splitter.vvsLine ).toEqual([[
    "// @implements s-web01",
    "// @implements s-term01"
  ]]);
  expect( splitter.vsOut ).toEqual([
    "test/feature.test.js:1  s-old01 -> s-web01\n",
    "test/feature.test.js:1  s-old01 -> s-term01\n"
  ]);
  expect( splitter.vsByHand ).toEqual( [] );
  expect( splitter.bChanged ).toBe( true );

  splitter.vvsLine = [[ "// @implements s-old01@1111111" ]];
  splitter.aTest.vaLink = [];
  splitter.maPartLink = new Map();
  splitter.vsOut = [];
  splitter.vsByHand = [];
  splitter.bChanged = false;
  splitter.fImplements({
    sId: "s-old01", sHash: "1111111", nLine: 1,
    nRegionStart: 1, nRegionEnd: 70, bWell: true
  });

  expect( splitter.vvsLine ).toEqual([[ "// @implements s-old01@1111111" ]]);
  expect( splitter.vsOut ).toEqual( [] );
  expect( splitter.vsByHand ).toEqual([
    "test/feature.test.js:1  s-old01  by hand\n"
  ]);
  expect( splitter.bChanged ).toBe( false );

  splitter.aTest.vaLink = [{
    sId: "s-old01", sPart: "web", sHash: "1111111",
    nRegionStart: 5, nRegionEnd: 60
  }];
  splitter.maPartLink = new Map([[ splitter.aTest.vaLink[ 0 ], {
    sId: "s-old01", sPart: "web"
  } ]]);
  splitter.vsByHand = [];
  splitter.fImplements({
    sId: "s-old01", sHash: "1111111", nLine: 1,
    nRegionStart: 1, nRegionEnd: 70, bWell: false
  });
  expect( splitter.vsByHand ).toEqual([
    "test/feature.test.js:1  s-old01  by hand\n"
  ]);
});
