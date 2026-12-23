"use strict";

const { fsLineForRefEntry } = require( "../../../test/diagnostic-test-api.js" );

// @spec specs/artifact-model.md
// @proves s-88vyl6
/* {#ut-ju1bvx} */ test( "formats an unstamped root reference with its source and target", () => {
  expect( fsLineForRefEntry({
    aMarker: {
      sPath: "specs/answer.md", nLine: 42, sId: "s-answer", sText: "Answer."
    },
    aRef: { sId: "m-root" }
  })).toBe( "specs/answer.md:42  s-answer  root m-root" );

  expect( fsLineForRefEntry({
    aMarker: {
      sPath: "specs/answer.md", nLine: 43, sId: "s-answer-2", sText: "Answer."
    },
    aRef: { sRef: "m-root" }
  })).toBe( "specs/answer.md:43  s-answer-2  root m-root" );
});
