"use strict";

const { faCreateLanguageRegistry } = require(
  "../../../module-4a54c738331d3656/scripts/language-registry.js"
);
const { faGuidanceReferenceAnalysis } = require(
  "../scripts/guidance-reference-analysis.js"
);
const { faGuidanceReferenceForScript } = require(
  "../scripts/guidance-reference-script.js"
);
const aLanguage = faCreateLanguageRegistry(() => ({}));
const { fvaFollowsForScript } = faGuidanceReferenceAnalysis({
  faLanguageForPath: aLanguage.faLanguageForPath
});

// @proves s-aw5cvb
// @proves s-4q7j6n
// @proves s-1q7c5m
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

  expect( faGuidanceReferenceForScript()({
    sPath: "src/no-reader.bin",
    sText: "// @follows g-ignored@abcdef0\n"
  })).toEqual([]);
});
