"use strict";

const { fvaResolvedCodeReference } = require(
  "../../../test/implementation-reference-test-api.js"
);

// @proves s-3qxx5r
/* {#it-g0hkkx} */ test( "an unresolved code directive has no source-region link", () => {
  const aModel = {
    vaCode: [{
      sPath: "src/example.js",
      sText: "// @implements s-missng@0000000\nconst value = 1;\n"
    }],
    vaTestParsed: [],
    avaMarkerForId: new Map(),
    avaMarkerForBody: new Map()
  };

  expect( fvaResolvedCodeReference( aModel )).toEqual([
    expect.objectContaining({
      sKind: "implements",
      sPath: "src/example.js",
      nLine: 1,
      nSourceStartLine: 1,
      nSourceEndLine: 3,
      sTarget: "s-missng",
      sId: null,
      sReason: "statement id does not resolve uniquely"
    })
  ]);
});
