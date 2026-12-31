"use strict";

const { fsSemanticReviewStatus } = require(
  "../scripts/validation-semantic-review.js"
);

// @proves s-zv8q5d
// @proves s-vm39kd
/* {#ut-semrev} */ test( "reports only assertion semantics as unverified", () => {
  expect( fsSemanticReviewStatus()).toBe(
    "Test assertion semantics: "
      + "links and runtime execution do not verify that assertions correctly "
      + "interpret a specification; required manual checks are listed separately."
  );
});
