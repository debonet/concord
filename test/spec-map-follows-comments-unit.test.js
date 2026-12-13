"use strict";

const { faModel, fvaFollowsForScript } = require( "../scripts/spec-map-index.js" );

// @proves s-5un01z
/* {#ut-8lvn3w} */ test( "follows references are read only from comment directives", () => {
  const aModel = faModel({
    vaSpec: [],
    vaTest: [],
    vaGuided: [{
      sPath: "src/a.js",
      sText: [
        "// @follows g-abc123@1234567",
        "/* @follows g-def456@abcdef0 */",
        "const text = \"// @follows g-nope\";",
        "// @follows malformed",
        ""
      ].join( "\n" )
    }]
  });

  expect( aModel.aLines.vaFollows.map(( aRef ) => ({
    nLine: aRef.nLine,
    sText: aRef.sText,
    bWell: aRef.bWell,
    sId: aRef.sId,
    sHash: aRef.sHash
  }))).toEqual([
    {
      nLine: 1,
      sText: "// @follows g-abc123@1234567",
      bWell: true,
      sId: "g-abc123",
      sHash: "1234567"
    },
    {
      nLine: 2,
      sText: "/* @follows g-def456@abcdef0 */",
      bWell: true,
      sId: "g-def456",
      sHash: "abcdef0"
    },
    {
      nLine: 4,
      sText: "// @follows malformed",
      bWell: false,
      sId: "",
      sHash: ""
    }
  ]);
});

// @proves s-aw5cvb
// @proves s-z28ucn
/* {#ut-yu0mms} */ test( "collects line and block guidance references through each script reader", () => {
  const vaJavaScript = fvaFollowsForScript({
    sPath: "src/guidance.js",
    sText: [
      "/* @follows g-block1@abcdef0 */",
      "// @follows g-line01@1234567",
      "const sText = \"// @follows g-hidden@0000000\";",
      "// @follows malformed",
      ""
    ].join( "\n" )
  });
  expect( vaJavaScript.map(( aRef ) => ({
    nLine: aRef.nLine,
    bWell: aRef.bWell,
    sId: aRef.sId,
    sHash: aRef.sHash
  }))).toEqual([
    { nLine: 1, bWell: true, sId: "g-block1", sHash: "abcdef0" },
    { nLine: 2, bWell: true, sId: "g-line01", sHash: "1234567" },
    { nLine: 4, bWell: false, sId: "", sHash: "" }
  ]);

  [
    [ "src/guide.ts", "// @follows g-scrip1@1234567\n" ],
    [ "src/guide.rs", "/* @follows g-scrip1@1234567 */\n" ],
    [ "src/guide.sh", "# @follows g-scrip1@1234567\n" ],
    [ "src/guide.css", "/* @follows g-scrip1@1234567 */\n" ]
  ].forEach(([ sPath, sText ]) => {
    expect( fvaFollowsForScript({ sPath, sText })).toMatchObject([
      { nLine: 1, bWell: true, sId: "g-scrip1", sHash: "1234567" }
    ]);
  });
});
