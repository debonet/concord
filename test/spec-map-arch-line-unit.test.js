"use strict";

const { fvsLineForArch } = require(
  "../scripts/spec-map-report-composition.js"
).faReportComposition();

// @spec specs/spec-map.md
// @proves s-8zgyjt
/* {#ut-4vdy5k} */ test( "groups architect-root lines by spec and lists references", () => {
  const faArch = ( sPath, nLine, sId, sText, vsRef ) => ({
    sPath,
    aMarker: { nLine, sId, sText },
    vsRef
  });

  expect( fvsLineForArch([
    faArch( "specs/a.md", 11, "s-arch1", "Decision one.", [ "s-root" ] ),
    faArch( "specs/a.md", 12, "s-arch2", "Decision two.", [] ),
    faArch( "specs/b.md", 9, "s-arch3", "Another decision.", [ "m-root" ] )
  ])).toEqual([
    "specs/a.md",
    "  11  s-arch1  Decision one.  beside s-root",
    "  12  s-arch2  Decision two.",
    "specs/b.md",
    "  9  s-arch3  Another decision.  beside m-root"
  ]);
});

// @proves s-8zgyjt
/* {#ut-vdi9g2} */ test( "returns no lines when no statement has an arch root", () => {
  expect( fvsLineForArch( [] )).toEqual( [] );
});
