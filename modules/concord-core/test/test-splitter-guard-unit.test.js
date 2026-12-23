"use strict";

const { TestSplitter } = require( "../../../test/migration-test-api.js" );

// @proves s-4y7ukm
/* {#ut-y48ye4} */ test( "leaves a guard alone unless its statement is being split", () => {
  const splitter = Object.create( TestSplitter.prototype );
  splitter.asplitForId = new Map([[ "s-split1", {} ]]);
  splitter.sPath = "test/example.test.js";
  splitter.vsByHand = [];

  splitter.fGuard({ sId: "s-ordinary", nLine: 3, sPart: null });
  expect( splitter.vsByHand ).toEqual( [] );

  splitter.fGuard({ sId: "s-split1", nLine: 7, sPart: null });
  splitter.fGuard({ sId: "s-old01", nLine: 11, sPart: "web" });

  expect( splitter.vsByHand ).toEqual([
    "test/example.test.js:7  s-split1  by hand\n",
    "test/example.test.js:11  s-old01  by hand\n"
  ]);
});
