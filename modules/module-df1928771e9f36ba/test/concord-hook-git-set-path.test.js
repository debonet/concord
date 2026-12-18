"use strict";

const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );

const { Git } = require( "../scripts/concord-hook.js" );

const sDirTmp = path.join( __dirname, "../../../tmp" );
let sDirTest;

afterEach(() => {
  if( sDirTest !== undefined ){
    fs.rmSync( sDirTest, { recursive: true, force: true });
    sDirTest = undefined;
  }
});

// @proves s-25zex1
/* {#ut-9lsket} */ test( "Git.fsHooksPath distinguishes an absent setting from an unreadable one", () => {
  fs.mkdirSync( sDirTmp, { recursive: true });
  sDirTest = fs.mkdtempSync( path.join( sDirTmp, "concord-hook-unreadable-setting-" ));

  const sPathGitUnset = path.join( sDirTest, "git-unset" );
  fs.writeFileSync( sPathGitUnset, "#!/bin/sh\nexit 1\n", { mode: 0o755 });
  const gitUnset = new Git( sDirTest, sPathGitUnset );
  expect( gitUnset.fsHooksPath()).toBeNull();

  const sPathGitUnreadable = path.join( sDirTest, "git-unreadable" );
  fs.writeFileSync( sPathGitUnreadable, "#!/bin/sh\nexit 2\n", { mode: 0o755 });
  const gitUnreadable = new Git( sDirTest, sPathGitUnreadable );
  let xError;
  try{
    gitUnreadable.fsHooksPath();
  }
  catch( xCaught ){
    xError = xCaught;
  }
  expect( xError ).toMatchObject({
    message: "core.hooksPath could not be read", cExit: 1
  });
});

// @proves s-zv69x7
/* {#ut-kzyr6z} */ test( "Git.fSetHooksPath sets core.hooksPath to .githooks", () => {
  fs.mkdirSync( sDirTmp, { recursive: true });
  sDirTest = fs.mkdtempSync( path.join( sDirTmp, "concord-hook-set-path-" ));
  const sPathGit = path.join( sDirTest, "git" );
  const sPathLog = path.join( sDirTest, "git-call.json" );
  fs.writeFileSync( sPathGit, "#!/usr/bin/env node\n"
    + "\"use strict\";\n"
    + "const fs = require( \"fs\" );\n"
    + "fs.writeFileSync( " + JSON.stringify( sPathLog )
    + ", JSON.stringify({ vsArg: process.argv.slice( 2 ), "
    + "sCwd: process.cwd() }));\n",
    { mode: 0o755 }
  );
  const git = new Git( sDirTest, sPathGit );

  git.fSetHooksPath();

  expect( JSON.parse( fs.readFileSync( sPathLog, "utf8" ))).toEqual({
    vsArg: [ "config", "core.hooksPath", ".githooks" ],
    sCwd: sDirTest
  });
});
