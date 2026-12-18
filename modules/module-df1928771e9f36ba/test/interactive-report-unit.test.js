"use strict";

const { fsInteractive } = require( "../../../test/diagnostic-test-api.js" );

// @spec specs/human-checks.md
// @proves s-s8an6z
// @proves s-xsbw7s
// @proves s-rypq7c
/* {#ut-j9l043} */ test( "formats the interactive query from checks without changing them", () => {
  const vaCheck = [
    {
      aMarker: { sPath: "specs/a.md", nLine: 6, sId: "i-first" },
      sStatus: "passed",
      aRecordLast: { sDate: "2026-12-10" },
      sDo: "open the page.",
      sLook: "a green box.",
      vaRecord: [{
        sVerdict: "pass", sDate: "2026-12-10", sNote: ""
      }]
    },
    {
      aMarker: { sPath: "specs/b.md", nLine: 8, sId: "i-second" },
      sStatus: "failed",
      aRecordLast: { sDate: "2026-12-09" },
      sDo: "inspect the menu.",
      sLook: "it opens.",
      vaRecord: [{
        sVerdict: "fail", sDate: "2026-12-09", sNote: "menu stays closed"
      }]
    }
  ];
  const aModel = { aLines: { vaCheck } };

  expect( fsInteractive( aModel )).toBe([
    "specs/a.md",
    "  6  i-first  passed  2026-12-10  Do: open the page.  Look for: a green box.",
    "specs/b.md",
    "  8  i-second  failed  2026-12-09  Do: inspect the menu.  Look for: it opens.",
    "Interactive checks: 1 passed of 2",
    "interactive checks with an open problem (1):",
    "  specs/b.md:8  i-second  fail  2026-12-09  menu stays closed",
    ""
  ].join( "\n" ));
  expect( aModel.aLines.vaCheck ).toBe( vaCheck );
});
