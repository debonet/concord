"use strict";

const fs = require( "fs" );
const { fxJsonRead } = require( "./spec-coverage-collect.js" );
const {
  fsDirOut, fsPathMeasurement, SuiteRunner, fzMeasure
} = require( "./spec-coverage-measure.js" );
const { fzReport, fzQuery } = require( "./spec-coverage-query.js" );
const { ConfigReader } = require( "./concord-config.js" );

// @implements s-c4ht17
// @implements s-sywry8
// @implements s-vn5mcf
// @implements s-k77gwh
// @implements s-toq51s
// @implements s-4e2e49
// #im-581f4758
// @tested-by #it-un3j77
// @tested-by #it-jvpl25
// @tested-by #it-wde2ol
// @tested-by #it-rcis2u
// @tested-by #ut-gxm5w6
// @tested-by #ut-k8t1c2
const fzMeasureAndReport = ( aCtx ) => {
  fs.mkdirSync( fsDirOut( aCtx.sDirRoot ), { recursive: true });
  const zMeasure = fzMeasure( aCtx );
  if( zMeasure !== 0 ){ return zMeasure;}
  return fzReport( aCtx, fxJsonRead( fsPathMeasurement( aCtx.sDirRoot )));
};

// @implements s-jrmhcf
// @implements s-xd7yc0
// @implements s-bbd75g
// @implements s-nk7r14
// @implements s-toq51s
// @implements s-g4x1k4
// @implements s-1stcby
// #im-a51235ff
// @tested-by #it-42fcdv
// @tested-by #it-983hw4
// @tested-by #ut-hxc57m
// @tested-by #ut-h1wo7r
// @tested-by #it-wde2ol
// @tested-by #it-un3j77
// @tested-by #ut-6jky3h
// @tested-by #ut-zy0bmh
// @tested-by #ut-e6w159
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps ) => {
  const aRead = new ConfigReader( sDirRoot ).faConfig();
  const sProblem = aRead.sProblem !== null
    ? aRead.sProblem
    : aRead.aConfig.aCoverage === undefined
      ? "concord.json declares no coverage"
      : null;
  if( sProblem !== null ){
    fWriteErr( "spec-coverage: " + sProblem + "\n" );
    return 2;
  }
  const aCtx = {
    sDirRoot,
    aConfig: aRead.aConfig,
    aCoverage: aRead.aConfig.aCoverage,
    fWrite,
    fWriteErr,
    runner: ( aDeps || {}).runner || new SuiteRunner( sDirRoot, fWriteErr ),
    fsTime: ( aDeps || {}).fsTime || (() => new Date().toISOString())
  };
  if( vsArg.length === 0 ){ return fzMeasureAndReport( aCtx );}
  if( [ "--report", "--sid", "--file" ].includes( vsArg[ 0 ])){
    return fzQuery( aCtx, vsArg );
  }
  fWriteErr( "spec-coverage: unknown argument " + vsArg[ 0 ]
    + "; use --report, --sid <id> or --file <path>\n" );
  return 2;
};

module.exports = { fzMain, fzMeasureAndReport };
