"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );
const {
  sPathConcord,
  fzCleanCache,
  fsConcordJson,
  fWriteConcord, fsWithoutConcordTiming
} = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "concord-guidance-integration-" + process.pid
);
const sTitleFollowsBad = "guidance references that do not resolve or are stale";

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
  fzCleanCache( sDirFixture );
};

const faRun = ( vsArg ) => {
  fzCleanCache( sDirFixture );
  const aRun = spawnSync(
    process.execPath,
    [ sPathConcord, ...vsArg ],
    { cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return {
    cExit: aRun.status,
    sOut: aRun.stdout + fsWithoutConcordTiming( aRun.stderr ),
    sStdout: aRun.stdout,
    sStderr: fsWithoutConcordTiming( aRun.stderr )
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

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

// @proves s-j8ahje
/* {#it-gchild} */ test( "a child project's guidance id does not resolve in its parent", () => {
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
  const vsBad = fvsLineInSection( faRun([ "diagnostics" ]).sOut, sTitleFollowsBad );
  expect( vsBad ).toEqual([
    expect.stringMatching( /^src\/x\.js:1 .*g-child1.*no such guidance/ )
  ]);
});
