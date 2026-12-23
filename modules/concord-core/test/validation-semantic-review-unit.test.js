"use strict";

const { fsSemanticReviewStatus } = require(
  "../scripts/validation-semantic-review.js"
);

// @proves s-b76ea8
// @proves s-vm39kd
/* {#ut-semrev} */ test( "reports that semantic conflict review is unverified", () => {
  expect( fsSemanticReviewStatus()).toBe(
    "Potential specification conflicts: unverified by the automated gate; "
      + "use concord find-conflicts for human review. Test assertion semantics: "
      + "links and runtime execution do not verify that assertions correctly "
      + "interpret a specification; required manual checks are listed separately."
  );
});
