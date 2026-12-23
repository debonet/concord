"use strict";

const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faResolveInputs, faCurrentSnapshot, faPreviousSnapshot } = require(
  "./incremental-validation.js"
);
const { faAddDirty } = require( "./dirty-worklist.js" );
const { fInvalidateCachedFiles } = require( "../../project-index/scripts/parse-cache.js" );

const sUsage = "usage: concord dirty <tag-or-file> [<tag-or-file> ...]\n";

// @implements s-d2v8qa
// @implements s-m3q8zr
// #im-9847b0d2
// @tested-by #ut-e4m8qn
// @tested-by #ut-6v2m9r
// @tested-by #ut-4t7p2n
// @tested-by #ut-8c5w1j
const fzMain = ( vsArg, sRoot, fWrite, fWriteErr = fWrite, aDeps = {}) => {
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage ); return 0;
  }
  if( vsArg.length === 0 || vsArg.some(( s ) => s.startsWith( "--" )) ){
    fWriteErr( sUsage ); return 2;
  }
  const vsFileArg = vsArg.filter(( s ) => !s.startsWith( "#" ));
  try{ ( aDeps.fInvalidateCachedFiles || fInvalidateCachedFiles )( sRoot, vsFileArg );}
  catch( xError ){
    fWriteErr( "concord dirty: cannot invalidate requested file parse: "
      + xError.message + "\n" ); return 1;
  }
  const aContext = ( aDeps.faContextModel || faContextModel )( sRoot );
  if( aContext.sProblem ){
    fWriteErr( "concord dirty: " + aContext.sProblem + "\n" ); return 2;
  }
  const aCurrent = ( aDeps.faCurrentSnapshot || faCurrentSnapshot )(
    aContext.reader, aContext.aModel
  );
  const aPrevious = ( aDeps.faPreviousSnapshot || faPreviousSnapshot )(
    aContext.reader
  );
  const aInputs = ( aDeps.faResolveInputs || faResolveInputs )(
    vsArg, aPrevious, aCurrent, sRoot
  );
  if( aInputs.vaProblem?.length ){
    fWriteErr( "concord dirty: " + aInputs.vaProblem.join( "; " ) + "\n" ); return 2;
  }
  const aAdded = ( aDeps.faAddDirty || faAddDirty )( sRoot, {
    vaPath: aInputs.vaPath || [], vaTag: aInputs.vaTag || []
  });
  if( aAdded.sProblem ){
    fWriteErr( "concord dirty: unable to write dirty worklist: "
      + aAdded.sProblem + "\n" ); return 1;
  }
  fWrite( "concord dirty: queued " + aAdded.aDirty.vaTag.length + " tags and "
    + aAdded.aDirty.vaPath.length + " files\n" );
  return 0;
};

module.exports = { fzMain, sUsage };
