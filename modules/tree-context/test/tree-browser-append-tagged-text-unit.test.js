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
  "function fAppendTaggedText( eParent, sText, aSource, aTag, nIndex, bCurrent ){"
);
const nEnd = sBrowserScript.indexOf( "\n}", nStart ) + 2;
const sFunction = sBrowserScript.slice( nStart, nEnd );
const nSnippetPartStart = sBrowserScript.indexOf(
  "const fAppendSourceSnippetPart = ("
);
const nSnippetPartEnd = sBrowserScript.indexOf( "\n};", nSnippetPartStart ) + 3;
const sSnippetPartFunction = sBrowserScript.slice(
  nSnippetPartStart, nSnippetPartEnd
);

// @proves s-paybrj
// @proves s-1uk931
// @proves s-5nelav
// @proves s-a26d95
/* {#ut-edo46o} */ test( "recognized artifact ids become separate links while the current id stays a label", () => {
  const aDom = new JSDOM( "<div id='source'></div>" );
  const aDocument = aDom.window.document;
  const eParent = aDocument.getElementById( "source" );
  const vaTokenNode = [
    [ "#m-origin", "m:m-origin" ],
    [ "s-target@1234567", "s:s-target" ],
    [ "#im-abcdef01", "impl:#im-abcdef01" ],
    [ "#tu-legacy1", "tu:tu-legacy1" ],
    [ "#ut-unit001", "tu:ut-unit001" ],
    [ "#it-integr1", "tu:it-integr1" ],
    [ "#g-guide01", "g:g-guide01" ],
    [ "#i-check01", "i:i-check01" ],
    [ "#p-pointer", "p:p-pointer" ],
    [ "#t-legacy1", "tu:t-legacy1" ],
    [ "#c-define1", "c:c-define1" ],
    [ "#s-current", "s:s-current" ]
  ];
  const maNode = new Map( vaTokenNode );
  const vaSelected = [];
  const vaLocalSelected = [];
  const aContext = {
    module: { exports: null },
    document: aDocument,
    fe: ( sTag, sText, sClass ) => {
      const eElement = aDocument.createElement( sTag );
      eElement.textContent = sText;
      if( sClass ){ eElement.className = sClass;}
      return eElement;
    },
    fsNodeIdForArtifactReference: ( sToken ) => maNode.get( sToken ) || null,
    fsArtifactReferenceLabel: ( sToken ) => (
      /^#?s-[a-z0-9]{6}@[a-f0-9]{7}$/.test( sToken )
        ? sToken.replace( /@[a-f0-9]{7}$/, "" ) : sToken
    ),
    fApplyModuleTagColor: () => {},
    fSelectTag: ( ...vaArgs ) => vaLocalSelected.push( vaArgs ),
    fSelectNode: ( sNodeId, aOptions ) => vaSelected.push([ sNodeId, aOptions ])
  };
  fRunBrowserSnippet(
    [ sFunction, sSnippetPartFunction ], aContext,
    "module.exports = fAppendTaggedText;"
  );
  const sText = "{#s-current <#m-origin,s-target@1234567,#im-abcdef01,"
    + "#tu-legacy1,#ut-unit001,#it-integr1,#g-guide01,#i-check01,"
    + "#p-pointer,#t-legacy1,#c-define1,#g-missing}";
  const aTag = { sNodeId: "s:s-current", sToken: "#s-current" };

  aContext.module.exports( eParent, sText, {}, aTag, 6, true );

  expect( eParent.textContent ).toBe(
    sText.replace( "s-target@1234567", "s-target" )
  );
  const eLink = Array.from( eParent.querySelectorAll( "a" ));
  expect( eLink.map(( e ) => e.textContent )).toEqual(
    vaTokenNode.slice( 0, -1 ).map(([ sToken ]) => (
      sToken.replace( /^(#?)s-([a-z0-9]{6})@[a-f0-9]{7}$/, "$1s-$2" )
    ))
  );
  expect( eLink.map(( e ) => e.dataset.nodeId )).toEqual(
    vaTokenNode.slice( 0, -1 ).map(([, sNodeId ]) => sNodeId )
  );
  expect( eParent.querySelector( "a a" )).toBeNull();
  expect( eParent.querySelector( '[aria-current="page"]' )).toMatchObject({
    tagName: "SPAN", textContent: "#s-current"
  });
  expect( Array.from( eParent.querySelectorAll( "span.tag" )).map(( e ) => e.textContent ))
    .toEqual([ "#s-current", "#g-missing" ]);

  eLink[ 1 ].click();
  expect( vaSelected ).toEqual([[ "s:s-target", { bPushHistory: true } ]]);
  const eNonCurrent = aDocument.createElement( "div" );
  const aSource = { sPath: "src/example.js" };
  const aLocalTag = { sToken: "#im-example" };
  aContext.module.exports( eNonCurrent, "plain text", aSource, aLocalTag, 4, false );
  const eLocalLink = eNonCurrent.querySelector( "a.source-tag-local" );
  expect( eLocalLink.textContent ).toBe( "plain text" );
  expect( eLocalLink.getAttribute( "href" )).toBe( "#source-snippet-4" );
  eLocalLink.click();
  expect( vaLocalSelected ).toEqual([[ aSource, aLocalTag, {
    bPushHistory: true, bFromSource: true
  }]]);
  aDom.window.close();
});
