"use strict";

const { fvsKindForLines } = require(
  "../scripts/artifact-markdown-structure.js"
);

// @proves s-jg7ill
// @proves s-pwxuov
// @proves s-ytmdql
/* {#ut-46ml4p} */ test( "classifies fences and fence-looking lines inside multiline code spans", () => {
  expect( fvsKindForLines([
    "~~~text",
    "inside",
    "~~~",
    "* after"
  ])).toEqual([ "fence", "fence", "fence", "bullet" ]);

  expect( fvsKindForLines([
    "````js",
    "```",
    "~~~~",
    "`````",
    "plain text"
  ])).toEqual([ "fence", "fence", "fence", "fence", "text" ]);

  expect( fvsKindForLines([
    "* A code span opens before this fence marker: `text",
    "~~~",
    "the span closes here`.",
    "* outside the span"
  ])).toEqual([ "bullet", "text", "text", "bullet" ]);
});
