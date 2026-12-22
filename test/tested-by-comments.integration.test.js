"use strict";

const { faModel } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/relationship-index.js" );

// @proves s-dkjdl0
// @proves s-rv4wbq
// @proves s-5un01z
/* {#it-rmbpvs} */ test( "tested-by directives are read from JavaScript comments, not string literals", () => {
  const aModel = faModel({
    vaSpec: [],
    vaTest: [],
    vaCiter: [{
      sPath: "src/a.js",
      sText: [
        "// @tested-by test/line.test.js",
        "const line = 1;",
        "/* @tested-by test/block.test.js */",
        "const block = 2;",
        "const text = \"// @tested-by test/literal.test.js\";",
        ""
      ].join( "\n" )
    }]
  });

  expect( aModel.aLines.vaCodeRef.map(( aRef ) => ({
    nLine: aRef.nLine,
    sKind: aRef.sKind,
    sTarget: aRef.sTarget,
    bWell: aRef.bWell
  }))).toEqual([
    { nLine: 1, sKind: "tested-by", sTarget: "test/line.test.js", bWell: true },
    { nLine: 3, sKind: "tested-by", sTarget: "test/block.test.js", bWell: true }
  ]);
});
