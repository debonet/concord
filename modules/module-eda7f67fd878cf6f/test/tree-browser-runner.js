"use strict";

const { JSDOM } = require( "jsdom" );
const fs = require( "fs" );
const vm = require( "vm" );
const path = require( "path" );
const { fsTreePage } = require( "../scripts/tree.js" );
const babel = require( "@babel/core" );
const fIstanbul = require( "babel-plugin-istanbul" );
const { fsWithoutGeneratedLeadingLine } = require(
  "../../module-df1928771e9f36ba/scripts/tree-browser-source-lines.js"
);

const fRunBrowserScript = ( aData, { fBeforeLoad = () => {} } = {}) => {
  const sBrowserPath = path.join( __dirname, "../scripts/tree-browser.js" );
  const sHtml = fsTreePage( aData );
  const aDom = new JSDOM( sHtml, {
    url: "https://tree.test/",
    runScripts: "outside-only"
  });
  fBeforeLoad( aDom.window );
  const sScript = aDom.window.document.querySelector(
    'script:not([type="application/json"])'
  ).textContent;
  const sMappedScript = fsWithoutGeneratedLeadingLine( sScript );
  const sInstrumented = babel.transformSync( sMappedScript, {
    filename: sBrowserPath,
    babelrc: false,
    configFile: false,
    plugins: [ fIstanbul ]
  }).code;
  // JSDOM's window lives in another VM context. Passing the Jest coverage
  // object through the wrapper does not reliably mutate the original object,
  // so collect locally and merge after the browser script has run.
  aDom.window.__coverage__ = {};
  new vm.Script( sInstrumented, { filename: sBrowserPath })
    .runInContext( aDom.getInternalVMContext());
  let bCoverageFlushed = false;
  const fFlushCoverage = () => {
    if( bCoverageFlushed ){ return; }
    bCoverageFlushed = true;
    fMergeBrowserStatementCoverage( sBrowserPath,
      aDom.window.__coverage__[ sBrowserPath ]);
  };
  if( globalThis.__concordCoverageRegisterDynamicSource ){
    globalThis.__concordCoverageRegisterDynamicSource( sBrowserPath,
      fFlushCoverage );
  }
  else{ fFlushCoverage(); }
  return { aDom, fFlushCoverage, fClose: () => {
    fFlushCoverage();
    aDom.window.close();
  }};
};

const fMergeBrowserStatementCoverage = ( sBrowserPath, aSnippetCoverage ) => {
  const aGlobalCoverage = globalThis.__coverage__?.[ sBrowserPath ];
  if( !globalThis.__coverage__ || !aSnippetCoverage ){ return; }
  if( !aGlobalCoverage ){
    globalThis.__coverage__[ sBrowserPath ] = aSnippetCoverage;
    return;
  }
  const maTargetKey = new Map( Object.entries( aGlobalCoverage.statementMap )
    .map(([ sKey, aLocation ]) => [ JSON.stringify( aLocation ), sKey ]));
  let nNextKey = Math.max( -1,
    ...Object.keys( aGlobalCoverage.s ).map( Number )) + 1;
  Object.entries( aSnippetCoverage.statementMap ).forEach(([ sKey, aLocation ]) => {
    const sLocation = JSON.stringify( aLocation );
    let sTargetKey = maTargetKey.get( sLocation );
    if( sTargetKey === undefined ){
      sTargetKey = String( nNextKey ++ );
      aGlobalCoverage.statementMap[ sTargetKey ] = aLocation;
      aGlobalCoverage.s[ sTargetKey ] = 0;
      maTargetKey.set( sLocation, sTargetKey );
    }
    aGlobalCoverage.s[ sTargetKey ] += aSnippetCoverage.s[ sKey ] || 0;
  });
};

const fInstrumentBrowserSnippet = ( sCode, aContext, aOptions ) => {
  const sSource = fs.readFileSync(
    path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
  );
  const vaSourceLine = sSource.split( "\n" );
  const vaCodeLine = Array( vaSourceLine.length ).fill( "" );
  const vaAppend = [];
  let nSourceCursor = 0;
  let bMatched = false;
  sCode.split( "\n" ).forEach(( sLine ) => {
    if( sLine.trim() === "" ){ return; }
    let nFound = -1;
    for( let nLine = nSourceCursor; nLine < vaSourceLine.length; nLine ++ ){
      if( vaSourceLine[ nLine ] === sLine ){
        nFound = nLine;
        break;
      }
    }
    if( nFound >= 0 ){
      bMatched = true;
      vaCodeLine[ nFound ] = sLine;
      nSourceCursor = nFound + 1;
    }
    else if( /^module\.exports\s*=/.test( sLine ) ){
      vaAppend.push( sLine );
    }
    else{
      throw new Error( "tree browser test code is not a source snippet" );
    }
  });
  if( !bMatched ){ return false; }
  const sBrowserPath = path.join( __dirname, "../scripts/tree-browser.js" );
  const sPaddedCode = vaCodeLine.join( "\n" ) + "\n" + vaAppend.join( "\n" );
  const sInstrumented = babel.transformSync( sPaddedCode, {
    filename: sBrowserPath,
    babelrc: false,
    configFile: false,
    plugins: [ fIstanbul ]
  }).code;
  aContext.__coverage__ = {};
  const xResult = new vm.Script( sInstrumented, { filename: sBrowserPath })
    .runInNewContext( aContext, aOptions );
  let bCoverageFlushed = false;
  const fFlushCoverage = () => {
    if( bCoverageFlushed ){ return; }
    bCoverageFlushed = true;
    fMergeBrowserStatementCoverage( sBrowserPath,
      aContext.__coverage__[ sBrowserPath ]);
  };
  if( globalThis.__concordCoverageRegisterDynamicSource ){
    globalThis.__concordCoverageRegisterDynamicSource( sBrowserPath,
      fFlushCoverage );
  }
  else{ fFlushCoverage(); }
  return xResult;
};

const fRunBrowserSnippet = ( vaSnippet, aContext, sAppend = "" ) => {
  const vaPart = Array.isArray( vaSnippet ) ? vaSnippet.slice() : [ vaSnippet ];
  if( Array.isArray( vaSnippet ) ){
    const sSource = fs.readFileSync(
      path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
    );
    vaPart.sort(( sA, sB ) => sSource.indexOf( sA ) - sSource.indexOf( sB ));
  }
  const sCode = vaPart.join( "\n" ) + "\n" + sAppend;
  if( fInstrumentBrowserSnippet( sCode, aContext ) === false ){
    throw new Error( "tree browser test snippet is not in its source file" );
  }
};

const fRunOriginalInNewContext = vm.runInNewContext;
vm.runInNewContext = ( sCode, aContext, aOptions ) => {
  if( typeof sCode === "string" ){
    try{
      const vaSourceLine = fs.readFileSync(
        path.join( __dirname, "../scripts/tree-browser.js" ), "utf8"
      ).split( "\n" );
      const bHasSourceLine = sCode.split( "\n" ).some(( sLine ) =>
        sLine.trim() && vaSourceLine.includes( sLine )
      );
      if( bHasSourceLine ){
        return fInstrumentBrowserSnippet( sCode, aContext, aOptions );
      }
    }
    catch( aError ){
      if( aError.message !== "tree browser test code is not a source snippet" ){
        throw aError;
      }
    }
  }
  return fRunOriginalInNewContext( sCode, aContext, aOptions );
};

module.exports = { fRunBrowserScript, fRunBrowserSnippet };
