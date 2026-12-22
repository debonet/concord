"use strict";

const { fvaCitationForBlock } = require(
  "../scripts/observations.js"
);
const { fvnLineStart, fnLineAt } = require(
  "../../module-df1928771e9f36ba/artifact-model/scripts/source-text-utilities.js"
);

const sText = "See [o-abc123] and `[o-hid123]`.\nAlso [o-z9x8y7].";
const fvtSpanForText = ( sValue ) => Array.from(
  sValue.matchAll( /(`+).*?\1/g ), ( vsMatch ) => [
    vsMatch.index, vsMatch.index + vsMatch[ 0 ].length
  ]
);

// @proves s-uhmye6
/* {#ut-jvvf7o} */ test( "citation blocks return valid citations with source positions and skip code spans", () => {
  const aCtx = {
    sPath: "spec/example.md",
    vsLine: [ "ignored", "ignored", "ignored", "ignored", ...sText.split( "\n" ) ],
    bRules: true
  };
  const aKit = {
    fvtSpanForText,
    fvnLineStart,
    fbInSpan: ( vtSpan, nPos ) => vtSpan.some(( tSpan ) => (
      nPos >= tSpan[ 0 ] && nPos < tSpan[ 1 ]
    )),
    fnLineAt
  };

  expect( fvaCitationForBlock( aCtx, { vnLine: [ 4, 5 ] }, aKit ))
    .toEqual([
      {
        sPath: "spec/example.md",
        nLine: 5,
        nPos: sText.indexOf( "[o-abc123]" ),
        sId: "o-abc123",
        bRules: true,
        sLine: "spec/example.md:5  o-abc123"
      },
      {
        sPath: "spec/example.md",
        nLine: 6,
        nPos: sText.indexOf( "[o-z9x8y7]" ) - sText.indexOf( "\n" ) - 1,
        sId: "o-z9x8y7",
        bRules: true,
        sLine: "spec/example.md:6  o-z9x8y7"
      }
    ]);
});
