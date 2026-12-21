"use strict";

const { fRunBrowserSnippet } = require( "./tree-browser-runner.js" );

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf(
  "function fLinkifySourceReferences( eSource ){"
);
const nEnd = sBrowserScript.indexOf( "\n}", nStart ) + 2;
const sFunction = sBrowserScript.slice( nStart, nEnd );
const nLabelStart = sBrowserScript.indexOf(
  "const fsArtifactReferenceLabel = ( sToken ) => ("
);
const nLabelEnd = sBrowserScript.indexOf( "\n);", nLabelStart ) + 3;
const sLabelHelper = sBrowserScript.slice( nLabelStart, nLabelEnd );
const nNodeIdStart = sBrowserScript.indexOf(
  "const fsNodeIdForArtifactReference = ( sToken ) => {"
);
const nNodeIdEnd = sBrowserScript.indexOf( "\n};", nNodeIdStart ) + 3;
const sNodeIdHelper = sBrowserScript.slice( nNodeIdStart, nNodeIdEnd );

// @proves s-paybrj
// @proves s-1uk931
// @proves s-5nelav
// @proves s-a26d95
// @proves s-g2v9c4
/* {#ut-haoj4t} */ test( "source references link without nesting and keep the selected id inert", () => {
  const aDom = new JSDOM( [
    "<div id='source'>",
    "<p>{#s-current &lt;m-related@1234567 and s-old001@7654321}</p>",
    "<a href='#existing'>m-related@1234567</a>",
    "<p>unknown01 and s-missing@1234567 stay plain text</p>",
    "<span class='source-tag'>{#s-current}</span>",
    "</div>"
  ].join( "" ));
  const eSource = aDom.window.document.getElementById( "source" );
  const vaSelected = [];
  const aContext = {
    module: { exports: null },
    document: aDom.window.document,
    NodeFilter: aDom.window.NodeFilter,
    sSelected: "s:s-current",
    fsNodeIdForArtifactReference: ( sToken ) => ({
      "s-current": "s:s-current",
      "m-related": "m:m-related",
      "s-old001": "s:s-old001"
    })[ sToken.replace( /^#/, "" ).split( "@" )[ 0 ]] || null,
    fsArtifactReferenceLabel: ( sToken ) => ({
      "#s-current": "#s-current",
      "m-related@1234567": "m-related@1234567",
      "s-old001@7654321": "s-old001"
    })[ sToken ],
    fe: ( sTag, sText, sClass ) => {
      const eElement = aDom.window.document.createElement( sTag );
      eElement.textContent = sText;
      eElement.className = sClass;
      return eElement;
    },
    fApplyModuleTagColor: () => {},
    fSelectNode: ( ...vaArgs ) => vaSelected.push( vaArgs )
  };
  fRunBrowserSnippet(
    sFunction + "\nmodule.exports = fLinkifySourceReferences;", aContext
  );

  aContext.module.exports( eSource );

  const eCurrent = eSource.querySelector( "p span.source-reference-tag" );
  const eRelated = eSource.querySelector( "p a.source-reference-tag" );
  const eSpecification = Array.from(
    eSource.querySelectorAll( "p a.source-reference-tag" )
  ).find(( eLink ) => eLink.dataset.nodeId === "s:s-old001" );
  expect( eCurrent.textContent ).toBe( "#s-current" );
  expect( eCurrent.getAttribute( "aria-current" )).toBe( "page" );
  expect( eCurrent.hasAttribute( "href" )).toBe( false );
  expect( eRelated.textContent ).toBe( "m-related@1234567" );
  expect( eRelated.dataset.nodeId ).toBe( "m:m-related" );
  expect( eRelated.getAttribute( "href" )).toBe(
    "#node=m%3Am-related"
  );
  expect( eSpecification.textContent ).toBe( "s-old001" );
  expect( eSpecification.getAttribute( "href" )).toBe( "#node=s%3As-old001" );
  expect( eSource.textContent ).toBe(
    "{#s-current <m-related@1234567 and s-old001}"
      + "m-related@1234567unknown01 and s-missing@1234567 stay plain text"
      + "{#s-current}"
  );
  expect( eSource.querySelector( "a a, a .source-reference-tag, .source-tag a" ) )
    .toBeNull();
  expect( eSource.querySelector( "a[href='#existing']" ).textContent )
    .toBe( "m-related@1234567" );
  expect( eSource.querySelectorAll( "p .source-reference-tag" ) ).toHaveLength( 3 );
  expect( eSource.querySelectorAll( ".source-tag .source-reference-tag" ) )
    .toHaveLength( 0 );
  expect( eSource.querySelectorAll( "p" )[ 1 ].textContent )
    .toBe( "unknown01 and s-missing@1234567 stay plain text" );

  eRelated.click();
  expect( vaSelected ).toEqual([[ "m:m-related", { bPushHistory: true }]]);

  const maIndexedNode = new Map([
    [ "impl:#im-code01", {} ], [ "tu:ut-unit001", {} ], [ "tu:it-test01", {} ],
    [ "m:m-motive1", {} ], [ "s:s-spec001", {} ], [ "g:g-guide01", {} ],
    [ "i:i-check01", {} ], [ "tu:t-test001", {} ], [ "c:c-const01", {} ]
  ]);
  const aReferenceContext = { module: { exports: null }, maNode: maIndexedNode };
  fRunBrowserSnippet(
    sNodeIdHelper + "\nmodule.exports = fsNodeIdForArtifactReference;",
    aReferenceContext
  );
  const fNodeId = aReferenceContext.module.exports;
  expect( fNodeId( "#im-code01" )).toBe( "impl:#im-code01" );
  expect( fNodeId( "#ut-unit001" )).toBe( "tu:ut-unit001" );
  expect( fNodeId( "#it-test01" )).toBe( "tu:it-test01" );
  expect( fNodeId( "#m-motive1" )).toBe( "m:m-motive1" );
  expect( fNodeId( "s-spec001@1234567" )).toBe( "s:s-spec001" );
  expect( fNodeId( "#g-guide01" )).toBe( "g:g-guide01" );
  expect( fNodeId( "#i-check01" )).toBe( "i:i-check01" );
  expect( fNodeId( "#t-test001" )).toBe( "tu:t-test001" );
  expect( fNodeId( "#c-const01" )).toBe( "c:c-const01" );
  expect( fNodeId( "#unknown01" )).toBeNull();
  expect( fNodeId( "#m-missing1" )).toBeNull();
  aDom.window.close();
});

// @proves s-a26d95
// @proves s-g2v9c4
/* {#ut-c90stt} */ test( "stamped specification references display as bare ids", () => {
  const aContext = { module: { exports: null } };
  fRunBrowserSnippet(
    sLabelHelper + "\nmodule.exports = fsArtifactReferenceLabel;", aContext
  );
  const fLabel = aContext.module.exports;

  expect( fLabel( "s-abcdef@1234567" )).toBe( "s-abcdef" );
  expect( fLabel( "#s-abcdef@1234567" )).toBe( "#s-abcdef" );
  expect( fLabel( "m-abcdef" )).toBe( "m-abcdef" );
  expect( fLabel( "s-abcdef" )).toBe( "s-abcdef" );
  expect( fLabel( "s-abcde@1234567" )).toBe( "s-abcde@1234567" );
  expect( fLabel( "s-abcdef@123456" )).toBe( "s-abcdef@123456" );
  expect( fLabel( "s-abcdef@12345678" )).toBe( "s-abcdef@12345678" );
  expect( fLabel( "s-abcdef@123456A" )).toBe( "s-abcdef@123456A" );
  expect( fLabel( "m-abcdef@1234567" )).toBe( "m-abcdef@1234567" );
});
