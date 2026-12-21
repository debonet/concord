"use strict";

// @implements s-b76ea8
// @implements s-vm39kd
// @tested-by #ut-semrev
// #im-837c4d92
const fsSemanticReviewStatus = () => "Potential specification conflicts: "
  + "unverified by the automated gate; use concord find-conflicts for human review. "
  + "Test assertion semantics: links and runtime execution do not verify that "
  + "assertions correctly interpret a specification; required manual checks "
  + "are listed separately.";

module.exports = { fsSemanticReviewStatus };
