"use strict";

const { faGuidanceSections } = require(
  "../scripts/diagnostic-guidance-sections.js"
);
const { fvsSectionGuidance } = faGuidanceSections({
  fsLineForMarker: ( aMarker ) => aMarker.sPath + ":" + aMarker.nLine
    + "  " + ( aMarker.sId || "placeholder" )
});

// @spec modules/concord-core/specs/diagnostic-guidance-sections.md
// @proves s-bmkxya
/* {#ut-z1q8rx} */ test( "renders unresolved, stale, and uncited guidance findings", () => {
  expect( fvsSectionGuidance({
    vaFollowsBad: [{
      sPath: "guidance/a.md", nLine: 9, sId: "g-missing",
      sReason: "missing target"
    }, {
      sPath: "guidance/b.md", nLine: 12, sId: "g-stale",
      sReason: null, sHash: "oldhash", aLine: { sHash: "newhash" }
    }],
    vaUncited: [{
      sPath: "guidance/c.md", nLine: 4, sId: "g-unused"
    }]
  })).toEqual([
    "guidance references that do not resolve or are stale (2):\n"
      + "  guidance/a.md:9  g-missing  (missing target)\n"
      + "  guidance/b.md:12  g-stale  stale  recorded oldhash  current newhash",
    "guidance no reference names (1):\n"
      + "  guidance/c.md:4  g-unused"
  ]);
});
