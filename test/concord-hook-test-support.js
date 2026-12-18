"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const {
  fWriteConcord, sPathConcord, fsWithoutConcordTiming
} = require( "./concord-fixture.js" );
const {
  Git, HookFile, fzMain, fzInstall, fsRefusalForInstall,
  fvsFailureForCheck, fzCheck, fsProgramGit, fWriteHookFile,
  sLineGate: sLineGateActual
} = require( "../modules/module-df1928771e9f36ba/scripts/concord-hook.js" );

const sDirRepo = path.join( __dirname, ".." );
const sPathHookCommand = path.join( sDirRepo, "bin", "concord-hook" );
const sDirScratch = path.join( sDirRepo, "tmp", "concord-hook-" + process.pid );
const sDirProject = path.join( sDirScratch, "proj" );
const sDirGitBin = path.join( sDirScratch, "gitbin" );
const sPathGit = path.join( sDirGitBin, "git" );
const sPathGitOther = path.join( sDirGitBin, "other-git" );
const sPathGitState = path.join( sDirGitBin, "state.json" );
const sPathGitLog = path.join( sDirGitBin, "log.jsonl" );
const sPathHook = path.join( sDirProject, ".githooks", "pre-commit" );
const sLineGate = "if [ -x bin/concord ]; then bin/concord validate || exit 1; else concord validate || exit 1; fi";
const sHookInstalled = "#!/usr/bin/env bash\n" + sLineGate + "\n";
const sDirGitCommon = "git-common";

const fsFakeGit = ( sName ) => [
  "#!" + process.execPath,
  "\"use strict\";",
  "const fs = require( \"fs\" );",
  "const vsArg = process.argv.slice( 2 );",
  "fs.appendFileSync( " + JSON.stringify( sPathGitLog ) + ", JSON.stringify({",
  "  sName: " + JSON.stringify( sName ) + ", vsArg, sCwd: process.cwd()",
  "}) + \"\\n\" );",
  "const sPathState = " + JSON.stringify( sPathGitState ) + ";",
  "const aState = fs.existsSync( sPathState )",
  "  ? JSON.parse( fs.readFileSync( sPathState, \"utf8\" )) : {};",
  "if( vsArg[ 0 ] === \"config\" && vsArg[ 1 ] === \"--get\" ){",
  "  if( aState.nHooksPathReadExit !== undefined ){",
  "    process.exit( aState.nHooksPathReadExit );",
  "  }",
  "  if( aState[ vsArg[ 2 ]] === undefined ){ process.exit( 1 );}",
  "  process.stdout.write( aState[ vsArg[ 2 ]] + \"\\n\" );",
  "  process.exit( 0 );",
  "}",
  "if( vsArg[ 0 ] === \"config\" && vsArg.length === 3 ){",
  "  aState[ vsArg[ 1 ]] = vsArg[ 2 ];",
  "  fs.writeFileSync( sPathState, JSON.stringify( aState ));",
  "  process.exit( 0 );",
  "}",
  "if( vsArg[ 0 ] === \"rev-parse\" && vsArg[ 1 ] === \"--git-common-dir\" ){",
  "  process.stdout.write( " + JSON.stringify( sDirGitCommon + "\n" ) + " );",
  "  process.exit( 0 );",
  "}",
  "process.exit( 129 );",
  ""
].join( "\n" );

const sSpecClean = "# A\n\n## API\n\n* {#s-hok001} A rule.\n";
const sTestProving = "// @proves s-hok001@0000000\ntest( \"a\", () => {} );\n";

const fWriteFile = ( sPathRel, sBody ) => {
  const sPath = path.join( sDirProject, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sBody );
};

const fSetup = ( aOption ) => {
  const aSet = { bGit: true, bRefusing: false, ...( aOption || {}) };
  fs.rmSync( sDirScratch, { recursive: true, force: true });
  fs.mkdirSync( sDirGitBin, { recursive: true });
  fs.writeFileSync( sPathGit, fsFakeGit( "git" ), { mode: 0o755 });
  fs.writeFileSync( sPathGitOther, fsFakeGit( "other-git" ), { mode: 0o755 });
  fs.writeFileSync( sPathGitLog, "" );
  if( aSet.sHooksPath !== undefined ){
    fs.writeFileSync( sPathGitState, JSON.stringify({
      "core.hooksPath": aSet.sHooksPath
    }));
  }
  if( aSet.nHooksPathReadExit !== undefined ){
    fs.writeFileSync( sPathGitState, JSON.stringify({
      nHooksPathReadExit: aSet.nHooksPathReadExit
    }));
  }
  fWriteConcord( sDirProject );
  fWriteFile( "specs/a.md", sSpecClean );
  if( aSet.bRefusing ){ fWriteFile( "test/t.test.js", sTestProving );}
  if( aSet.bGit ){ fs.mkdirSync( path.join( sDirProject, ".git" ));}
  if( aSet.sHookOld !== undefined ){
    fWriteFile( sDirGitCommon + "/hooks/pre-commit", aSet.sHookOld );
  }
  if( aSet.sHook !== undefined ){
    fWriteFile( ".githooks/pre-commit", aSet.sHook );
    fs.chmodSync( sPathHook, aSet.nMode === undefined ? 0o755 : aSet.nMode );
  }
  const aRemap = spawnSync( process.execPath, [ sPathConcord, "remap" ], {
    cwd: sDirProject, encoding: "utf8"
  });
  if( aRemap.status !== 0 ){
    throw new Error( "fixture remap failed: " + aRemap.stderr );
  }
  if( aSet.bRefusing ){
    fWriteFile( "specs/a.md", sSpecClean.replace( "A rule.", "A changed rule." ));
  }
};

const faRun = ( vsArg, aEnv ) => {
  const aResult = spawnSync(
    process.execPath,
    [ sPathHookCommand ].concat( vsArg ),
    {
      cwd: sDirProject,
      encoding: "utf8",
      env: { ...process.env, CONCORD_GIT: sPathGit, ...( aEnv || {}) }
    }
  );
  return {
    cExit: aResult.status,
    sStdout: aResult.stdout,
    sStderr: fsWithoutConcordTiming( aResult.stderr )
  };
};

const fvaGitCall = () => fs.readFileSync( sPathGitLog, "utf8" )
  .split( "\n" ).filter( Boolean ).map(( sLine ) => JSON.parse( sLine ));
const fsHooksPath = () => (
  fs.existsSync( sPathGitState )
    ? JSON.parse( fs.readFileSync( sPathGitState, "utf8" ))[ "core.hooksPath" ]
    : undefined
);
const fvsProjectFile = () => fs.readdirSync( sDirProject, { recursive: true })
  .map(( sPath ) => path.join( sDirProject, sPath ))
  .sort()
  .map(( sPath ) => {
    const aStat = fs.statSync( sPath );
    return sPath + " " + aStat.mode + "\n" + (
      aStat.isFile() ? fs.readFileSync( sPath, "utf8" ) : ""
    );
  });
const fvsLineErr = ( aRun ) => aRun.sStderr.split( "\n" ).filter( Boolean );
const fbSetsConfig = ( aCall ) => (
  aCall.vsArg[ 0 ] === "config" && aCall.vsArg[ 1 ] !== "--get"
);
const fCleanup = () => fs.rmSync( sDirScratch, { recursive: true, force: true });

const vtRefused = [
  [ "core.hooksPath set elsewhere", { sHooksPath: "my-hooks" }, "my-hooks" ],
  [ "a pre-commit file in the hooks directory git uses unset",
    { sHookOld: "#!/bin/sh\nexit 0\n" }, sDirGitCommon + "/hooks/pre-commit" ],
  [ "a .githooks/pre-commit with no gate line",
    { sHook: "#!/bin/sh\nconcord --gate\n" }, ".githooks/pre-commit" ]
];
const vtCheckFailing = [
  [ "nothing installed", {}, [ "core.hooksPath", "missing" ]],
  [ "core.hooksPath unset", { sHook: sHookInstalled }, [ "core.hooksPath" ]],
  [ "a hook that is not executable",
    { sHook: sHookInstalled, nMode: 0o644, sHooksPath: ".githooks" },
    [ "not executable" ]],
  [ "a hook with no gate line",
    { sHook: "#!/bin/sh\n", sHooksPath: ".githooks" }, [ "gate line" ]],
  [ "core.hooksPath elsewhere and a hook with no gate line",
    { sHook: "#!/bin/sh\n", sHooksPath: "my-hooks" },
    [ "core.hooksPath", "gate line" ]]
];

module.exports = {
  fs, path, spawnSync, fWriteConcord, sPathConcord,
  Git, HookFile, fzMain, fzInstall, fsRefusalForInstall,
  fvsFailureForCheck, fzCheck, fsProgramGit, fWriteHookFile,
  sLineGateActual, sDirRepo, sPathHookCommand, sDirScratch, sDirProject,
  sDirGitBin, sPathGit, sPathGitOther, sPathGitState, sPathGitLog,
  sPathHook, sLineGate, sHookInstalled, sDirGitCommon, fWriteFile,
  fSetup, faRun, fvaGitCall, fsHooksPath, fvsProjectFile, fvsLineErr,
  fbSetsConfig, fCleanup, vtRefused, vtCheckFailing
};
