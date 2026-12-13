"use strict";

const { faTreeData } = require( "../scripts/tree.js" );

// @proves s-4278l4
/* {#ut-7sqtlg} */ test( "source model links the persisted implementation marker to its graph node", () => {
  const sPath = "src/persisted.js";
  const sMarker = "// #im-89abcdef";
  const sText = [
    "// @implements s-4278l4@1179512",
    sMarker,
    "function current() {}",
    ""
  ].join( "\n" );
  const aModel = {
    vaMarker: [],
    vaSpecParsed: [],
    vaTestParsed: [],
    vaCode: [{ sPath, sText }],
    aLines: {
      vaImplements: [{
        sId: "s-4278l4",
        sPath,
        sImplementationId: "89abcdef",
        nLine: 1,
        nSourceStartLine: 1,
        nSourceEndLine: 4,
        bFileWide: true,
        sText: "// @implements s-4278l4@1179512",
        sReason: null
      }],
      vaImplementationGroup: [{
        sPath,
        sId: "89abcdef",
        aMarker: { nLine: 2 }
      }],
      vaTestedBy: [],
      vaChecks: [],
      vaFollows: []
    }
  };

  const aData = faTreeData( aModel );
  const aSource = aData.vaSource.find(( aEntry ) => aEntry.sPath === sPath );
  const aTag = aSource.vaTag.find(( aEntry ) => aEntry.sToken === sMarker.slice( 3 ));

  expect( aTag ).toBeDefined();
  expect( sText.slice( aTag.nStart, aTag.nEnd )).toBe( "#im-89abcdef" );
  expect( aTag.sNodeId ).toBe( "impl:#im-89abcdef" );
  expect( aData.vaNode.some(( aNode ) => aNode.id === aTag.sNodeId )).toBe( true );
});

/* {#ut-5ka0fd} */ test( "source model displays a legacy implementation compatibility identity", () => {
  const sPath = "src/legacy.js";
  const sText = "// @implements s-4278l4@1179512\nfunction legacy() {}\n";
  const aModel = {
    vaMarker: [],
    vaSpecParsed: [],
    vaTestParsed: [],
    vaCode: [{ sPath, sText }],
    aLines: {
      vaImplements: [{
        sId: "s-4278l4",
        sPath,
        sImplementationId: null,
        nLine: 1,
        nSourceStartLine: 1,
        nSourceEndLine: 3,
        bFileWide: true,
        sText: "// @implements s-4278l4@1179512",
        sReason: null
      }],
      vaTestedBy: [],
      vaChecks: [],
      vaFollows: []
    }
  };

  const aData = faTreeData( aModel );
  const aSource = aData.vaSource.find(( aEntry ) => aEntry.sPath === sPath );
  const aNode = aData.vaNode.find(( aEntry ) => aEntry.sType === "impl" );
  const aTag = aSource.vaTag.find(( aEntry ) => aEntry.sNodeId === aNode.id
    && aEntry.bVirtual );

  expect( aNode.sKey ).toMatch( /^#im-[a-f0-9]{8}$/ );
  expect( aTag ).toBeDefined();
  expect( aTag.sToken ).toContain( aNode.sKey );
  expect( aTag.sNodeId ).toBe( aNode.id );
});
