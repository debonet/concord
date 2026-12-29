"use strict";

const fs = require( "node:fs" );
const os = require( "node:os" );
const path = require( "node:path" );
const { spawnSync } = require( "node:child_process" );

const sPathBin = path.resolve( __dirname, "../../../bin/concord" );
const sDirRepo = path.resolve( __dirname, "../../.." );

// @proves s-si50ho
/* {#it-m4lgl3} */ test.each([ "validate", "diagnostics", "find" ])(
  "an unconfigured project gets setup instructions from %s without implicit init",
  ( sCommand ) => {
    const sDirProject = fs.mkdtempSync(
      path.join( sDirRepo, "tmp", "unconfigured-project-" )
    );
    try{
      const aRun = spawnSync( process.execPath, [ sPathBin, sCommand,
        ...( sCommand === "find" ? [ "s-missing" ] : []) ], {
        cwd: sDirProject,
        encoding: "utf8",
        env: { ...process.env, CONCORD_DISABLE_TIMING: "1" }
      });
      const sOutput = aRun.stderr + aRun.stdout;

      expect( aRun.status ).toBe( 2 );
      expect( sOutput ).toContain( "concord.json is missing" );
      expect( sOutput ).toContain( "this project is not initialized for Concord" );
      expect( sOutput ).toContain(
        "run `concord init` from the project root"
      );
      expect( sOutput ).toContain(
        "creates the project settings and baseline integration"
      );
      expect( sOutput ).toContain( "review any conflicts or failures it reports" );
      expect( fs.readdirSync( sDirProject )).toEqual([]);
    }
    finally{
      fs.rmSync( sDirProject, { recursive: true, force: true });
    }
  }
);
