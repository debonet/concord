"use strict";

const { performance } = require( "node:perf_hooks" );
const path = require( "node:path" );

// @------

// @implements s-x7yalr
// @tested-by #ut-9fp5tp
// #im-a6c424af
const fsDuration = ( nElapsedMs ) => {
  const nTotalMs = Math.max( 0, Math.round( Number( nElapsedMs ) || 0 ));
  const nHours = Math.floor( nTotalMs / 3600000 );
  const nMinutes = Math.floor(( nTotalMs % 3600000 ) / 60000 );
  const nSecondsMs = nTotalMs % 60000;
  const sSeconds = `${Math.floor( nSecondsMs / 1000 )}.${String(
    nSecondsMs % 1000
  ).padStart( 3, "0" )}s`;
  const sHuman = nHours > 0
    ? `${nHours}h ${String( nMinutes ).padStart( 2, "0" )}m `
      + `${String( Math.floor( nSecondsMs / 1000 )).padStart( 2, "0" )}.`
      + `${String( nSecondsMs % 1000 ).padStart( 3, "0" )}s`
    : nMinutes > 0
      ? `${nMinutes}m ${String( Math.floor( nSecondsMs / 1000 )).padStart(
        2, "0"
      )}.${String( nSecondsMs % 1000 ).padStart( 3, "0" )}s`
      : sSeconds;
  return `${sHuman} (${nTotalMs} ms)`;
};


// @implements s-is13sj
// @implements s-cql1ka
// @implements s-x7yalr
// @implements s-490nm3
// @implements s-bnd080
// @implements s-bnd077
// @tested-by #ut-6i3enp
// @tested-by #ut-8okj1w
// @tested-by #ut-o8mqhs
// @tested-by #ut-86h2xz
// #im-ec738a01
const fnTimedInvocation = (
  sCommand, fRun, fWriteErr = ( s ) => process.stderr.write( s ),
  fnNow = () => performance.now()
) => {
  const nStarted = fnNow();
  try{
    return fRun();
  }
  finally{
    fWriteErr( `Concord elapsed [${sCommand}]: `
      + `${fsDuration( fnNow() - nStarted )}\n` );
  }
};

const sTimingCommand = process.env.CONCORD_TIMING_COMMAND || "";
const sTimingEntry = process.env.CONCORD_TIMING_ENTRY || "";
const bOwnsPhaseReport = sTimingCommand && sTimingEntry
  && process.argv[ 1 ]
  && path.resolve( process.argv[ 1 ]) === path.resolve( sTimingEntry );
const maPhaseMs = new Map();
let bExitHook = false;

const fFlushPhases = () => {
  if( !bOwnsPhaseReport ){ return; }
  for( const [ sPhase, nElapsedMs ] of maPhaseMs ){
    process.stderr.write( `Concord phase [${sTimingCommand}]: ${sPhase} `
      + `${fsDuration( nElapsedMs )}\n` );
  }
};


// @implements s-bnd076
// @implements s-bnd002
// @implements s-1wdy1l
// @implements s-xcy77w
// @implements s-n7ivv6
// @tested-by #ut-2x38l2
// #im-b9e07c4a
const fRunPhase = ( sPhase, fRun ) => {
  if( !bOwnsPhaseReport ){ return fRun(); }
  if( !bExitHook ){
    bExitHook = true;
    process.once( "exit", fFlushPhases );
  }
  const nStarted = performance.now();
  process.stderr.write(
    `Concord phase [${sTimingCommand}]: ${sPhase} starting\n`
  );
  try{
    return fRun();
  }
  finally{
    maPhaseMs.set( sPhase,
      ( maPhaseMs.get( sPhase ) || 0 ) + performance.now() - nStarted );
  }
};

module.exports = { fsDuration, fnTimedInvocation, fRunPhase };
