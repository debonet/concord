"use strict";

const { faReportComposition } = require(
  "../scripts/spec-map-report-composition.js"
);

const { afvsSidForType } = faReportComposition();

// @proves s-vh5sez
// @proves s-4c6s2h
// @proves s-67viow
// @proves s-l1rarj
// @proves s-ojtgvf
// @proves s-cvfgqg
/* {#ut-r0mrzt} */ test( "--sid detail rows describe each non-statement line type", () => {
  const aPointer = { sId: "p-aaaaaa", sType: "p", sPath: "specs/a.md", nLine: 4 };
  const aDefinition = { sId: "d-bbbbbb", sType: "d", sPath: "specs/a.md", nLine: 5 };
  const aMotive = { sId: "m-cccccc", sType: "m", sPath: "specs/a.md", nLine: 6 };
  const aCheck = { sId: "i-dddddd", sType: "i", sPath: "specs/a.md", nLine: 7 };
  const aGuidance = { sId: "g-eeeeee", sType: "g", sPath: "specs/a.md", nLine: 8 };
  const aUse = { sPath: "specs/b.md", nLine: 11 };
  const aModel = {
    vaMarker: [ aMotive ],
    vaCallTest: [],
    aRootRefs: { vaList: [], vaInclusion: [] },
    vaSupersession: [],
    aLines: {
      asMarkerSatisfiedOwn: new Set(),
      vaTarget: [{
        aMarker: aPointer, sTarget: "packages/*/specs/", bForm: true,
        sReason: null, vsChildSpec: [ "packages/a/specs/a.md" ]
      }],
      vaDefinition: [{ aMarker: aDefinition, sTerm: "Widget", vaUse: [ aUse ] }],
      vaCheck: [{
        aMarker: aCheck, sStatus: "passed",
        vaRecord: [{
          sDate: "2026-12-10", sVerdict: "pass", sHash: "abc1234", sNote: "seen"
        }]
      }],
      vaFollows: [{
        sId: aGuidance.sId, sPath: "src/a.js", nLine: 3,
        sReason: null, bStale: true
      }]
    }
  };

  expect( afvsSidForType.p( aModel, aPointer )).toEqual([
    "packages/*/specs/  resolves",
    "  child spec: packages/a/specs/a.md"
  ]);
  expect( afvsSidForType.d( aModel, aDefinition )).toEqual([
    "term: Widget", "specs/b.md:11"
  ]);
  expect( afvsSidForType.m( aModel, aMotive )).toEqual([
    "specs/a.md:6  m-cccccc  has no conclusions"
  ]);
  expect( afvsSidForType.i( aModel, aCheck )).toEqual([
    "status: passed", "2026-12-10  pass  abc1234  seen"
  ]);
  expect( afvsSidForType.g( aModel, aGuidance )).toEqual([
    "src/a.js:3  stale"
  ]);
});
