"use strict";

const { spawnSync } = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );
const { faDispatchPlan, asCommands, fsBinaryForCommand } = require( "./concord-command-dispatch.js" );
const { fnMigrateHelp } = require( "./concord-migrate-help.js" );
const { fnRunDispatch } = require( "./concord-dispatch-runner.js" );
const sPackageVersion = JSON.parse( fs.readFileSync(
  path.join( __dirname, "../../../package.json" ), "utf8"
)).version;
// @implements s-6v1maj
// #im-d4691c6c
// @tested-by #ut-r7v0o7
const sUsage = (
  "usage: concord <utility> [arguments]\n"
  + "       concord --version\n"
  + "utilities: agents-sync, clean, concord-hook, context, diagnostics, dirty, "
  + "find, find-conflicts, get, init, migrate, modules, move, remove, propose-modules, "
  + "query, remap, review-content, set, spec-coverage, test, tree, validate, validate-modules\n"
);

// @implements s-4pyvbb
// @implements s-ssquhw
// @implements s-39o0xv
// @implements s-0scrxa
// @implements s-kfjm7a
// @implements s-wq42my
// @implements s-qwhv92
// @implements s-39o0xv
// @implements s-d7r8mf
// @implements s-yk5sse
// @implements s-6v1maj
// @implements s-pt83jx
// @implements s-rm0011
// #im-9d1b6fad
// @tested-by #ut-bfkqcp
// @tested-by #it-3orz1d
// @tested-by #it-y8gg1e
// @tested-by #it-4v41ds
// @tested-by #it-jext5y
// @tested-by #it-zwywxf
// @tested-by #it-q9zv4x
// @tested-by #it-k2wjsi
// @tested-by #it-nkjidj
// @tested-by #it-5jj3r9
// @tested-by #ut-c6457p
// @tested-by #ut-88x4qn
// @tested-by #ut-06lrdx
// @tested-by #ut-p8j7w3
// @tested-by #ut-ojptst
// @tested-by #ut-xczqqj
// @tested-by #ut-8lvasx
// @tested-by #ut-fa871r
// @tested-by #ut-6n2yei
// @tested-by #ut-thd8bd
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  const fSpawn = aDeps.spawnSync || spawnSync;
  const sNode = aDeps.sNode || process.execPath;
  const sDirBin = aDeps.sDirBin || path.resolve( __dirname, "../../../bin" );

  if( vsArg.length === 0 || ( vsArg.length === 1 && vsArg[ 0 ] === "--help" )){
    fWrite( sUsage );
    return 0;
  }
  if( vsArg.length === 1 && vsArg[ 0 ] === "--version" ){
    fWrite( sPackageVersion + "\n" );
    return 0;
  }

  const sCommand = vsArg[ 0 ];
  const nMigrateHelp = fnMigrateHelp( vsArg, fWrite );
  if( nMigrateHelp !== null ){
    return nMigrateHelp;
  }
  const aDispatch = faDispatchPlan( vsArg, sDirBin, {
    asCommands, fsBinaryForCommand
  });
  const nDispatch = fnRunDispatch(
    aDispatch, sCommand, sDirRoot, fSpawn, sNode, fWriteErr
  );
  if( nDispatch !== null ){
    return nDispatch;
  }

  fWriteErr( sUsage );
  return 2;
};

module.exports = { faDispatchPlan, fzMain, sUsage };
