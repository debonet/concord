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
  vaSource: [ "src/first.js", "src/second.js" ].map(( sPath ) => ({
    sPath,
    sText: `export const source = "${sPath}";\n`,
    vaKind: [ "c" ],
    vaTag: [],
    vaNavigationGroup: []
  }))
});

// @proves s-4ke08t
// @proves s-po5x3x
// @proves s-p7cquo
/* {#ut-o5iofw} */ test( "file selection expands one row and displays its full source", () => {
  const { aDom, fClose } = fRunBrowserScript( faData());
  try{
    const aDoc = aDom.window.document;
    aDoc.querySelector( '[role="tab"][data-kind="c"]' ).click();
    const fFile = ( sPath ) => aDoc.querySelector(
      `.file-button[data-file-path="${sPath}"]`
    );

    fFile( "src/first.js" ).click();
    expect( fFile( "src/first.js" ).getAttribute( "aria-expanded" ))
      .toBe( "true" );
    expect( fFile( "src/first.js" ).getAttribute( "aria-current" ))
      .toBe( "true" );
    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toBe( "src/first.js" );
    expect( aDoc.querySelector( "#source-file" ).textContent )
      .toContain( 'export const source = "src/first.js";' );

    fFile( "src/second.js" ).click();
    expect( fFile( "src/first.js" ).getAttribute( "aria-expanded" ))
      .toBe( "false" );
    expect( fFile( "src/second.js" ).getAttribute( "aria-expanded" ))
      .toBe( "true" );
    expect( fFile( "src/second.js" ).getAttribute( "aria-current" ))
      .toBe( "true" );
    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toBe( "src/second.js" );
    expect( aDoc.querySelector( "#source-file" ).textContent )
      .toContain( 'export const source = "src/second.js";' );
  } finally{
    fClose();
  }

  const aLinked = fRunBrowserScript({
    vaNode: [
      { id: "m:m-root", sType: "m", sKey: "m-root",
        sPath: "intent/tree.md", sText: "Keep the tree usable.", nLine: 1 },
      { id: "s:s-root", sType: "s", sKey: "s-root",
        sPath: "specs/tree.md", sText: "Show linked artifacts.", nLine: 1 }
    ],
    vaEdge: [{ sFrom: "s:s-root", sTo: "m:m-root",
      sRelation: "derived from" }],
    vaModule: [], vsUnassignedSpec: [], vaModuleProposal: [],
    bHasModuleReport: true, sModuleReportStatus: "",
    vaSource: [
      { sPath: "intent/tree.md", sText: "{#m-root} Keep the tree usable.\n",
        vaKind: [ "m" ], vaNavigationGroup: [],
        vaTag: [{ sNodeId: "m:m-root", nStart: 0, nEnd: 8,
          nSnippetStart: 0, nSnippetEnd: 31, sToken: "{#m-root}" }] },
      { sPath: "specs/tree.md", sText: "{#s-root} Show linked artifacts.\n",
        vaKind: [ "s" ], vaNavigationGroup: [],
        vaTag: [{ sNodeId: "s:s-root", nStart: 0, nEnd: 8,
          nSnippetStart: 0, nSnippetEnd: 33, sToken: "{#s-root}" }] }
    ]
  });
  try{
    const aDoc = aLinked.aDom.window.document;
    aDoc.querySelector( '#tab-m' ).click();
    aDoc.querySelector( '.file-button[data-file-path="intent/tree.md"]' )
      .click();
    aDoc.querySelector( ".tag-button" ).click();
    aDoc.querySelector( '#node-relations a[href="#node=s%3As-root"]' ).click();
    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toBe( "#s-root" );
    expect( aDoc.querySelector( '#tab-modules' ).getAttribute( "aria-selected" ))
      .toBe( "true" );
    expect( aLinked.aDom.window.history.state.sNodeId ).toBe( "s:s-root" );
  } finally{
    aLinked.fClose();
  }
});

// @proves s-h4734p
// @proves s-9o22fp
/* {#ut-5vzwqv} */ test( "following a relationship to a spec file renders its context and keeps the preferred spec tab", () => {
  const aData = faData();
  aData.vaNode = [
    { id: "m:m-root", sType: "m", sKey: "m-root",
      sPath: "intent/root.md", sText: "Keep the tree clear.",
      sLabel: "#m-root" },
    { id: "s:s-parent", sType: "s", sKey: "s-parent",
      sPath: "specs/parent.md", sText: "Parent requirement.",
      sLabel: "#s-parent" },
    { id: "s:s-file", sType: "s", sKey: "s-file",
      sPath: "specs/target.md", sSourcePath: "specs/target.md",
      sText: "Target requirement.", sLabel: "#s-file" }
  ];
  aData.vaEdge = [
    { sFrom: "s:s-parent", sTo: "m:m-root", sRelation: "derived from" },
    { sFrom: "s:s-file", sTo: "s:s-parent", sRelation: "derived from" }
  ];
  aData.vaSource = [
    { sPath: "intent/root.md", sText: "{#m-root} Keep the tree clear.\n",
      vaKind: [ "m" ], vaNavigationGroup: [],
      vaTag: [{ sNodeId: "m:m-root", nStart: 0, nEnd: 8,
        nSnippetStart: 0, nSnippetEnd: 31, sToken: "{#m-root}" }] },
    { sPath: "specs/parent.md", sText: "{#s-parent} Parent requirement.\n",
      vaKind: [ "s" ], vaNavigationGroup: [],
      vaTag: [{ sNodeId: "s:s-parent", nStart: 0, nEnd: 11,
        nSnippetStart: 0, nSnippetEnd: 32, sToken: "{#s-parent}" }] },
    { sPath: "specs/target.md", sText: "# Target\n\nTarget requirement.\n",
      vaKind: [ "s" ], vaNavigationGroup: [], vaTag: [] }
  ];
  const { aDom, fClose } = fRunBrowserScript( aData );
  try{
    const aDoc = aDom.window.document;
    aDoc.querySelector( '#tab-s' ).click();
    aDoc.querySelector( '#tab-m' ).click();
    aDoc.querySelector( '.file-button[data-file-path="intent/root.md"]' )
      .click();
    aDoc.querySelector( ".tag-button" ).click();
    aDoc.querySelector( '#node-relations a[href="#node=s%3As-parent"]' )
      .click();
    aDoc.querySelector( '#node-relations a[href="#node=s%3As-file"]' )
      .click();

    expect( aDoc.querySelector( '#tab-s' ).getAttribute( "aria-selected" ))
      .toBe( "true" );
    expect( aDoc.querySelector( "#source-title" ).textContent )
      .toBe( "specs/target.md" );
    expect( aDoc.querySelector( "#source-file" ).textContent )
      .toContain( "Target requirement." );
    expect( aDoc.querySelector( "#breadcrumbs" ).textContent )
      .toContain( "#s-file" );
    expect( aDoc.querySelector( "#context-path" ).hidden ).toBe( false );
    expect( aDoc.querySelector( "#context-path" ).textContent )
      .toContain( "Parent requirement." );
    expect( aDom.window.history.state.sTab ).toBe( "s" );
    expect( aDom.window.history.state.sNodeId ).toBe( "s:s-file" );
    expect( aDom.window.history.state.vaBreadcrumb )
      .toEqual([ "m:m-root", "s:s-parent", "s:s-file" ]);
  } finally{
    fClose();
  }
});
