"use strict";

const assert = require( "assert" );
const { faIndex } = require( "../scripts/tag-retrieval.js" );

// @proves s-20r89c
// @proves s-hp8jms
/* {#ut-s53rgv} */ test( "indexes the target path, content, and original lines of a sidecar region", () => {
  const aProject = {
    aModel: { vaMarker: [] },
    reader: { sDirRoot: "/fixture" }
  };
  const aIdentity = {
    sParserFingerprint: "fixture",
    vaFile: [], vaDirs: [], vaParser: [], aSettings: null
  };
  const aIndex = faIndex( aProject, aIdentity, () => ({ vaNode: [{
    sType: "impl", sKey: "#im-a1b2c3d4", sPath: "assets/data.json",
    nLine: 7, nEndLine: 9, sText: '"before"\n"dependency"\n"after"\n'
  }]}) );

  assert.deepStrictEqual( aIndex.vaById, [[ "#im-a1b2c3d4", [{
    sId: "#im-a1b2c3d4", sPath: "assets/data.json", nLine: 7,
    nEndLine: 9, sText: '"before"\n"dependency"\n"after"\n'
  }]]]);
});
