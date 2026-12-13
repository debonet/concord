"use strict";

const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { faCommand, sUsage } = require( "./spec-map-compat-options.js" );


// @implements s-nlzrlr
// @implements s-x0wx02
// @implements s-8e2r6m
// @implements s-dsiqit
// @implements s-6j4v9q
// @implements s-y4a1a1
// @implements s-uffk6s
// @implements s-5d4w2n
// @implements s-c8p4kq
// @implements s-j4s48g
// @implements s-jduvaq
// #im-e7e3e7e0
// @tested-by #ut-p8j7w3
// @tested-by #ut-fa871r
// @tested-by #ut-6n2yei
// @tested-by #ut-thd8bd
// @tested-by #it-risbtf
// @tested-by #ut-ojptst
// @tested-by #ut-xczqqj
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  const fSpawn = aDeps.spawnSync || spawnSync;
  const fOutput = aDeps.fWrite || fWrite;
  const fError = aDeps.fWriteErr || fWriteErr || fWrite;
  fError(
    "concord: warning: spec-map is deprecated; use diagnostics, query, "
    + "validate, remap, clean, or migrate. This compatibility command is "
    + "removed from releases dated 2027-01-12 or later.\n"
  );
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fOutput( sUsage );
    return 0;
  }
  let bChecksum = vsArg.includes( "--cache-checksum" );
  if( bChecksum && vsArg.filter(( s ) => s === "--cache-checksum" ).length !== 1 ){
    fError( sUsage );
    return 2;
  }
  const vsWithoutChecksum = vsArg.filter(( s ) => s !== "--cache-checksum" );
  const aCommand = faCommand( vsWithoutChecksum );
  if( aCommand === null ){
    fError( sUsage );
    return 2;
  }
  const sBin = aDeps.sBin || path.resolve( __dirname, "../bin" );
  if( bChecksum ){
    const aClean = fSpawn( process.execPath, [ path.join( sBin, "clean" ) ], {
      cwd: sDirRoot, encoding: "utf8"
    });
    if( aClean.stderr ){ fError( aClean.stderr );}
    if( aClean.status !== 0 ){ return aClean.status === null ? 1 : aClean.status;}
  }
  const aRun = fSpawn(
    process.execPath,
    [ path.join( sBin, aCommand.sCommand ), ...aCommand.vsForward ],
    { cwd: sDirRoot, encoding: "utf8" }
  );
  if( aRun.stdout ){ fOutput( aRun.stdout );}
  if( aRun.stderr ){ fError( aRun.stderr );}
  return aRun.status === null ? 1 : aRun.status;
};

module.exports = { faCommand, fzMain, sUsage };
