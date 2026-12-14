"use strict";

const { fvsLineForRoot } = require(
  "../scripts/diagnostic-report-composition.js"
).faReportComposition();

// @proves s-fm2sqk
// @proves s-qmf2lg
// @proves s-efoflb
/* {#ut-tvm0a2} */ test( "formats root conclusions with surfaces and their coverage result", () => {
  expect( fvsLineForRoot({
    aMarker: { sPath: "specs/root.md", nLine: 5, sId: "s-root" },
    vaConclusion: [
      {
        aMarker: {
          sPath: "specs/child.md", nLine: 8, sId: "s-web",
          sSurface: "browser"
        },
        bSatisfied: true
      },
      {
        aMarker: {
          sPath: "specs/child.md", nLine: 9, sId: "s-native",
          sSurface: "native"
        },
        bSatisfied: false
      }
    ],
    bCovered: false, cSatisfied: 1
  })).toEqual([
    "specs/root.md:5  s-root",
    "  specs/child.md:8  s-web  surface=browser  satisfied",
    "  specs/child.md:9  s-native  surface=native  unsatisfied",
    "  1 of 2 satisfied"
  ]);

  expect( fvsLineForRoot({
    aMarker: { sPath: "specs/root.md", nLine: 12, sId: "s-empty" },
    vaConclusion: [], bCovered: true, cSatisfied: 0
  })).toEqual([ "specs/root.md:12  s-empty", "  covered" ]);
});
