"use strict";

const { faEditForEntry } = require(
  "../scripts/spec-map-observations-assignment.js"
);

const fsIdFixed = () => "o-new001";
const aKit = { fsWords: ( sText ) => sText.trim() };

// @proves s-h5caok
// @proves s-xc3m7q
// @proves s-xx6i82
// @proves s-r6t2k9
/* {#ut-csjy4e} */ test( "editing a placeholder mints its ID and reports its new ID and target stamp", () => {
  const aEntry = {
    sPath: "observations.md",
    nLine: 3,
    bPlaceholder: true,
    sId: null,
    bTargets: true,
    sTitle: "A placeholder title",
    vaTarget: [{
      sId: "s-abc123",
      sStamp: null,
      sTarget: "s-abc123",
      aMarker: { sHash: "abcdef1" }
    }]
  };

  expect( faEditForEntry( aEntry, fsIdFixed, aKit )).toEqual({
    aEntry,
    sToken: "{#o-new001 >s-abc123@abcdef1}",
    vsLine: [
      "observations.md:3  o-new001  A placeholder title\n",
      "observations.md:3  o-new001  s-abc123@abcdef1\n"
    ]
  });
});

// @proves s-xc3m7q
// @proves s-pu8x3m
// @proves s-f10zxs
// @proves s-r6t2k9
/* {#ut-epcuas} */ test( "stamping one target preserves the other targets' recorded stamps", () => {
  const aEntry = {
    sPath: "observations.md",
    nLine: 8,
    bPlaceholder: false,
    sId: "o-cur001",
    bTargets: true,
    sTitle: "An existing entry",
    vaTarget: [
      {
        sId: "s-abc123",
        sStamp: null,
        sTarget: "s-abc123",
        aMarker: { sHash: "abcdef1" }
      },
      {
        sId: "s-bcd234",
        sStamp: "1234567",
        sTarget: "s-bcd234@1234567",
        aMarker: { sHash: "1234567" }
      },
      {
        sId: "s-cde345",
        sStamp: "deadbee",
        sTarget: "s-cde345@deadbee",
        aMarker: { sHash: "abcdef1" }
      }
    ]
  };

  expect( faEditForEntry( aEntry, fsIdFixed, aKit )).toEqual({
    aEntry,
    sToken: "{#o-cur001 >s-abc123@abcdef1,s-bcd234@1234567,s-cde345@deadbee}",
    vsLine: [ "observations.md:8  o-cur001  s-abc123@abcdef1\n" ]
  });
});
