"use strict";

const { fvaLabelTwice } = require( "../scripts/spec-map-index.js" );

const fMarker = ( sPath, nLine, sLabel, sToken, bMalformed = false ) => ({
  sPath, nLine, sLabel, sToken, sType: "s", bPlaceholder: true, bMalformed
});

// @proves s-gq9hu3
/* {#ut-36yj9v} */ test( "reports each eligible duplicate label placeholder once", () => {
  expect( fvaLabelTwice([
    fMarker( "specs/a.md", 4, "shared", "{#s-?shared}" ),
    fMarker( "specs/a.md", 8, "shared", "{#s-?shared}" ),
    fMarker( "specs/a.md", 12, "unique", "{#s-?unique}" ),
    fMarker( "specs/b.md", 3, "shared", "{#s-?shared}" ),
    fMarker( "specs/a.md", 15, "shared", "{#s-?malformed}", true ),
    fMarker( "specs/a.md", 16, "", "{#s-?}" )
  ])).toEqual([
    {
      sPath: "specs/a.md", nLine: 4, sText: "{#s-?shared}",
      sReason: "label carried by two placeholders", bIdAbsent: false
    },
    {
      sPath: "specs/a.md", nLine: 8, sText: "{#s-?shared}",
      sReason: "label carried by two placeholders", bIdAbsent: false
    }
  ]);
});
