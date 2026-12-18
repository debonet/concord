"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const {
  sPathConcord, fWriteConcord, fsWithoutConcordTiming
} = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-92u5vq
// @proves s-4pq89a
// @proves s-c744tt
/* {#ut-z4r8mc} */ test( "spec-coverage entry runs from the caller's project through concord", () => {
  const sDirProject = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-coverage-bin-entry-unit-" )
  );
  const sPathUtility = path.join( sDirRepo, "bin", "spec-coverage" );

  try{
    fWriteConcord( sDirProject );

    const aStat = fs.statSync( sPathUtility );
    expect( aStat.mode & 0o111 ).not.toBe( 0 );
    expect( fs.readFileSync( sPathUtility, "utf8" ).split( "\n" )[ 0 ])
      .toBe( "#!/usr/bin/env node" );

    const aResult = spawnSync(
      process.execPath, [ sPathConcord, "spec-coverage", "--report" ],
      { cwd: sDirProject, encoding: "utf8" }
    );

    expect({
      status: aResult.status,
      stdout: aResult.stdout,
      stderr: fsWithoutConcordTiming( aResult.stderr )
    })
      .toEqual({
        status: 2,
        stdout: "",
        stderr: "spec-coverage: concord.json declares no coverage\n"
      });
  }
  finally{
    fs.rmSync( sDirProject, { recursive: true, force: true });
  }
});
