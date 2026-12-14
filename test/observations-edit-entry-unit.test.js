"use strict";

const { faEditForEntry } = require(
  "../scripts/observation-assignment.js"
);

const fsIdFixed = () => "o-new001";
const aKit = { fsWords: ( sText ) => sText.trim() };

// @proves s-e96112
// @proves s-xc3m7q
// @proves s-mzimlc
// @proves s-xx6i82
/* {#ut-csjy4e} */ test( "editing a placeholder mints its ID and reports its new ID and target stamp", () => {
  const aEntry = {
    sPath: "observations.md",
    nLine: 3,
    bPlaceholder: true,
    sId: null,
    bTargets: true,
    sTitle: "A placeholder title",
    vaTarget: [{
      sType: "i",
      sId: "i-abc123",
      sStamp: null,
      sTarget: "i-abc123",
      aMarker: { sHash: "abcdef1" }
    }]
  };

  expect( faEditForEntry( aEntry, fsIdFixed, aKit )).toEqual({
    aEntry,
    sToken: "{#o-new001 >i-abc123@abcdef1}",
    vsLine: [
      "observations.md:3  o-new001  A placeholder title\n",
      "observations.md:3  o-new001  i-abc123@abcdef1\n"
    ]
  });
});

// @proves s-pu8x3m
// @proves s-f10zxs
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
        sType: "i",
        sId: "i-abc123",
        sStamp: null,
        sTarget: "i-abc123",
        aMarker: { sHash: "abcdef1" }
      },
      {
        sType: "i",
        sId: "i-bcd234",
        sStamp: "1234567",
        sTarget: "i-bcd234@1234567",
        aMarker: { sHash: "1234567" }
      },
      {
        sType: "i",
        sId: "i-cde345",
        sStamp: "deadbee",
        sTarget: "i-cde345@deadbee",
        aMarker: { sHash: "abcdef1" }
      }
    ]
  };

  expect( faEditForEntry( aEntry, fsIdFixed, aKit )).toEqual({
    aEntry,
    sToken: "{#o-cur001 >i-abc123@abcdef1,i-bcd234@1234567,i-cde345@deadbee}",
    vsLine: [ "observations.md:8  o-cur001  i-abc123@abcdef1\n" ]
  });
});
