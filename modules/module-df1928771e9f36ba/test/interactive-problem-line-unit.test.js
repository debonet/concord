"use strict";

const { fsLineForProblem } = require( "../../../test/diagnostic-test-api.js" );

// @spec specs/human-checks.md
// @proves s-s8an6z
/* {#ut-ybkre3} */ test( "formats each open-check problem with its verdict, date, and optional note", () => {
  const aBase = {
    aMarker: { sPath: "specs/a.md", nLine: 6, sId: "i-unb001" },
    aRecord: { sVerdict: "unable", sDate: "2026-12-10", sNote: "needs review" }
  };

  expect( fsLineForProblem( aBase )).toBe(
    "specs/a.md:6  i-unb001  unable  2026-12-10  needs review"
  );
  expect( fsLineForProblem({
    ...aBase, aRecord: { ...aBase.aRecord, sNote: "" }
  })).toBe( "specs/a.md:6  i-unb001  unable  2026-12-10" );
});
