"use strict";

const { spawnSync } = require( "child_process" );
const path = require( "path" );
const { faDispatchPlan, faResolveCommand } = require(
  "./concord-command-dispatch.js"
);
// @implements s-47x7b3
// @implements s-j8q3vf
// #im-d4691c6c
// @tested-by #ut-r7v0o7
const sUsage = (
  "usage: concord <utility> [arguments]\n"
  + "utilities: agents-sync, clean, concord-hook, context, diagnostics, "
  + "find, find-conflicts, get, init, migrate, modularize, query, remap, review-content, spec-coverage, tree, validate\n"
);

// @implements s-ct2say
// #im-f8c75fa6
// @tested-by #it-w51fx7
// @tested-by #ut-m3ts4a
const fnMigrateHelp = ( vsArg, fWrite ) => {
  if( vsArg[ 0 ] !== "migrate" || vsArg[ 1 ] !== "--help" ){
    return null;
  }
  fWrite( "usage: concord migrate [--split-parts | link-propose ... | link-refine ... | test-refine ...]\n" );
  return 0;
};

// @implements s-pa182t
// @implements s-al3hui
// #im-ea01c4e6
// @tested-by #ut-637cwd
const fnRunDispatch = ( aDispatch, sCommand, sDirRoot, fSpawn, sNode, fWriteErr ) => {
  if( aDispatch === null ){
    return null;
  }
  const aResult = fSpawn( sNode, [ aDispatch.sCommandPath, ...aDispatch.vsForward ], {
    cwd: sDirRoot, stdio: "inherit"
  });
  if( aResult.error !== undefined ){
    fWriteErr( `concord: unable to run ${sCommand}: ${aResult.error.message}\n` );
    return 1;
  }
  return aResult.status === null ? 1 : aResult.status;
};

// @implements s-4pyvbb
// @implements s-ssquhw
// @implements s-39o0xv
// @implements s-0scrxa
// @implements s-n5ue8s
// @implements s-wq42my
// @implements s-qwhv92
// @implements s-4pq89a
// @implements s-2srfew
// @implements s-konb0m
// @implements s-d7r8mf
// @implements s-yk5sse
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
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  const fSpawn = aDeps.spawnSync || spawnSync;
  const sNode = aDeps.sNode || process.execPath;
  const sDirBin = aDeps.sDirBin || path.resolve( __dirname, "../bin" );

  if( vsArg.length === 0 || ( vsArg.length === 1 && vsArg[ 0 ] === "--help" )){
    fWrite( sUsage );
    return 0;
  }

  const sCommand = vsArg[ 0 ];
  const nMigrateHelp = fnMigrateHelp( vsArg, fWrite );
  if( nMigrateHelp !== null ){
    return nMigrateHelp;
  }
  const sLegacyBinary = faResolveCommand( vsArg, fWriteErr );
  const aDispatch = faDispatchPlan( vsArg, sDirBin, sLegacyBinary );
  const nDispatch = fnRunDispatch(
    aDispatch, sCommand, sDirRoot, fSpawn, sNode, fWriteErr
  );
  if( nDispatch !== null ){
    return nDispatch;
  }

  fWriteErr( sUsage );
  return 2;
};

module.exports = { faDispatchPlan, faResolveCommand, fzMain, sUsage };
