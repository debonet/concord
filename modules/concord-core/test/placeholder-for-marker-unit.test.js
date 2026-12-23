"use strict";

const { fvaPlaceholderForMarker } = require(
  "../scripts/specification-analysis.js"
);

// @spec specs/artifact-model.md
// @spec modules/concord-core/specs/specification-analysis.md
// @proves s-9f3c6a
/* {#ut-mwiyvs} */ test( "returns valid placeholders and excludes malformed markers", () => {
  const aPlaceholder = { sId: null, bPlaceholder: true, bMalformed: false };
  const aMalformedPlaceholder = {
    sId: null, bPlaceholder: true, bMalformed: true
  };
  const aStatement = { sId: "s-abcdef", bPlaceholder: false, bMalformed: false };
  const aMalformed = {
    sId: "s-ghijkl", bPlaceholder: false, bMalformed: true
  };

  expect( fvaPlaceholderForMarker([
    aPlaceholder, aMalformedPlaceholder, aStatement, aMalformed
  ])).toEqual([ aPlaceholder ]);
  expect( fvaPlaceholderForMarker([])).toEqual([]);
});
