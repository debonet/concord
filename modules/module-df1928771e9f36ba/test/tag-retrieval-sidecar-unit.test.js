"use strict";

const assert = require( "assert" );
const { faIndex } = require( "../scripts/tag-retrieval.js" );

// @proves s-20r89c
// @proves s-hp8jms
/* {#ut-s53rgv} */ test( "indexes the target path, content, and original lines of a sidecar region", () => {
  const sTargetText = Array.from({ length: 9 }, ( aUnused, n ) => (
    "line " + ( n + 1 )
  )).join( "\n" ) + "\n";
  const aRef = {
    sId: "s-a1b2c3", sPath: "assets/data.json.concord",
    sPathCode: "assets/data.json", sKind: "implements",
    sImplementationId: "a1b2c3d4", nLine: 1, nSourceStartLine: 2,
    nSourceEndLine: 4, sReason: null, bSide: true
  };
  const aProject = {
    aModel: {
      vaMarker: [],
      vaCode: [{
        sPath: "assets/data.json", sText: sTargetText,
        sTextTarget: sTargetText, bSide: true,
        vnLineMap: [ null, 7, 8, null ]
      }],
      aLines: { vaImplements: [ aRef ] },
      vaCodeRef: [ aRef ], vaTestParsed: []
    },
    reader: { sDirRoot: "/fixture" }
  };
  const aIdentity = {
    sParserFingerprint: "fixture",
    vaFile: [], vaDirs: [], vaParser: [], aSettings: null
  };
  const aIndex = faIndex( aProject, aIdentity );

  const aEntry = new Map( aIndex.vaById ).get( "#im-a1b2c3d4" )[ 0 ];
  assert.deepStrictEqual({
    sPath: aEntry.sPath, nLine: aEntry.nLine, nEndLine: aEntry.nEndLine,
    sText: aEntry.sText, bSide: aEntry.bSide
  }, {
    sPath: "assets/data.json", nLine: 7, nEndLine: 8,
    sText: "line 7\nline 8", bSide: true
  });
});

// @proves s-5d9c8a
/* {#ut-rw5p2z} */ test( "indexes marker byte spans through the next marker boundary", () => {
  const sText = "{#s-a1b2c3 <m-aaa111} first statement\n  \n"
    + "{#m-b4c5d6} motive body\n";
  const nNext = sText.indexOf( "{#m-b4c5d6}" );
  const aProject = {
    aModel: {
      vaMarker: [
        { sType: "s", sId: "s-a1b2c3", sPath: "spec/one.md", nLine: 1,
          nOffset: 0, sToken: "{#s-a1b2c3 <m-aaa111}",
          sTextRaw: " first statement\n  \n", bMalformed: false },
        { sType: "m", sId: "m-b4c5d6", sPath: "spec/one.md", nLine: 3,
          nOffset: nNext, sToken: "{#m-b4c5d6}", sTextRaw: " motive body\n",
          bMalformed: false }
      ],
      vaSpecParsed: [{ sPath: "spec/one.md", sText }]
    },
    reader: { sDirRoot: "/fixture" }
  };
  const aIdentity = {
    sParserFingerprint: "fixture", vaFile: [], vaDirs: [], vaParser: [],
    aSettings: null
  };
  const aIndex = faIndex( aProject, aIdentity, () => ({ vaNode: [] }) );
  const aStatement = new Map( aIndex.vaById ).get( "#s-a1b2c3" )[ 0 ];

  assert.strictEqual( aStatement.nStartOffset, 0 );
  assert.strictEqual( aStatement.nEndOffset, nNext );
  assert.strictEqual( sText.slice(
    aStatement.nStartOffset, aStatement.nEndOffset
  ), "{#s-a1b2c3 <m-aaa111} first statement\n  \n" );
});
