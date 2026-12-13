"use strict";

const {
  faModel,
  fsHashForText
} = require( "../scripts/spec-map-index.js" );

// @proves s-5un01z
/* {#ut-29jhoy} */ test( "the implementation form reads a valid comment directive", () => {
  const sStatement = "The implementation form recognizes this directive.";
  const sHash = fsHashForText( sStatement );
  const aModel = faModel({
    vaSpec: [{
      sPath: "specs/a.md",
      sText: `# A\n\n* {#s-abc123} ${sStatement}\n`
    }],
    vaTest: [],
    vaCiter: [{
      sPath: "src/a.js",
      sText: [
        `// @implements s-abc123@${sHash}`,
        "function implementsStatement(){ return true; }",
        ""
      ].join( "\n" )
    }]
  });

  expect( aModel.aLines.vaImplements.map(( aRef ) => ({
    sPath: aRef.sPath,
    sKind: aRef.sKind,
    sId: aRef.sId,
    sStamp: aRef.sStamp,
    bWell: aRef.bWell,
    sReason: aRef.sReason
  }))).toEqual([{
    sPath: "src/a.js",
    sKind: "implements",
    sId: "s-abc123",
    sStamp: sHash,
    bWell: true,
    sReason: null
  }]);
});
