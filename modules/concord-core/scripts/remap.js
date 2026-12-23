"use strict";

const { faRemapOperation } = require( "./artifact-remapping.js" );
const { faSpecificationIntegrity } = require( "./specification-integrity.js" );
const { fzRestoreRetiredSpecificationRecords } = require(
  "./specification-record-recovery.js"
);
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fzAssign } = faRemapOperation();
const { fzWriteSpecificationIntegrity } = require( "./specification-integrity-writer.js" );

const sUsage = "usage: concord remap [--assign [--migrate-implementation-identities]]"
  + " | concord remap --migrate-implementation-identities"
  + " | concord remap --restore-retired <s-id>...\n";

// @implements s-kfjm7a
// @implements s-mv1cre
// @implements s-6v2n8q
// @implements s-4p6w8y
// @implements s-w9v1c5
// @implements s-8j2nq4
// @implements s-3m8v2c
// @implements s-7c1p5m
// @implements s-9q3b6x
// #im-69659bb0
// @tested-by #ut-ikcoje
// @tested-by #ut-z5kbr4
// @tested-by #ut-rst005
// @tested-by #ut-rst006
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage );
    return 0;
  }
  const bRestore = vsArg[ 0 ] === "--restore-retired";
  const bAssign = vsArg.length === 0 || vsArg[ 0 ] === "--assign";
  const bMigrateImplementations = vsArg[ 0 ]
    === "--migrate-implementation-identities"
    || bAssign && vsArg[ 1 ] === "--migrate-implementation-identities";
  const bArgsValid = bRestore
    ? vsArg.length > 1 && vsArg.slice( 1 ).every(( sId ) => (
      /^s-[a-z0-9]{6}$/.test( sId )
    ))
    : bAssign
      ? vsArg.length === 0
        || vsArg.length === 1
        || vsArg.length === 2 && bMigrateImplementations
      : vsArg.length === 1 && bMigrateImplementations;
  if( !bArgsValid ){
    ( fWriteErr || fWrite )( sUsage );
    return 2;
  }
  const aContext = ( aDeps.faContextModel || faContextModel )( sDirRoot );
  if( aContext.sProblem !== null ){
    ( fWriteErr || fWrite )( "remap: " + aContext.sProblem + "\n" );
    return 2;
  }
  try{
    if( bRestore ){
      const aIntegrity = ( aDeps.faSpecificationIntegrity
        || faSpecificationIntegrity )( sDirRoot, aContext.aModel );
      if( aIntegrity.sProblem !== null ){
        ( fWriteErr || fWrite )( "remap: " + aIntegrity.sProblem + "\n" );
        return 2;
      }
      const aRestored = ( aDeps.fzRestoreRetiredSpecificationRecords
        || fzRestoreRetiredSpecificationRecords )(
        sDirRoot, aContext.aModel, aIntegrity.aLedger, vsArg.slice( 1 )
      );
      if( aRestored.vaProblems.length > 0 ){
        aRestored.vaProblems.forEach(( aProblem ) => {
          ( fWriteErr || fWrite )( "remap: "
            + ( aProblem.sId ? "#" + aProblem.sId + ": " : "" )
            + aProblem.sReason + "\n" );
        });
        return 1;
      }
      aRestored.vaRestoredIds.forEach(( sId ) => {
        fWrite( "restored retired specification #" + sId + "\n" );
      });
      return 0;
    }
    return ( aDeps.fzAssign || fzAssign )(
      aContext.reader, fWrite,
      bMigrateImplementations
    );
  }
  catch( xError ){
    ( fWriteErr || fWrite )( "remap: " + xError.message + "\n" );
    return 1;
  }
};

module.exports = { fzMain, sUsage };
