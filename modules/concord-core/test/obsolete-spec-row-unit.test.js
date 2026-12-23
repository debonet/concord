"use strict";

const { faDiagnosticObsoleteSpecSections } = require(
  "../scripts/diagnostic-obsolete-spec-sections.js"
);
const { fsLineForObsoleteSpec } = faDiagnosticObsoleteSpecSections();

// @proves s-bnd045
/* {#ut-gv2aw9} */ test( "names the obsolete statement and its superseded motives", () => {
  expect( fsLineForObsoleteSpec({
    sPath: "specs/old.md", nLine: 14, sId: "s-blue",
    vaSupersededMotive: [ "m-old-blue", "m-older-blue" ]
  })).toBe(
    "specs/old.md:14  s-blue  derives from superseded motive(s) "
      + "m-old-blue, m-older-blue"
  );
});
