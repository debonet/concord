"use strict";

const { faModel } = require( "../../project-index/scripts/relationship-index.js" );

// @proves s-4q7j6n
// @proves s-5un01z
/* {#it-04wxb1} */ test( "follows references are read only from comment directives", () => {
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
