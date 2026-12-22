"use strict";

const { spawnSync } = require( "node:child_process" );
const os = require( "node:os" );
const { performance } = require( "node:perf_hooks" );
const path = require( "node:path" );
const { fsDuration } = require( "../project-index/scripts/command-timing.js" );

// @implements s-n5x9d1
// @implements s-w8xj3a
// @tested-by #ut-rjzek4
// #im-f2eaad49
const fasJestArgs = ( vsArg, sPathReporter ) => {
  const vaForward = [];
  const vaReporter = [];
  for( let nAt = 0; nAt < vsArg.length; nAt++ ){
    const sArg = vsArg[ nAt ];
    if( sArg === "--reporters" && vsArg[ nAt + 1 ] !== undefined ){
      vaReporter.push( vsArg[ ++nAt ] );
    }
    else if( sArg.startsWith( "--reporters=" )){
      vaReporter.push( sArg.slice( "--reporters=".length ));
    }
    else{
      vaForward.push( sArg );
    }
  }
  if( vaReporter.length === 0 ){ vaReporter.push( "default" ); }
  vaReporter.push( sPathReporter );
  return vaForward.concat( vaReporter.flatMap(( sReporter ) => [
    "--reporters", sReporter
  ]));
};

// @implements s-n5x9d1
// @implements s-5e00cr
// @tested-by #ut-3jj21k
// @tested-by #ut-58mgpt
// #im-6bb58df7
const fnJestExitCode = ( aResult ) => {
  if( aResult.error ){ return 1; }
  if( Number.isInteger( aResult.status )){ return aResult.status; }
  if( aResult.signal && os.constants.signals[ aResult.signal ]){
    return 128 + os.constants.signals[ aResult.signal ];
  }
  return 1;
};

// @implements s-n5x9d1
// @implements s-qitads
// @implements s-5e00cr
// @tested-by #ut-xlvrzy
// @tested-by #ut-86h2xw
// #im-3246d580
const fzRunJest = ( vsArg, aDeps = {}) => {
  const fnNow = aDeps.fnNow || (() => performance.now());
  const fWriteErr = aDeps.fWriteErr || (( s ) => process.stderr.write( s ));
  const fSpawnSync = aDeps.spawnSync || spawnSync;
  const nStarted = fnNow();
  let nExit = 1;
  try{
    const sJest = aDeps.sPathJest || require.resolve(
      "jest/bin/jest", { paths: [ process.cwd() ]}
    );
    const sReporter = aDeps.sPathReporter || path.join(
      __dirname, "jest-timing-reporter.js"
    );
    const aResult = fSpawnSync( process.execPath,
      [ sJest, ...fasJestArgs( vsArg, sReporter )], { stdio: "inherit" });
    nExit = fnJestExitCode( aResult );
    if( aResult.error ){
      fWriteErr( `Jest could not start: ${aResult.error.message}\n` );
    }
    return nExit;
  }
  catch( xError ){
    fWriteErr( `Jest could not start: ${xError.message}\n` );
    return nExit;
  }
  finally{
    fWriteErr( `Test command wall time: ${fsDuration( fnNow() - nStarted )}; `
      + `exit ${nExit}\n` );
  }
};

// @implements s-n5x9d1
// @tested-by #ut-9c7m2t
// #im-675fa18a
if( require.main === module ){
  process.exitCode = fzRunJest( process.argv.slice( 2 ));
}

module.exports = { fasJestArgs, fnJestExitCode, fzRunJest };
