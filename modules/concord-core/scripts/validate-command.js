"use strict";

const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fRunPhase } = require( "./command-timing.js" );
const { fzGate, sUsage } = require( "./validate.js" );
const { faIncrementalState } = require( "./incremental-validation.js" );
const { faReadDirty, faAddDirty, fClearDirty } = require( "./dirty-worklist.js" );

const fsReportIds = ( vaId, nLimit = 30 ) => vaId.length <= nLimit
  ? `${vaId.length}: ${vaId.join( ", " )}`
  : `${vaId.length} (first ${nLimit}: ${vaId.slice( 0, nLimit ).join( ", " )}; `
    + `${vaId.length - nLimit} more)`;

// @implements s-n1onkx
// @implements s-kfaikz
// @tested-by #ut-hojq9k
// #im-7be5946a
const fsChangedReport = ( aState, sGateOutput = "" ) => (
  "Incremental validation\n"
    + "Inputs: " + aState.vaPath.join( ", " ) + "\n"
    + "Changed or added tags: " + ( aState.bNoBaseline
      ? "unavailable (no usable prior snapshot)"
      : fsReportIds( aState.vaChangedTag )) + "\n"
    + "Deleted tags: " + ( aState.bNoBaseline
      ? "unavailable (no usable prior snapshot)"
      : fsReportIds( aState.vaDeletedTag )) + "\n"
    + "Affected indexed artifacts: " + fsReportIds( aState.vaAffected ) + "\n"
    + "Checks: complete indexed link, coverage, integrity, and module invariants\n"
    + ( aState.sFallback
      ? "Fallback: full validation index rebuilt (" + aState.sFallback + ")\n"
      : "Fallback: none; unchanged files reused from the parsed-source cache fast-check\n" )
    + sGateOutput
);

const fsDirtyReport = ( aState, sGateOutput = "" ) => (
  "Dirty incremental validation\n"
    + "Queued files and tags: " + fsReportIds([
      ...( aState.vaPath || [] ), ...( aState.vaTag || []) ]) + "\n"
    + "Affected indexed artifacts: " + fsReportIds( aState.vaAffected || []) + "\n"
    + "Checks: affected artifact requirements and complete-index invariants\n"
    + ( aState.sFallback
      ? "Fallback: full validation (" + aState.sFallback + ")\n"
      : "Fallback: none; indexed unchanged files reused\n" )
    + sGateOutput
);

// @implements s-h8x6hl
// @implements s-5th05m
// @implements s-6lt364
// @implements s-q5f9da
// @implements s-x8c3qf
// @implements s-rgsb4s
// @implements s-vilgpl
// @implements s-91lbrr
// @tested-by #ut-xr6czn
// #im-66c6337e
const fzChanged = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  const faContext = aDeps.faContextModel || faContextModel;
  const fzRunGate = aDeps.fzGate || fzGate;
  const faState = aDeps.faIncrementalState || faIncrementalState;
  const vsInput = vsArg.slice( 1 );
  if( vsInput.length === 0 || vsInput.some(( sArg ) => sArg.startsWith( "--" ))){
    ( fWriteErr || fWrite )( sUsage ); return 2;
  }
  const aContext = faContext( sDirRoot );
  if( aContext.sProblem !== null ){
    ( fWriteErr || fWrite )( "validate: " + aContext.sProblem + "\n" );
    return 2;
  }
  const aState = faState( aContext.reader, aContext.aModel, vsInput );
  if( aState.vaProblem.length ){
    ( fWriteErr || fWrite )( "validate --changed: "
      + aState.vaProblem.join( "; " ) + "\n" );
    return 2;
  }
  if( aDeps.bConsumeDirty ){
    const aQueued = ( aDeps.faReadDirty || faReadDirty )( sDirRoot );
    if( aQueued.sProblem ){
      ( fWriteErr || fWrite )( "validate --dirty: " + aQueued.sProblem + "\n" );
      return 1;
    }
    const aPersist = ( aDeps.faAddDirty || faAddDirty )( sDirRoot, {
      vaPath: aState.vaPath,
      vaTag: [ ...( aState.vaTag || [] ), ...( aState.vaAffected || []) ]
    });
    if( aPersist.sProblem ){
      ( fWriteErr || fWrite )( "validate --dirty: unable to persist affected work: "
        + aPersist.sProblem + "\n" ); return 1;
    }
    aState.vaQueued = [ ...aQueued.vaPath, ...aQueued.vaTag ];
  }
  const fGateWrite = ( s ) => { aState.sGateOutput = ( aState.sGateOutput || "" ) + s; };
  const nGate = fzRunGate( aContext.reader, fGateWrite, {
    bStrict: true,
    aModel: aContext.aModel,
    aIncrementalState: aState,
    vsPathFileWideExceptions: aContext.reader.aConfig.vsPathFileWideExceptions || []
  });
  if( aDeps.bConsumeDirty && nGate === 0 ){
    const sProblem = ( aDeps.fClearDirty || fClearDirty )( sDirRoot );
    if( sProblem ){
      ( fWriteErr || fWrite )( "validate --dirty: validation passed but the dirty "
        + "worklist could not be cleared: " + sProblem + "\n" ); return 1;
    }
  }
  fWrite( aDeps.bConsumeDirty
    ? fsDirtyReport( aState, aState.sGateOutput || "" )
    : fsChangedReport( aState, aState.sGateOutput || "" ));
  return nGate;
};

// @implements s-w3k8vn
// @implements s-n7k4ce
// @implements s-b8v5jt
// @implements s-we8aly
// @implements s-k91bzm
// @implements s-6lt364
// @implements s-9lpx7a
// @implements s-84263e
// @implements s-6p4m8v
// @implements s-3f32d1
// @tested-by #ut-q3n7dv
// @tested-by #it-21yfl8
// @tested-by #ut-o5k4p4
// @tested-by #ut-8zey5c
// @tested-by #ut-o2egis
// #im-563e826e
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  if( vsArg[ 0 ] === "--dirty" && vsArg.length === 1 ){
    const aDirty = ( aDeps.faReadDirty || faReadDirty )( sDirRoot );
    if( aDirty.sProblem ){
      ( fWriteErr || fWrite )( "validate --dirty: " + aDirty.sProblem + "\n" );
      return 1;
    }
    const vsDirty = [ ...aDirty.vaTag, ...aDirty.vaPath ];
    if( vsDirty.length === 0 ){
      fWrite( "Dirty incremental validation\nNo dirty inputs are queued.\n" );
      return 0;
    }
    return ( aDeps.fzChanged || fzChanged )(
      [ "--changed", ...vsDirty ], sDirRoot, fWrite, fWriteErr,
      { ...aDeps, bConsumeDirty: true }
    );
  }
  if( vsArg[ 0 ] === "--changed" ){
    return ( aDeps.fzChanged || fzChanged )(
      vsArg, sDirRoot, fWrite, fWriteErr, aDeps
    );
  }
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage );
    return 0;
  }
  if( vsArg.length !== 0 ){
    ( fWriteErr || fWrite )( sUsage );
    return 2;
  }
  const aContext = ( aDeps.faContextModel || faContextModel )( sDirRoot, {
    fRunPhase: aDeps.fRunPhase || fRunPhase
  });
  if( aContext.sProblem !== null ){
    ( fWriteErr || fWrite )( "validate: " + aContext.sProblem + "\n" );
    return 2;
  }
  return fzGate( aContext.reader, fWrite, {
    bStrict: true,
    fRunPhase: aDeps.fRunPhase || fRunPhase,
    vsPathFileWideExceptions: aContext.reader.aConfig.vsPathFileWideExceptions || []
  });
};

module.exports = { fzMain, fzChanged, fsChangedReport, fsDirtyReport, sUsage };
