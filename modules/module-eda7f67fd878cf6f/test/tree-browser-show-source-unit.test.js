// @spec modules/module-eda7f67fd878cf6f/specs/concord-tree.md
"use strict";

const { fRunBrowserScript } = require( "./tree-browser-runner.js" );

const faData = () => ({
  vaNode: [],
  vaEdge: [],
  vaModule: [],
  vsUnassignedSpec: [],
  vaModuleProposal: [],
  bHasModuleReport: true,
  sModuleReportStatus: "",
  vaSource: [{
    sPath: "test/widget.test.js",
    sText: "test( 'widget', () => { expect( 1 ).toBe( 1 ); } );\n",
    vaKind: [ "t" ], vaTag: [], vaNavigationGroup: []
  }, {
    sPath: "specs/widget.md",
    sText: "# Widget\n\nA contract.\n\n<div>raw</div>\n",
    vaKind: [ "s" ], vaTag: [], vaNavigationGroup: []
  }, {
    sPath: "README",
    sText: "plain full file\nwith another line\n",
    vaKind: [ "c" ], vaTag: [], vaNavigationGroup: []
  }]
});

// @proves s-77jgxd
/* {#ut-dts3q5} */ test( "unsupported full-source files retain pseudo tags and omit virtual ranges", () => {
  const aData = faData();
  const sText = "before virtual-range after";
  aData.vaSource.push({
    sPath: "notes/widget.unknown",
    sText,
    vaKind: [ "c" ],
    vaNavigationGroup: [],
    vaTag: [{
      sToken: "{#s-pseudo1}", sNodeId: "s:s-pseudo1",
      nStart: 0, nEnd: 0, nSnippetStart: 0, nSnippetEnd: 0,
      bPseudo: true, bVirtual: true
    }, {
      sToken: "virtual-range", sNodeId: "s:virtual1",
      nStart: sText.indexOf( "virtual-range" ),
      nEnd: sText.indexOf( "virtual-range" ) + "virtual-range".length,
      nSnippetStart: 0, nSnippetEnd: sText.length,
      bVirtual: true, bPseudo: false
    }]
  });
  const { aDom, fClose } = fRunBrowserScript( aData );
  try{
    const aDoc = aDom.window.document;
    aDoc.querySelector( '[role="tab"][data-kind="c"]' ).click();
    aDoc.querySelector(
      '.file-button[data-file-path="notes/widget.unknown"]'
    ).click();

    const eSource = aDoc.querySelector( "#source-file" );
    expect( eSource.classList.contains( "source-plain" )).toBe( true );
    expect( eSource.querySelectorAll( ".source-tag" )).toHaveLength( 1 );
    expect( eSource.textContent ).toContain( "{#s-pseudo1}" );
    expect( eSource.textContent ).toContain( "before virtual-range after" );
  } finally{
    fClose();
  }
});

// @proves s-77jgxd
/* {#ut-uqncjp} */ test( "full source uses extension formatting and displays unrecognized files as text", () => {
  const { aDom, fClose } = fRunBrowserScript( faData());
  try{
    const aDoc = aDom.window.document;
    const fSelectFile = ( sKind, sPath ) => {
      aDoc.querySelector( `[role="tab"][data-kind="${sKind}"]` ).click();
      aDoc.querySelector( `.file-button[data-file-path="${sPath}"]` ).click();
    };

    fSelectFile( "t", "test/widget.test.js" );
    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toBe( "test/widget.test.js" );
    expect( aDoc.querySelector( "#source-file" ).textContent )
      .toContain( "expect( 1 ).toBe( 1 )" );

    fSelectFile( "s", "specs/widget.md" );
    expect( aDoc.querySelector( "#source-file h1" ).textContent )
      .toBe( "Widget" );
    expect( aDoc.querySelector( "#source-file" ).textContent )
      .toContain( "<div>raw</div>" );
    expect( aDoc.querySelector( "#source-file div" )).toBeNull();

    fSelectFile( "c", "README" );
    expect( aDoc.querySelector( "#source-title" ).textContent ).toBe( "README" );
    expect( aDoc.querySelector( "#source-file" ).textContent )
      .toBe( "plain full file\nwith another line\n" );
  } finally{
    fClose();
  }
});
