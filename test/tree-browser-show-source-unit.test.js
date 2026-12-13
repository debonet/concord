"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
);
const nStart = sBrowserScript.indexOf( "function fShowSource(" );
const nEnd = sBrowserScript.indexOf( "\n}\n\n// @implements", nStart ) + 2;
const sFunction = sBrowserScript.slice( nStart, nEnd );

const faHarness = () => {
  const aDom = new JSDOM( "<!doctype html><html><body></body></html>" );
  const document = aDom.window.document;
  const vaCalls = [];
  const aSource = {
    sPath: "test/widget.test.js",
    sText: "// @proves s-widget@1234567\n/* {#ut-widget} */ test( 'x', () => {} );\n",
    vaTag: []
  };
  const aMarkdown = {
    sPath: "specs/widget.md",
    sText: "# Widget\n\n{#s-widget} A contract.\n",
    vaTag: []
  };
  const eSourceTitle = document.createElement( "h1" );
  const eSourceLocation = document.createElement( "div" );
  const eSourceEmpty = document.createElement( "div" );
  const eNodeRelations = document.createElement( "section" );
  const eNodeRelationsList = document.createElement( "div" );
  const eSourceFile = document.createElement( "main" );
  let sSelectedLanguage = null;
  const aContext = {
    module: { exports: null },
    maSource: new Map([
      [ aSource.sPath, aSource ], [ aMarkdown.sPath, aMarkdown ]
    ]),
    eSourceTitle, eSourceLocation, eSourceEmpty, eNodeRelations,
    eNodeRelationsList, eSourceFile,
    document,
    fLanguageForSnippet: ( sPath ) => ({
      "test/widget.test.js": "javascript"
    })[ sPath ] || null,
    fRenderFullMarkdownSource: ( eParent, aInput ) => {
      vaCalls.push([ "markdown", aInput.sPath, aInput.sText ]);
      eParent.className = "markdown-snippet";
      eParent.textContent = aInput.sText;
    },
    fRenderFullCodeSource: ( eParent, aInput, sLanguage ) => {
      sSelectedLanguage = sLanguage;
      vaCalls.push([ "code", aInput.sPath, aInput.sText, sLanguage ]);
      eParent.className = "code-snippet";
      eParent.textContent = aInput.sText;
    },
    fRenderFullPlainSource: ( eParent, aInput ) => {
      vaCalls.push([ "plain", aInput.sPath, aInput.sText ]);
      eParent.className = "source-plain";
      eParent.textContent = aInput.sText;
    },
    fLinkifySourceReferences: ( eParent ) => {
      vaCalls.push([ "linkify", eParent.textContent ]);
    },
    fScrollToSourceLine: ( aInput, nLine ) => vaCalls.push([
      "scroll-line", aInput.sPath, nLine
    ])
  };
  vm.runInNewContext( sFunction + "\nmodule.exports = fShowSource;", aContext );
  return { aDom, aSource, aMarkdown, aContext, vaCalls, eSourceTitle,
    eSourceLocation, eSourceEmpty, eNodeRelations, eNodeRelationsList,
    eSourceFile, fShowSource: aContext.module.exports,
    fsSelectedLanguage: () => sSelectedLanguage };
};

// @proves s-77jgxd
// @proves s-xqmdu3
// @proves s-18beuw
// @proves s-po5x3x
// @proves s-4x7kpx
/* {#ut-uqncjp} */ test( "full source selects its formatter before linkifying complete test directives", () => {
  const a = faHarness();
  a.eSourceLocation.hidden = false;
  a.eSourceEmpty.hidden = false;
  a.eNodeRelations.hidden = false;
  a.eSourceFile.hidden = true;

  a.fShowSource( "test/widget.test.js" );

  expect( a.eSourceTitle.textContent ).toBe( "test/widget.test.js" );
  expect( a.eSourceLocation.hidden ).toBe( true );
  expect( a.eSourceLocation.childNodes ).toHaveLength( 0 );
  expect( a.eSourceEmpty.hidden ).toBe( true );
  expect( a.eNodeRelations.hidden ).toBe( true );
  expect( a.eNodeRelationsList.childNodes ).toHaveLength( 0 );
  expect( a.eSourceFile.hidden ).toBe( false );
  expect( a.eSourceFile.className ).toBe( "code-snippet" );
  expect( a.eSourceFile.textContent ).toBe( a.aSource.sText );
  expect( a.fsSelectedLanguage()).toBe( "javascript" );
  expect( a.vaCalls ).toEqual([
    [ "code", a.aSource.sPath, a.aSource.sText, "javascript" ],
    [ "linkify", a.aSource.sText ]
  ]);

  a.fShowSource( "specs/widget.md" );
  expect( a.eSourceFile.className ).toBe( "markdown-snippet" );
  expect( a.eSourceFile.textContent ).toBe( a.aMarkdown.sText );
  expect( a.vaCalls.slice( -2 )).toEqual([
    [ "markdown", a.aMarkdown.sPath, a.aMarkdown.sText ],
    [ "linkify", a.aMarkdown.sText ]
  ]);

  a.aContext.maSource.set( "README", {
    sPath: "README", sText: "plain full file", vaTag: []
  });
  a.fShowSource( "README" );
  expect( a.eSourceFile.className ).toBe( "source-plain" );
  expect( a.eSourceFile.textContent ).toBe( "plain full file" );
  a.fShowSource( "missing.js" );
  expect( a.vaCalls ).toHaveLength( 6 );
  aDomClose( a.aDom );
});

const aDomClose = ( aDom ) => aDom.window.close();
