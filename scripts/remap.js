"use strict";

const aIndex = require( "./spec-map-index.js" );
const { faRemapOperation } = require( "./spec-map-remap.js" );
const { faContextModel } = aIndex;
const fzAssign = faRemapOperation( aIndex );

const sUsage = "usage: concord remap [--migrate-implementation-identities]\n";

// @implements s-kfjm7a
// @implements s-mv1cre
// #im-69659bb0
// @tested-by #ut-ikcoje
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage );
    return 0;
  }
  if( vsArg.length > 1 || ( vsArg.length === 1
    && vsArg[ 0 ] !== "--migrate-implementation-identities" )){
    ( fWriteErr || fWrite )( sUsage );
    return 2;
  }
  const aContext = ( aDeps.faContextModel || faContextModel )( sDirRoot );
  if( aContext.sProblem !== null ){
    ( fWriteErr || fWrite )( "remap: " + aContext.sProblem + "\n" );
    return 2;
  }
  try{
    return ( aDeps.fzAssign || fzAssign )(
      aContext.reader, fWrite,
      vsArg.includes( "--migrate-implementation-identities" )
    );
  }
  catch( xError ){
    ( fWriteErr || fWrite )( "remap: " + xError.message + "\n" );
    return 1;
  }
};

module.exports = { fzMain, sUsage };
