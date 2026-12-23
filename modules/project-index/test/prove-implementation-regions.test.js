"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );

const { sPathConcord: sPathScript, fzCleanCache,
  fWriteConcord } = require(
  "../../../test/concord-fixture.js"
);

const sDirRepo = path.join( __dirname, "../../.." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "prove-concord-line-types-" + process.pid
);

const fsWithTestIds = ( sPath, sBody ) => {
  if( !/^test\/.*\.test\.js$/.test( sPath )){ return sBody;}
  const sPrefix = crypto.createHash( "sha1" ).update( sPath ).digest( "hex" )
    .slice( 0, 3 );
  let nId = 0;
  return sBody.split( "\n" ).map(( sLine ) => sLine.replace(
    /^(\s*)(?=(?:test|it)\s*\()/g,
    ( sMatch ) => {
      if( /\{#(?:ut|it)-[a-z0-9]{6}\}/.test( sLine )){ return sMatch;}
      nId++;
      return sMatch + `/* {#it-${sPrefix}${nId.toString( 36 ).padStart( 3, "0" )}} */ `;
    }
  )).join( "\n" );
};

const fWriteTree = ( asBodyForPath ) => {
  fs.rmSync( sDirFixture, { recursive : true, force : true });
  fWriteConcord( sDirFixture );
  Object.entries( asBodyForPath ).forEach(( [ sPathRel, sBody ] ) => {
    const sPath = path.join( sDirFixture, sPathRel );
    fs.mkdirSync( path.dirname( sPath ), { recursive : true });
    fs.writeFileSync( sPath, fsWithTestIds( sPathRel, sBody ));
  });
};

const faRun = ( vsArg ) => {
  fzCleanCache( sDirFixture );
  const aResult = spawnSync(
    process.execPath,
    [ sPathScript ].concat( vsArg),
    { cwd : sDirFixture, encoding : "utf8", maxBuffer : 64 * 1024 * 1024 }
  );
  return {
    cExit : aResult.status,
    sOut : aResult.stdout + aResult.stderr,
    sStdout : aResult.stdout,
    sStderr : aResult.stderr
  };
};

const fsSpec = ( sTitle, vsBody ) => (
  [ "# " + sTitle, "", "## API", "" ].concat( vsBody, [ "" ]).join( "\n" )
);

const fvsLineInSection = ( sOut, sTitle ) => {
  const vsLine = sOut.split( "\n" );
  const nStart = vsLine.findIndex(( sLine ) => sLine.startsWith( sTitle ));
  if( nStart < 0 ){ return null;}
  const nEnd = vsLine.findIndex(( sLine, n ) => (
    n > nStart && !sLine.startsWith( "  " )
  ));
  return vsLine.slice( nStart + 1, nEnd ).map(( sLine ) => sLine.trim());
};

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive : true, force : true });
});

const fsHashText = ( sText ) => require( "crypto" ).createHash( "sha1" )
  .update( sText, "utf8" ).digest( "hex" ).slice( 0, 7 );

const sTextMisplaced = "A rule an implementation file carries out.";
const sHashMisplaced = fsHashText( sTextMisplaced );

const fWriteMisplaced = ( asBody, vsLineExtra = [], sTestIdentity = "ut-mpl001" ) => fWriteTree({
  "specs/a.md": fsSpec( "A", [
    "* {#s-mpl001} " + sTextMisplaced
  ].concat( vsLineExtra )).replace( "\n\n", "\n\nStatement ids: complete\n\n" ),
  "test/a.test.js": [
    "// @spec specs/a.md",
    "// @proves s-mpl001@" + sHashMisplaced,
    `/* {#${sTestIdentity}} */ test( "proves it", () => {});`,
    ""
  ].join( "\n" ),
  ...asBody
});

const fvsMisplaced = ( aRun ) => (
  fvsLineInSection(
    aRun.sStdout, "malformed, unresolved or stale code references"
  ) || []
);

const sNoImplementation = /with no implementation link \(1\):\n\s+specs\/a\.md:\d+ {2}s-mpl001/;

// @proves s-fbqdbv
// @proves s-lm68rf
// @proves s-dkjdl0
describe( "concord-line-types: a code reference outside the header", () => {
  /* {#ut-u9c5o4} */ test( "a mid-file @implements opens a source region, PAIRED with the "
    + "same reference in the header, which applies file-wide", () => {
    const sRef = "// @implements s-mpl001@" + sHashMisplaced;
    fWriteMisplaced({
      "src/a.js": [
        "// @tested-by test/a.test.js", "const a = 1;", sRef,
        "const b = 2;", ""
      ].join( "\n" )
    });
    const aRun = faRun([ "diagnostics" ]);
    expect( fvsMisplaced( aRun )).toEqual( [] );
    expect( aRun.sStdout ).not.toMatch( sNoImplementation );
    expect( faRun([ "query", "--sid", "s-mpl001" ]).sStdout )
      .toContain( "src/a.js:3  lines 4-4" );
    fWriteMisplaced({
      "src/a.js": [
        "// @tested-by test/a.test.js", sRef, "const a = 1;", ""
      ].join( "\n" )
    });
    const aControl = faRun([ "diagnostics" ]);
    expect( fvsMisplaced( aControl )).toEqual([]);
    expect( aControl.sStdout ).not.toMatch( sNoImplementation );
  });

});

// @proves s-0hg5qn
/* {#ut-urvldx} */ test( "a #! first line of a JavaScript file is part of the header, and "
  + "@implements after code opens a source region", () => {
  const sRef = "// @implements s-mpl001@" + sHashMisplaced;
  fWriteMisplaced({
    "src/a.js": [
      "#!/usr/bin/env node", "// @tested-by test/a.test.js", sRef,
      "const a = 1;", ""
    ].join( "\n" )
  });
  const aRun = faRun([ "diagnostics" ]);
  expect( fvsMisplaced( aRun )).toEqual([]);
  expect( aRun.sStdout ).not.toMatch( sNoImplementation );
  fWriteMisplaced({
    "src/a.js": [
      "#!/usr/bin/env node", "const a = 1;", sRef, "const b = 2;", ""
    ].join( "\n" )
  });
  expect( fvsMisplaced( faRun([ "diagnostics" ]))).toEqual( [] );
  expect( faRun([ "query", "--sid", "s-mpl001" ]).sStdout )
    .toContain( "src/a.js:3  lines 4-4" );
});
