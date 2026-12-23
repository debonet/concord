"use strict";

const { faDiagnosticReferenceSectionFormatting } = require(
  "../scripts/diagnostic-reference-section-formatting.js"
);
const { fsLineForDangling } = faDiagnosticReferenceSectionFormatting();

// @proves s-lo1pbt
// @proves s-d2n4qy
// @proves s-r3w7mp
// @proves s-bnd051
// @proves s-m4ahce
/* {#ut-sand3y} */ test( "formats a dangling target with its source, id, target, and reason", () => {
  expect( fsLineForDangling({
    aMarker: { sPath: "specs/a.md", nLine: 7, sId: "d-example" },
    sRelationship: "derived-from",
    sTarget: "s-absent",
    sReason: "no such target"
  })).toBe(
    "specs/a.md:7  d-example derived-from s-absent  (no such target)"
      + "; inspect the original obligation, retarget only if it applies to a "
      + "current statement, or remove the unsupported relationship"
  );
});
