"use strict";

const aReport = require( "../../../test/diagnostic-test-api.js" );
const aScopedFence = {
  nList: 10,
  sKey: "vaScopedFence",
  fsLine: ( aEntry ) => aEntry.sText,
  bComplete: true
};
const aGatePolicy = require( "../scripts/validation-policy.js" )
  .faValidationPolicy({
    fsPlace: aReport.fsPlace,
    fsRegion: aReport.fsRegion,
    fsLineForObsoleteSpec: aReport.fsLineForObsoleteSpec,
    fvaGateEntry: () => [],
    vtListRefusing: aReport.vtListRefusing,
    vaListFence: [ aScopedFence ],
    fbAlways: () => true
  });
const { fvsLineGate } = aGatePolicy;
const { vtListRefusing } = aReport;

// @spec specs/concord-process.md
// @proves s-5558fm
// @proves s-omuiw4
/* {#ut-z5ar1p} */ test( "deduplicates and sorts refusing lines by list, path, and line", () => {
  const aMap = Object.fromEntries( vtListRefusing.map(([ aList ]) => (
    [ aList.sKey, [] ]
  )));
  const aLink = {
    sPath: "test/z.test.js", nLine: 3, sText: "// @implements s-missing",
    sReason: "no such statement", bIdAbsent: true
  };
  aMap.vaLinkBad = [
    aLink, { ...aLink }, { ...aLink, bIdAbsent: false },
    { ...aLink, sPath: "test/a.test.js", nLine: 4 },
    { ...aLink, sPath: "test/a.test.js", nLine: 2 }
  ];
  aMap.vaRootBad = [{
    sPath: "test/a.test.js", nLine: 1, sText: "{#s-missing}",
    sReason: "no such statement", bIdAbsent: true
  }];
  aMap.vaScopedFence = [{ sText: "incomplete spec fence finding" }];

  expect( fvsLineGate( aMap, [])).toEqual([
    "(8) test/a.test.js:2  // @implements s-missing  (no such statement)",
    "(8) test/a.test.js:4  // @implements s-missing  (no such statement)",
    "(8) test/z.test.js:3  // @implements s-missing  (no such statement)",
    "(13) test/a.test.js:1  {#s-missing}  (no such statement)"
  ]);
  expect( fvsLineGate( aMap, [])).not.toContain(
    "(10) incomplete spec fence finding"
  );
  expect( fvsLineGate( aMap, [{
    vaScopedFence: [{ sText: "complete spec fence finding" }]
  }])).toContain( "(10) complete spec fence finding" );
});

// @spec modules/module-df1928771e9f36ba/specs/validation-policy.md
// @proves s-33yzpe
// @proves s-k42t8e
/* {#ut-wv8h47} */ test( "the validation policy factory exposes each operation", () => {
  expect( Object.keys( aGatePolicy ).sort()).toEqual([
    "fvaGateForList", "fvsLineGate", "fvsLineStrictGate"
  ]);
});
