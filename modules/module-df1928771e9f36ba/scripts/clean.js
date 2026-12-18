"use strict";

const { fClearCache } = require( "./parse-cache.js" );

const sUsage = "usage: concord clean\n";

// @implements s-t7f2gm
// @implements s-rm0017
// @implements s-ep4f5k
// @implements s-itrb42
// @implements s-55c4ab
// @implements s-2db8a8
// @implements s-69o630
// @implements s-xo02s8
// @implements s-7wb5lg
// @implements s-e2926d
// @implements s-e2926d
// @tested-by #ut-n50ivx
// @tested-by #ut-5q7w3n
// @tested-by #ut-faf66j
// @tested-by #ut-vmkc5e
// @tested-by #ut-0sc6us
// @tested-by #ut-enj078
// @tested-by #ut-cln8r1
// @tested-by #ut-vmkc5e
// @tested-by #ut-0sc6us
// #im-f75025b9
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  if( vsArg.length !== 0 ){
    ( fWriteErr || fWrite )( sUsage );
    return 2;
  }
  try{
    ( aDeps.fClearCache || fClearCache )( sDirRoot );
    fWrite( "concord clean: cache cleared\n" );
    return 0;
  }
  catch( xError ){
    ( fWriteErr || fWrite )(
      "concord clean: unable to clear cache: " + xError.message + "\n"
    );
    return 1;
  }
};

module.exports = { fzMain, sUsage };
