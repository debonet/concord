"use strict";

const { faWorklistPageRenderers } = require(
  "../../scripts/worklist-page-rendering.js"
);

const aWorklistRenderers = faWorklistPageRenderers({
  asEntityForChar: () => "",
  fvtSpanForText: () => [],
  asWhyForReason: () => "",
  fsPlace: () => "",
  fasHashForTargets: () => [],
  fsOwnToolPath: () => ""
});

// @proves s-i5r6dl
/* {#ut-0bnaeg} */ test( "the worklist serialiser escapes JavaScript line separators", () => {
  const sScript = aWorklistRenderers.fsJsonForScript(
    "before\u2028after\u2029end"
  );
  expect( sScript ).toBe( '"before\\u2028after\\u2029end"' );
});
