"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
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
      eElement.appendChild( document.createTextNode( sText ));
    },
    fSelectNode: () => {},
    fSelectTag: () => {}
  };
  vm.runInNewContext([
    sArtifactReferenceLabel, sSourceRender, sTagHelpers, sMarkdownRender,
    sSnippetPart,
    "module.exports = { fRenderFullPlainSource, fRenderFullCodeSource, "
      + "fRenderFullMarkdownSource };"
  ].join( "\n" ), aContext );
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
  aDom.window.close();
});
