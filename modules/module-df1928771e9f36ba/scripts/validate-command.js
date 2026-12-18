"use strict";

const { faContextModel } = require( "./project-relationship-context.js" );
const { fzGate, sUsage } = require( "./validate.js" );
const { faIncrementalState } = require( "./incremental-validation.js" );

const asAllowed = new Set([ "--allow-file-wide", "--allow-uncovered-code" ]);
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

// @implements s-h8x6hl
// @implements s-5th05m
// @implements s-6lt364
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
  const fGateWrite = ( s ) => { aState.sGateOutput = ( aState.sGateOutput || "" ) + s; };
  const nGate = fzRunGate( aContext.reader, fGateWrite, {
    bStrict: true,
    aModel: aContext.aModel,
    vsPathFileWideExceptions: aContext.reader.aConfig.vsPathFileWideExceptions || []
  });
  fWrite( fsChangedReport( aState, aState.sGateOutput || "" ));
  return nGate;
};

// @implements s-ckdovv
// @implements s-we8aly
// @implements s-2ll81p
// @implements s-k91bzm
// @implements s-6lt364
// @implements s-9lpx7a
// @implements s-84263e
// @tested-by #it-21yfl8
// @tested-by #ut-o5k4p4
// @tested-by #ut-8zey5c
// @tested-by #ut-o2egis
// #im-563e826e
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  if( vsArg[ 0 ] === "--changed" ){
    return ( aDeps.fzChanged || fzChanged )(
      vsArg, sDirRoot, fWrite, fWriteErr, aDeps
    );
  }
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage );
    return 0;
  }
  if( vsArg.some(( sArg ) => !asAllowed.has( sArg ))
    || new Set( vsArg ).size !== vsArg.length
  ){
    ( fWriteErr || fWrite )( sUsage );
    return 2;
  }
  const aContext = faContextModel( sDirRoot );
  if( aContext.sProblem !== null ){
    ( fWriteErr || fWrite )( "validate: " + aContext.sProblem + "\n" );
    return 2;
  }
  return fzGate( aContext.reader, fWrite, {
    bStrict: true,
    bAllowFileWide: vsArg.includes( "--allow-file-wide" ),
    bAllowUncoveredCode: vsArg.includes( "--allow-uncovered-code" ),
    vsPathFileWideExceptions: aContext.reader.aConfig.vsPathFileWideExceptions || []
  });
};

module.exports = { fzMain, fzChanged, fsChangedReport, sUsage };
