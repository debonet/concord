"use strict";

const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { TestSplitter } = require( "../../../test/migration-test-api.js" );

// @spec specs/artifact-model.md
// @proves s-4y7ukm
// @proves s-6ujq8d
/* {#ut-leg80b} */ test( "rewrites split test links and leaves unresolved links by hand", () => {
  const sOriginal = "The base behavior applies.";
  const sCurrentHash = fsHashForText( sOriginal );
  const sDerivedHash = fsHashForText(
    sOriginal + " applied to the web."
  );
  const aSplit = {
    aMarker: { sHash: sCurrentHash, sTextIncluded: sOriginal },
    vtLabel: [[ "web", "s-child1" ]]
  };
  const splitter = Object.create( TestSplitter.prototype );
  splitter.sPath = "test/example.test.js";
  splitter.asplitForId = new Map([[ "s-parent1", aSplit ]]);
  splitter.vvsLine = [
    [ "// @proves s-parent1@" + sCurrentHash + " part=web" ],
    [ "// @proves s-parent1@deadbee part=web" ],
    [ "// @proves s-parent1@" + sCurrentHash + " part=missing" ],
    [ "// @proves s-absent1@" + sCurrentHash + " part=web" ],
    [ "// @proves s-ordinary@" + sCurrentHash ]
  ];
  splitter.vsOut = [];
  splitter.vsByHand = [];
  splitter.bChanged = false;

  splitter.fLink({
    sId: "s-parent1", sHash: sCurrentHash, sPart: "web", nLine: 1
  });
  splitter.fLink({
    sId: "s-parent1", sHash: "deadbee", sPart: "web", nLine: 2
  });
  splitter.fLink({
    sId: "s-parent1", sHash: sCurrentHash, sPart: "missing", nLine: 3
  });
  splitter.fLink({
    sId: "s-absent1", sHash: sCurrentHash, sPart: "web", nLine: 4
  });
  splitter.fLink({
    sId: "s-ordinary", sHash: sCurrentHash, sPart: null, nLine: 5
  });

  expect( splitter.vvsLine ).toEqual([
    [ "// @proves s-child1" ],
    [ "// @proves s-child1" ],
    [ "// @proves s-parent1@" + sCurrentHash + " part=missing" ],
    [ "// @proves s-absent1@" + sCurrentHash + " part=web" ],
    [ "// @proves s-ordinary@" + sCurrentHash ]
  ]);
  expect( splitter.vsOut ).toEqual([
    "test/example.test.js:1  s-parent1 -> s-child1\n",
    "test/example.test.js:2  s-parent1 -> s-child1\n"
  ]);
  expect( splitter.vsByHand ).toEqual([
    "test/example.test.js:3  s-parent1  by hand\n",
    "test/example.test.js:4  s-absent1  by hand\n"
  ]);
  expect( splitter.bChanged ).toBe( true );
});
