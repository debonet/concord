"use strict";

const { fvaObsoleteSpecForModel } = require(
  "../scripts/obsolete-spec-analysis.js"
);

const faMotive = ( sId ) => ({
  sId,
  sType: "m",
  sSupersededBy: null,
  bClosed: true,
  sPath: "intent/motives.md",
  nLine: 1
});

// @spec modules/module-df1928771e9f36ba/specs/obsolete-spec-analysis.md
// @proves s-5p1t8x
/* {#ut-q3c6w8} */ test(
  "obsolete specification records include superseded motive ancestry",
  () => {
    const aMotive = faMotive( "m-old002" );
    const aStatement = {
      sId: "s-child2", sType: "s", sPath: "specs/child.md", nLine: 7,
      bMalformed: false
    };
    const aModel = {
      vaSupersession: [{ sOld: aMotive.sId, sNew: "m-new002" }],
      vaMarker: [ aStatement, aMotive ],
      aRootRefs: {
        vaList: [{
          aMarker: aStatement, sReason: null,
          vaRef: [{ aTarget: aMotive }]
        }],
        vaInclusion: []
      }
    };

    expect( fvaObsoleteSpecForModel( aModel )).toEqual([{
      sPath: "specs/child.md",
      nLine: 7,
      sId: "s-child2",
      vaSupersededMotive: [ "m-old002" ]
    }]);
  }
);
