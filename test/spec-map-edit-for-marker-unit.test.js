"use strict";

const { faEditForMarker } = require( "../scripts/spec-map-index.js" );

// @proves s-41v1mp
// @proves s-i63o6a
// @proves s-jhjrqa
// @proves s-n7yhjf
// @proves s-psysjj
// @proves s-tzxhy9
// @proves s-wqdxix
/* {#ut-5z0xh9} */ test( "plans a marker edit while preserving unrelated token fields and existing stamps", () => {
  const aMarker = {
    sPath: "specs/a.md", nLine: 12, sId: "s-old001", sIdPart: "s-old001",
    sList: "s-root01", sTargets: "specs/old.md,specs/keep.md",
    sParts: "one,two", sSurface: "rule", bViaEarly: false,
    sFor: "architect", sVia: "prompt", bProbe: true,
    bNotImplemented: true
  };
  const aOldRoot = { sHash: "aaaaaaa" };
  const aLabeledRoot = { sHash: "bbbbbbb" };
  const aList = {
    nArch: 0,
    vaRef: [
      {
        sId: "s-old003", sIdRetyped: null, sLabel: "root", sStamp: null,
        aTarget: aLabeledRoot, sRef: "s-?root"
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
    [ aLabeledRoot, "s-root02" ]
  ]);
  const vaTargetRetyped = [{
    sTarget: "specs/old.md", sIdRetyped: "specs/new.md"
  }];

  const aEdit = faEditForMarker(
    aMarker, aList, asIdNewForMarker, vaTargetRetyped
  );

  expect( aEdit.vsStamp ).toEqual([
    "specs/a.md:12  m-new001  <s-root02@bbbbbbb\n",
    "specs/a.md:12  m-new001  <s-old002@aaaaaaa\n"
  ]);
  expect( aEdit.vsRetype ).toEqual([
    "specs/a.md:12  s-old004 -> m-new004\n",
    "specs/a.md:12  specs/old.md -> specs/new.md\n"
  ]);
  expect( aEdit.sToken ).toBe(
    "{#m-new001 <arch,s-root02,s-old002,m-new004@ccccccc"
      + " >specs/new.md,specs/keep.md parts=one,two surface=rule"
      + " for=architect via=prompt probe not-yet-implemented}"
  );
});
