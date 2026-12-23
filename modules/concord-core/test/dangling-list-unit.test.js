"use strict";

const { aListDangling } = require(
  "../scripts/diagnostic-report-composition.js"
).faReportComposition();

// @proves s-lo1pbt
// @proves s-gueyj8
/* {#ut-jbej3b} */ test( "registers dangling-target findings as list 22", () => {
  expect( aListDangling.nList ).toBe( 22 );
  expect( aListDangling.sKey ).toBe( "vaDangling" );
  expect( aListDangling.fsLine({
    aMarker: {
      sPath: "specs/example.md", nLine: 8, sId: "s-dangling",
      bNotImplemented: false
    },
    sRelationship: "derived-from", sTarget: "s-missing",
    sReason: "no such target"
  })).toBe(
    "specs/example.md:8  s-dangling derived-from s-missing  (no such target); "
      + "inspect the original obligation, retarget only if it applies to a "
      + "current statement, or remove the unsupported relationship"
  );
});
