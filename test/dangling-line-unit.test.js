"use strict";

const { faDiagnosticMarkerDanglingSections } = require(
  "../scripts/diagnostic-marker-dangling-sections.js"
);
const { fsLineForDangling: fsLineForDanglingMarker } =
  faDiagnosticMarkerDanglingSections();

// @proves s-gueyj8
// @proves s-d2n4qy
// @proves s-r3w7mp
// @proves s-efa04a
/* {#ut-sand3y} */ test( "formats a dangling target with its source, id, target, and reason", () => {
  expect( fsLineForDanglingMarker({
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
