"use strict";

const { faContextModel } = require( "./project-relationship-context.js" );
const { fzGate, sUsage } = require( "./validate.js" );

const asAllowed = new Set([ "--allow-file-wide", "--allow-uncovered-code" ]);

// @implements s-ckdovv
// @implements s-we8aly
// @implements s-2ll81p
// @implements s-k91bzm
// @tested-by #ut-o5k4p4
// @tested-by #ut-8zey5c
// #im-563e826e
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr ) => {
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

module.exports = { fzMain, sUsage };
