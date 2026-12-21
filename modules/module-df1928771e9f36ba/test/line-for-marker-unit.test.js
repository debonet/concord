"use strict";

const { faDiagnosticMarkerDanglingSections } = require(
  "../scripts/diagnostic-marker-dangling-sections.js"
);
const { fsLineForMarker } = faDiagnosticMarkerDanglingSections();

// @proves s-77c431
// @proves s-emmdvh
/* {#ut-klsutz} */ test( "renders marker identity, location, and pending implementation status", () => {
  expect( fsLineForMarker({
    sId: "s-pending", sPath: "specs/pending.md", nLine: 12,
    bNotImplemented: true
  })).toBe( "specs/pending.md:12  s-pending  not-yet-implemented" );

  expect( fsLineForMarker({
    sId: "s-active", sPath: "specs/active.md", nLine: 19,
    bNotImplemented: false
  })).toBe( "specs/active.md:19  s-active" );
});
