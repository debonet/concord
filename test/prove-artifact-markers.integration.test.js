"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );
const {
  sPathConcord: sPathScript, fzCleanCache,
  fWriteConcord, fsWithoutConcordTiming
} = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "prove-concord-line-types-integration-" + process.pid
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
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
  Object.entries( asBodyForPath ).forEach(( [ sPathRel, sBody ] ) => {
    const sPath = path.join( sDirFixture, sPathRel );
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sPath, fsWithTestIds( sPathRel, sBody ));
  });
};

const faRun = ( vsArg ) => {
  fzCleanCache( sDirFixture );
  const aResult = spawnSync(
    process.execPath,
    [ sPathScript ].concat( vsArg),
    { cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return {
    cExit: aResult.status,
    sOut: aResult.stdout + fsWithoutConcordTiming( aResult.stderr ),
    sStdout: aResult.stdout,
    sStderr: fsWithoutConcordTiming( aResult.stderr )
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

const fWriteGuidance = () => fWriteTree({
  "specs/g.md": fsSpec( "G", [
    "* {#g-gaaa01 for=fixer} Write   plain",
    "  code in the fixer's way.",
    "* {#g-gaaa02 for=architect} Spec only the boundary.",
    "* {#g-gaaa03 for=fixer,architect} Both read this."
  ])
});

const fsHashText = ( sText ) => crypto.createHash( "sha1" )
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

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

// @proves s-kgnjaq
/* {#it-dkoggn} */ test( "an architect-rooted motive appears for CEO ratification, not a human-rooted motive", () => {
  fWriteTree({
    "specs/a.md": fsSpec( "A", [
      "* {#m-aaaaa1} The CEO said: \"keep it plain\".",
      "* {#m-aaaaa2 <arch} The architect judged the cost too high.",
      "* {#s-aaaaa3 <m-aaaaa1} Keep it plain.",
      "* {#s-aaaaa4 <m-aaaaa2} Cost stays low."
    ])
  });
  const aRun = faRun([ "diagnostics", "specs/a.md" ]);
  const vsArch = fvsLineInSection( aRun.sOut, "statements rooted in arch" );
  const sArch = vsArch.join( "\n" );
  expect( sArch ).toMatch( /m-aaaaa2/ );
  expect( sArch ).not.toMatch( /m-aaaaa1/ );
});

// @proves s-zge4f6
/* {#it-cmppac} */ test( "--for in the wrong position or without a label prints usage and exits 2", () => {
  fWriteGuidance();
  fs.writeFileSync( path.join( sDirFixture, "concord.json" ), "{ malformed" );
  [
    [ "--guidance", "--for" ],
    [ "--for", "fixer" ],
    [ "--for", "fixer", "--guidance" ],
    [ "--guidance", "specs/g.md", "--for", "fixer" ]
  ].forEach(( vsArg ) => {
    const aRun = faRun( vsArg );
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStderr ).toMatch( /^usage: / );
    expect( aRun.sStdout ).toBe( "" );
  });
  fWriteConcord( sDirFixture );
  expect( faRun([ "query", "--guidance", "--for", "fixer" ]).cExit ).toBe( 0 );
});

// @proves s-gkhfa4
// @proves s-bw4530
// @proves s-bqioq5
// @proves s-4hsltb
/* {#it-0rbd15} */ test( "mid-file @tested-by and @checks links are checked against their region", () => {
  fWriteMisplaced({
    "src/a.js": [
      "const a = 1;",
      "// @tested-by test/a.test.js",
      "// @checks i-mpl002@0000000",
      ""
    ].join( "\n" )
  }, [ "* {#i-mpl002} Look at the page and see it drawn." ]);
  const aRun = faRun([ "diagnostics" ]);
  expect( fvsMisplaced( aRun )).toEqual([
    expect.stringContaining( "test proves no statement implemented in this region" ),
    expect.stringContaining( "stale hash" )
  ]);
  expect( fvsLineInSection(
    aRun.sStdout, "implementation files with no test link"
  )).toContain( "src/a.js" );
});

/* {#it-3vd6vr} */ test( "malformed mid-file references are reported", () => {
  fWriteMisplaced({
    "src/a.js": [
      "const a = 1;", "// @implements nonsense", "/* @tested-by */", ""
    ].join( "\n" )
  });
  expect( fvsMisplaced( faRun([ "diagnostics" ])).length ).toBe( 2 );
});

/* {#it-68nbbt} */ test( "references inside strings are ignored", () => {
  fWriteMisplaced({
    "src/a.js": [
      "// @tested-by test/a.test.js",
      "// @implements s-mpl001@" + sHashMisplaced,
      "const a = \"// @implements s-mpl001@0000000\";", ""
    ].join( "\n" )
  });
  expect( fvsMisplaced( faRun([ "diagnostics" ]))).toEqual([]);
});

/* {#it-hyh74e} */ test( "validate accepts header and body regions for the same statement", () => {
  const sRef = "// @implements s-mpl001@" + sHashMisplaced;
  const vsHead = [ "// @tested-by #ut-mpl001", sRef, "const a = 1;" ];
  fWriteMisplaced({ "src/a.js": vsHead.concat([ "" ]).join( "\n" ) });
  expect( faRun([ "remap" ]).cExit ).toBe( 0 );
  const aFirstGate = faRun([ "validate" ]);
  expect( aFirstGate.cExit ).toBe( 1, aFirstGate.sStdout + aFirstGate.sStderr );
  expect( aFirstGate.sStdout ).toContain( "implicit whole-project module" );
  fWriteMisplaced({ "src/a.js": vsHead.concat([ sRef, "" ]).join( "\n" ) });
  expect( faRun([ "remap" ]).cExit ).toBe( 0 );
  const aGate = faRun([ "validate" ]);
  expect( aGate.cExit ).toBe( 1, aGate.sStdout + aGate.sStderr );
  expect( aGate.sStdout ).toContain( "implicit whole-project module" );
  expect( aGate.sStdout ).toContain( "project declares no runtime coverage" );
});
