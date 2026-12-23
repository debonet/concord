"use strict";

const { fzCompareMarkerPlace } = require( "../../../test/query-test-api.js" );

// @proves s-kyro7r
/* {#ut-7qbs3y} */ test( "hash table marker ordering uses path before line", () => {
  const aLaterPath = { sPath: "specs/b.md", nLine: 1, nOffset: 0 };
  const aLaterLine = { sPath: "specs/a.md", nLine: 4, nOffset: 0 };
  const aEarlierLine = { sPath: "specs/a.md", nLine: 2, nOffset: 9 };

  expect( [ aLaterPath, aLaterLine, aEarlierLine ]
    .sort( fzCompareMarkerPlace )
  ).toEqual([ aEarlierLine, aLaterLine, aLaterPath ]);
});
