"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );

const { sPathConcord: sPathScript, faCanonicalMapArgs, fzCleanMapCache,
  fsCanonicalMapOutput, fWriteConcord } = require(
  "./concord-fixture.js"
);

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "prove-spec-map-line-types-" + process.pid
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
  fzCleanMapCache( sDirFixture );
  const aResult = spawnSync(
    process.execPath,
    [ sPathScript ].concat( faCanonicalMapArgs( vsArg )),
    { cwd : sDirFixture, encoding : "utf8", maxBuffer : 64 * 1024 * 1024 }
  );
  return {
    cExit : aResult.status,
    sOut : fsCanonicalMapOutput( vsArg, aResult.stdout + aResult.stderr ),
    sStdout : fsCanonicalMapOutput( vsArg, aResult.stdout ),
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

describe( "spec-map-line-types the guidance query for one audience", () => {
  const fWriteGuidance = () => fWriteTree({
    "specs/g.md": fsSpec( "G", [
      "* {#g-gaaa01 for=fixer} Write   plain",
      "  code in the fixer's way.",
      "* {#g-gaaa02 for=architect} Spec only the boundary.",
      "* {#g-gaaa03 for=fixer,architect} Both read this."
    ])
  });

  // @proves s-zi228u
  /* {#ut-tyqgok} */ test( "--guidance --for prints only the lines whose audience holds the "
    + "label, each with its whole normalised text; PAIRED with plain "
    + "--guidance, which lists every line", () => {
    fWriteGuidance();
    const aRun = faRun( [ "--guidance", "--for", "fixer" ]);
    expect( aRun.cExit ).toBe( 0 );
    expect( aRun.sStdout ).toMatch( /g-gaaa01/ );
    expect( aRun.sStdout ).toMatch( /g-gaaa03/ );
    expect( aRun.sStdout ).not.toMatch( /g-gaaa02/ );
    expect( aRun.sStdout ).toContain( "Write plain code in the fixer's way." );
    expect( aRun.sStdout ).toContain( "Both read this." );
    expect( faRun( [ "--guidance" ]).sStdout ).toMatch( /g-gaaa02/ );
  });

  // @proves s-prcyne
  /* {#ut-756cm3} */ test( "--guidance --for prints no reference line under a selected line; "
    + "PAIRED with plain --guidance, which keeps its reference lines", () => {
    fWriteTree({
      "specs/g.md": fsSpec( "G", [
        "* {#g-gaaa01 for=fixer} Write plain code."
      ]),
      "src/x.js": "// @follows g-gaaa01@0000000\nconst x = 1;\n"
    });
    const aPlain = faRun( [ "--guidance" ]);
    expect( aPlain.sStdout ).toMatch( /\n    .*src\/x\.js/ );
    const aFor = faRun( [ "--guidance", "--for", "fixer" ]);
    expect( aFor.cExit ).toBe( 0 );
    expect( aFor.sStdout ).toMatch( /g-gaaa01/ );
    expect( aFor.sStdout ).not.toMatch( /x\.js/ );
    expect( aFor.sStdout ).not.toMatch( /stale/ );
    expect( aFor.sStdout ).not.toMatch( /^ {4}/m );
  });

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
describe( "spec-map-line-types: a code reference outside the header", () => {
  /* {#ut-u9c5o4} */ test( "a mid-file @implements opens a source region, PAIRED with the "
    + "same reference in the header, which applies file-wide", () => {
    const sRef = "// @implements s-mpl001@" + sHashMisplaced;
    fWriteMisplaced({
      "src/a.js": [
        "// @tested-by test/a.test.js", "const a = 1;", sRef,
        "const b = 2;", ""
      ].join( "\n" )
    });
    const aRun = faRun([]);
    expect( fvsMisplaced( aRun )).toEqual( [] );
    expect( aRun.sStdout ).not.toMatch( sNoImplementation );
    expect( faRun([ "--sid", "s-mpl001" ]).sStdout )
      .toContain( "src/a.js:3  lines 4-4" );
    fWriteMisplaced({
      "src/a.js": [
        "// @tested-by test/a.test.js", sRef, "const a = 1;", ""
      ].join( "\n" )
    });
    const aControl = faRun([]);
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
  const aRun = faRun([]);
  expect( fvsMisplaced( aRun )).toEqual([]);
  expect( aRun.sStdout ).not.toMatch( sNoImplementation );
  fWriteMisplaced({
    "src/a.js": [
      "#!/usr/bin/env node", "const a = 1;", sRef, "const b = 2;", ""
    ].join( "\n" )
  });
  expect( fvsMisplaced( faRun([]))).toEqual( [] );
  expect( faRun([ "--sid", "s-mpl001" ]).sStdout )
    .toContain( "src/a.js:3  lines 4-4" );
});
