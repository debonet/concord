// @spec specs/human-checks.md
"use strict";

const { faTreeData } = require( "../scripts/tree.js" );
const { faMarker, fModel } = require( "../../../test/tree-test-support.js" );

// @proves s-m5inu7
/* {#ut-cjmi9z} */ test( "checks references connect their source region to the check", () => {
  const aModel = fModel();
  const sCheckText = "**Do:** inspect. **Look for:** a valid result.";
  const aCheck = faMarker(
    "i", "i-check01", sCheckText, "specs/human-checks.md", 1
  );
  aModel.vaMarker.push( aCheck );
  aModel.vaSpecParsed.push({
    sPath: "specs/human-checks.md",
    sText: "* {#i-check01} " + sCheckText + "\n",
    vaMarker: [ aCheck ]
  });
  aModel.vaCode[ 0 ].sText = "// @checks i-check01@1234567\n"
    + "function checkThis() {}\n";
  aModel.aLines.vaChecks = [{
    sId: "i-check01", sPath: "src/tree.js", nLine: 1,
    nSourceStartLine: 2, nSourceEndLine: 3,
    bFileWide: false, sReason: null
  }];

  const aTree = faTreeData( aModel );
  expect( aTree.vaEdge ).toContainEqual(expect.objectContaining({
    sFrom: "c:src/tree.js:L2-L2",
    sTo: "i:i-check01",
    sRelation: "checks"
  }));
});
