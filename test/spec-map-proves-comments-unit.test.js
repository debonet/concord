"use strict";

const { faModel, fsHashForText } = require( "../scripts/spec-map-index.js" );

const sStatement = "The proof link is read from a comment.";
const sHash = fsHashForText( sStatement );

// @spec specs/spec-map.md
// @proves s-5un01z
// @proves s-eawgvu
/* {#ut-pfui6m} */ test( "proof links use the supported comment form", () => {
  const aModel = faModel({
    vaSpec: [{
      sPath: "specs/a.md",
      sText: `# A\n\n* {#s-abc123} ${sStatement}\n`
    }],
    vaTest: [{
      sPath: "test/a.test.js",
      sText: [
        "// @spec specs/a.md",
        `// @proves s-abc123@${sHash}`,
        "test( \"the comment link\", () => {} );",
        "const text = \"// @proves s-abc123@bad\";",
        "// @proves malformed",
        ""
      ].join( "\n" )
    }]
  });

  expect( aModel.vaLink.map(( aLink ) => ({
    sId: aLink.sId,
    sHash: aLink.sHash,
    bWell: aLink.bWell
  }))).toEqual([
    { sId: "s-abc123", sHash, bWell: true },
    { sId: null, sHash: "", bWell: false }
  ]);
});
