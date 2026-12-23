"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );
const { fRunBrowserScript, fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const fsSlice = ( sStart, sEnd ) => sBrowserScript.slice(
  sBrowserScript.indexOf( sStart ), sBrowserScript.indexOf( sEnd )
);
const sSourceRender = fsSlice(
  "function fSourceTagControl(", "\n// @implements s-paybrj"
);
const sArtifactReferenceLabel = fsSlice(
  "const fsArtifactReferenceLabel = (", "\nconst fsTreeTagDisplay"
);
const nTagHelpersStart = sBrowserScript.indexOf( "function fAppendTaggedText(" );
const nNodeIdHelper = sBrowserScript.indexOf(
  "const fsNodeIdForArtifactReference =", nTagHelpersStart
);
const nTagHelpersEnd = sBrowserScript.indexOf(
  "\n// @implements s-paybrj", nNodeIdHelper
);
const sTagHelpers = sBrowserScript.slice( nTagHelpersStart, nTagHelpersEnd );
const sMarkdownRender = fsSlice(
  "function fMarkdownHeading(", "\nfunction fAppendHighlightedCode("
);
const sSnippetPart = fsSlice(
  "const fAppendSourceSnippetPart = (", "\n// @implements s-7buwlw"
);

const faSourceRender = ( document, sSelectedTagKey = null ) => {
  const aContext = {
    module: { exports: null },
    document,
    NodeFilter: document.defaultView.NodeFilter,
    maNode: new Map([
      [ "tu:ut-unit001", {} ], [ "tu:it-integ01", {} ]
    ]),
    sSelected: null,
    sSelectedTagKey,
    fApplyModuleTagColor: () => {},
    fsTagKey: ( sPath, aTag ) => sPath + ":" + aTag.nStart,
    fsTagPreview: () => "preview",
    fe: ( sTag, sText, sClass ) => {
      const eElement = document.createElement( sTag );
      if( sText !== null ){ eElement.textContent = sText;}
      if( sClass ){ eElement.className = sClass;}
      return eElement;
    },
    fAppendInlineMarkdown: ( eElement, sText ) => {
      eElement.textContent = sText;
    },
    fAppendHighlightedCode: ( eElement, sText ) => {
      aContext.vaHighlightedRange.push( sText );
      eElement.appendChild( document.createTextNode( sText ));
    },
    vaHighlightedRange: [],
    fSelectNode: () => {},
    fSelectTag: () => {}
  };
  fRunBrowserSnippet([
    sArtifactReferenceLabel, sSourceRender, sTagHelpers, sMarkdownRender,
    sSnippetPart
  ], aContext,
  "module.exports = { fRenderFullPlainSource, fRenderFullCodeSource, "
    + "fRenderFullMarkdownSource };");
  aContext.module.exports.vaHighlightedRange = aContext.vaHighlightedRange;
  return aContext.module.exports;
};

const faTaggedSource = () => {
  const sText = "/* {#ut-unit001} */\n/* {#it-integ01} */";
  const vaId = [ "ut-unit001", "it-integ01" ];
  return {
    sPath: "test/example.test.js",
    sText,
    vaTag: vaId.map(( sId ) => {
      const sToken = "#" + sId;
      const nStart = sText.indexOf( sToken );
      return {
        sToken,
        sNodeId: "tu:" + sId,
        nStart,
        nEnd: nStart + sToken.length,
        bVirtual: false,
        bPseudo: false
      };
    })
  };
};

// @proves s-5siv85
// @proves s-18beuw
/* {#ut-i87cs4} */ test( "full source views link unit and integration identities at their declarations", () => {
  const aDom = new JSDOM( "<!doctype html><html><body></body></html>" );
  const aRender = faSourceRender( aDom.window.document );
  [
    [ "plain", ( eTarget, aSource ) => aRender.fRenderFullPlainSource(
      eTarget, aSource
    ) ],
    [ "code", ( eTarget, aSource ) => aRender.fRenderFullCodeSource(
      eTarget, aSource, "javascript"
    ) ],
    [ "markdown", ( eTarget, aSource ) => aRender.fRenderFullMarkdownSource(
      eTarget, aSource
    ) ]
  ].forEach(([ sKind, fRender ]) => {
    const eSource = aDom.window.document.createElement( "div" );
    fRender( eSource, faTaggedSource());
    const vaLink = Array.from(
      eSource.querySelectorAll( "a.source-reference-tag" )
    );
    expect( vaLink.map(( eLink ) => eLink.textContent )).toEqual([
      "#ut-unit001", "#it-integ01"
    ]);
    expect( vaLink.map(( eLink ) => eLink.dataset.nodeId )).toEqual([
      "tu:ut-unit001", "tu:it-integ01"
    ]);
    expect( eSource.textContent ).toContain( "#ut-unit001" );
    expect( eSource.textContent ).toContain( "#it-integ01" );
    expect( sKind ).toMatch( /^(plain|code|markdown)$/ );
  });

  const aSource = faTaggedSource();
  const sCurrentTagKey = aSource.sPath + ":" + aSource.vaTag[ 0 ].nStart;
  const aCurrentRender = faSourceRender( aDom.window.document, sCurrentTagKey );
  const eCurrentSource = aDom.window.document.createElement( "div" );
  aCurrentRender.fRenderFullCodeSource( eCurrentSource, aSource, "javascript" );
  const eCurrent = eCurrentSource.querySelector( ".source-tag-current" );
  expect( eCurrent.textContent ).toBe( "#ut-unit001" );
  expect( eCurrent.getAttribute( "aria-current" )).toBe( "page" );
  expect( eCurrent.querySelector( "a.source-reference-tag" )).toBeNull();
  expect( eCurrentSource.querySelectorAll( "a.source-reference-tag" )).toHaveLength( 1 );

  const sEdgeText = 'const unit = "#ut-unit001";\n';
  const nValidStart = sEdgeText.indexOf( "#ut-unit001" );
  const nPseudoStart = sEdgeText.length;
  const aEdgeSource = {
    sPath: "src/edge.js",
    sText: sEdgeText,
    vaTag: [
      { sToken: "#ut-unit001", sNodeId: "tu:ut-unit001",
        nStart: nValidStart, nEnd: nValidStart + "#ut-unit001".length },
      { sToken: "#it-integ01", sNodeId: "tu:it-integ01",
        nStart: nValidStart + 1, nEnd: nValidStart + "#ut-unit001".length },
      { sToken: "#it-integ01", sNodeId: "tu:it-integ01",
        nStart: sEdgeText.length + 1, nEnd: sEdgeText.length + 2 },
      { sToken: "#it-integ01", sNodeId: "tu:it-integ01",
        nStart: 0, nEnd: 1, bVirtual: true },
      { sToken: "#it-integ01", sNodeId: "tu:it-integ01",
        nStart: nPseudoStart, nEnd: nPseudoStart, bVirtual: true, bPseudo: true }
    ]
  };
  [
    ( eTarget ) => aRender.fRenderFullPlainSource( eTarget, aEdgeSource ),
    ( eTarget ) => aRender.fRenderFullCodeSource( eTarget, aEdgeSource, "javascript" ),
    ( eTarget ) => aRender.fRenderFullMarkdownSource( eTarget, aEdgeSource )
  ].forEach(( fRender ) => {
    const eTarget = aDom.window.document.createElement( "div" );
    fRender( eTarget );
    expect( Array.from( eTarget.querySelectorAll( "a.source-reference-tag" ),
      ( eLink ) => eLink.textContent )).toEqual([ "#ut-unit001", "#it-integ01" ]);
    expect( eTarget.textContent ).toContain( 'const unit = "' );
    expect( eTarget.textContent ).toContain( '";' );
  });
  expect( aRender.vaHighlightedRange ).toContain( 'const unit = "' );
  expect( aRender.vaHighlightedRange ).toContain( '";\n' );
  aDom.window.close();

  const sPath = "test/example.test.js";
  const sText = "/* {#ut-unit001} */\ntest( 'unit', () => {} );\n"
    + "/* {#it-integ01} */\ntest( 'integration', () => {} );\n";
  const vaTag = [ "ut-unit001", "it-integ01" ].map(( sId ) => {
    const sToken = "#" + sId;
    const nStart = sText.indexOf( sToken );
    return { sNodeId: "tu:" + sId, nStart, nEnd: nStart + sToken.length,
      nSnippetStart: nStart, nSnippetEnd: sText.length, sToken,
      sSnippetText: sText.slice( nStart ), bPseudo: false };
  });
  const { aDom: aBrowser, fClose } = fRunBrowserScript({
    vaNode: [
      { id: "tu:ut-unit001", sType: "tu", sKey: "ut-unit001",
        sTestKind: "unit", sPath },
      { id: "tu:it-integ01", sType: "tu", sKey: "it-integ01",
        sTestKind: "integration", sPath }
    ],
    vaEdge: [], vaModule: [], vsUnassignedSpec: [], vaModuleProposal: [],
    bHasModuleReport: false, sModuleReportStatus: "",
    vaSource: [{ sPath, sText, vaKind: [ "t" ], vaNavigationGroup: [], vaTag }]
  });
  try{
    const aDoc = aBrowser.window.document;
    aDoc.querySelector( '#file-tabs [data-kind="t"]' ).click();
    aDoc.querySelector( '.file-button[data-file-path="' + sPath + '"]' ).click();
    const vaLink = Array.from(
      aDoc.querySelectorAll( "#source-file a.source-reference-tag" )
    );
    expect( vaLink.map(( eLink ) => eLink.textContent )).toEqual([
      "#ut-unit001", "#it-integ01"
    ]);
    expect( vaLink.map(( eLink ) => eLink.dataset.nodeId )).toEqual([
      "tu:ut-unit001", "tu:it-integ01"
    ]);
  }
  finally{ fClose(); }
});
