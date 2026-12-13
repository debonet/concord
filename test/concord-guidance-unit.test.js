"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );
const {
  sPathConcord,
  faCanonicalMapArgs,
  fzCleanMapCache,
  fsConcordJson,
  fWriteConcord
} = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "concord-guidance-unit-" + process.pid
);
const sTitleMarker = "malformed markers and duplicate ids";
const sTitleFollowsBad = "guidance references that do not resolve or are stale";
const sTextBrief = "Brief the fixer first.";

const fWriteFile = ( sPathRel, sBody ) => {
  const sPath = path.join( sDirFixture, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sBody );
};

const fWriteTree = ( asBodyForPath ) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
  Object.entries( asBodyForPath ).forEach(([ sPathRel, sBody ]) => (
    fWriteFile( sPathRel, sBody )
  ));
  spawnSync( process.execPath, [ sPathConcord, "remap" ], {
    cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024
  });
  fzCleanMapCache( sDirFixture );
};

const faRun = ( vsArg ) => {
  fzCleanMapCache( sDirFixture );
  const aRun = spawnSync(
    process.execPath,
    [ sPathConcord, ...faCanonicalMapArgs( vsArg ) ],
    { cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return {
    cExit: aRun.status,
    sOut: aRun.stdout + aRun.stderr,
    sStdout: aRun.stdout,
    sStderr: aRun.stderr
  };
};

const fsHash = ( sText ) => (
  crypto.createHash( "sha1" ).update( sText, "utf8" ).digest( "hex" )
    .slice( 0, 7 )
);

const fsSpec = ( sTitle, vsBody ) => [ "# " + sTitle, "", "## API", "" ]
  .concat( vsBody, [ "" ]).join( "\n" );

const fvsLineInSection = ( sOut, sTitle ) => {
  const vsLine = sOut.split( "\n" );
  const nStart = vsLine.findIndex(( sLine ) => sLine.startsWith( sTitle ));
  if( nStart < 0 ){ return null;}
  const nEnd = vsLine.findIndex(( sLine, n ) => (
    n > nStart && !sLine.startsWith( "  " )
  ));
  return vsLine.slice( nStart + 1, nEnd < 0 ? vsLine.length : nEnd )
    .map(( sLine ) => sLine.trim());
};

const fWriteVia = ( sFlag, vsExtra ) => fWriteTree({
  "specs/v.md": fsSpec( "V", [
    "* {#g-via001 for=fixer" + sFlag + "} " + sTextBrief
  ].concat( vsExtra || []))
});

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

// @proves s-j8ahje
/* {#ut-gchild} */ test( "a child project's guidance id does not resolve in its parent", () => {
  const sChildText = "Child-only guidance.";
  fWriteTree({
    "specs/a.md": fsSpec( "A", [
      "* {#p-parent1 >packages/*/specs/} Child project specs."
    ]),
    "packages/child/concord.json": fsConcordJson(),
    "packages/child/specs/child.md": fsSpec( "Child", [
      "* {#g-child1 for=fixer} " + sChildText
    ]),
    "src/x.js": "// @follows g-child1@" + fsHash( sChildText ) + "\n"
  });
  const vsBad = fvsLineInSection( faRun([]).sOut, sTitleFollowsBad );
  expect( vsBad ).toEqual([
    expect.stringMatching( /^src\/x\.js:1 .*g-child1.*no such guidance/ )
  ]);
});

// @proves s-5ljuu2
/* {#ut-lkces1} */ test( "on a statement, with another value or before the audience list is malformed", () => {
  fWriteVia( " via=prompt", [
    "* {#s-via002 via=prompt} A rule.",
    "* {#g-via003 for=fixer via=email} Mail it.",
    "* {#g-via004 via=prompt for=fixer} Flag too early."
  ]);
  const vsBad = fvsLineInSection( faRun([]).sOut, sTitleMarker );
  [ "s-via002", "g-via003", "g-via004" ].forEach(( sId ) => expect(
    vsBad.filter(( s ) => s.includes( sId ))
  ).toHaveLength( 1 ));
  expect( vsBad ).toHaveLength( 3 );
});
