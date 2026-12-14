"use strict";

const { fvaEditForSpec } = require(
  "../scripts/specification-remapping.js"
);

// @proves s-41v1mp
// @proves s-r8f6m1
// @proves s-y5q2c7
// @proves s-e9v4n3
// @proves s-mig032
// @proves s-8l7d01
/* {#ut-5z0xh9} */ test( "plans a marker edit and removes motive root stamps", () => {
  const aMarker = {
    sPath: "specs/a.md", nLine: 12, sId: "s-old001", sIdPart: "s-old001",
    sList: "s-root01", sTargets: "specs/old.md,specs/keep.md",
    sParts: "one,two", sSurface: "rule", bViaEarly: false,
    sFor: "architect", sVia: "prompt", bProbe: true,
    bNotImplemented: true
  };
  const aOldRoot = { sType: "s", sHash: "aaaaaaa" };
  const aLabeledRoot = { sType: "m", sHash: "bbbbbbb" };
  const aList = {
    nArch: 0,
    vaRef: [
      {
    sId: "m-old003", sIdRetyped: null, sLabel: "root", sStamp: null,
    aTarget: aLabeledRoot, sRef: "m-?root"
      },
      {
        sId: "s-old002", sIdRetyped: null, sLabel: null, sStamp: null,
        aTarget: aOldRoot, sRef: "s-old002"
      },
      {
        sId: "s-old004", sIdRetyped: "m-new004", sLabel: null,
        sStamp: "ccccccc", aTarget: aOldRoot, sRef: "s-old004@ccccccc"
      }
    ]
  };
  const asIdNewForMarker = new Map([
    [ aMarker, "m-new001" ],
    [ aLabeledRoot, "m-root02" ]
  ]);
  const vaTargetRetyped = [{
    sRelationship: "points-to",
    sTarget: "specs/old.md", sIdRetyped: "specs/new.md"
  }];

  const vaEdit = fvaEditForSpec({
    aLines: { vaTarget: vaTargetRetyped.map(( aTarget ) => ({
      ...aTarget, aMarker, sIdRetyped: aTarget.sIdRetyped
    })) }
  }, [ aMarker ], {
    alistForMarker: new Map([[ aMarker, aList ]])
  }, asIdNewForMarker );
  const [ aEdit ] = vaEdit;

  expect( aEdit.vsStamp ).toEqual([
    "specs/a.md:12  m-new001  <m-root02\n"
  ]);
  expect( aEdit.vsRetype ).toEqual([
    "specs/a.md:12  s-old004 -> m-new004\n",
    "specs/a.md:12  specs/old.md -> specs/new.md\n"
  ]);
  expect( aEdit.sToken ).toBe(
    "{#m-new001 <arch,m-root02,s-old002,m-new004"
      + " >specs/new.md,specs/keep.md parts=one,two surface=rule"
      + " for=architect via=prompt probe not-yet-implemented}"
  );
});
