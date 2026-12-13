"use strict";

const { fvaCodeReferenceResolved } = require( "../scripts/spec-map-index.js" );

// @spec specs/spec-map-line-types.md
// @proves s-3qxx5r
/* {#ut-g0hkkx} */ test( "an unresolved code directive has no source-region link", () => {
  const aModel = {
    vaCode: [{
      sPath: "src/example.js",
      sText: "// @implements s-missng@0000000\nconst value = 1;\n"
    }],
    vaTestParsed: [],
    avaMarkerForId: new Map(),
    avaMarkerForBody: new Map()
  };

  expect( fvaCodeReferenceResolved( aModel )).toEqual([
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
