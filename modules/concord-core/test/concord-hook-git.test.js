"use strict";

const fs = require( "fs" );
const path = require( "path" );

const { Git } = require( "../scripts/concord-hook.js" );

const sDirScratch = path.join( __dirname, "..", "tmp",
  "concord-hook-git-" + process.pid );
const sPathGit = path.join( sDirScratch, "git" );
const sPathCall = path.join( sDirScratch, "call.json" );

afterAll(() => fs.rmSync( sDirScratch, { recursive: true, force: true }));

// @proves s-kkuoob
/* {#ut-yuvie8} */ test( "Git.faRun invokes the supplied executable with its arguments and working directory", () => {
  fs.rmSync( sDirScratch, { recursive: true, force: true });
  fs.mkdirSync( sDirScratch, { recursive: true });
  const sFakeGit = [
    "#!" + process.execPath,
    "const fs = require( 'fs' );",
    "fs.writeFileSync( " + JSON.stringify( sPathCall )
      + ", JSON.stringify({ args: process.argv.slice( 2 ), cwd: process.cwd() }));",
    "process.stdout.write( 'ok\\n' );",
    ""
  ].join( "\n" );
  fs.writeFileSync( sPathGit, sFakeGit, { mode: 0o755 });
  const git = new Git( sDirScratch, sPathGit );

  expect( git.faRun([ "config", "--get", "core.hooksPath" ])).toEqual({
    cExit: 0, sOut: "ok"
  });
  expect( JSON.parse( fs.readFileSync( sPathCall, "utf8" ))).toEqual({
    args: [ "config", "--get", "core.hooksPath" ],
    cwd: sDirScratch
  });
  expect(() => new Git( sDirScratch, path.join( sDirScratch, "missing-git" ) )
    .faRun([ "status" ])).toThrow( /cannot run .*missing-git/ );
});
