"use strict";

const { fsSectionProblem } = require( "../../../test/diagnostic-test-api.js" );

// @spec specs/human-checks.md
// @proves s-s8an6z
/* {#ut-jus78v} */ test( "renders open-check problem rows under their report heading", () => {
  const vaProblem = [
    {
      aMarker: { sPath: "specs/a.md", nLine: 6, sId: "i-first" },
      aRecord: { sVerdict: "fail", sDate: "2026-12-09", sNote: "wrong" }
    },
    {
      aMarker: { sPath: "specs/b.md", nLine: 9, sId: "i-second" },
      aRecord: { sVerdict: "unable", sDate: "2026-12-10", sNote: "" }
    }
  ];

  expect( fsSectionProblem( vaProblem )).toBe([
    "interactive checks with an open problem (2):",
    "  specs/a.md:6  i-first  fail  2026-12-09  wrong",
    "  specs/b.md:9  i-second  unable  2026-12-10"
  ].join( "\n" ));
  expect( fsSectionProblem( [] )).toBe(
    "interactive checks with an open problem (0):"
  );
});
