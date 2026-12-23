"use strict";

const fs = require( "fs" );
const path = require( "path" );

// @implements s-q9m2vx
// @tested-by #ut-6ru5q2
// #im-fc7ef51e
const fzWriteJsonAtomic = ( sRoot, sRelative, aJson ) => {
  const sPath = path.join( sRoot, sRelative );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  const sTemp = sPath + ".tmp-" + process.pid;
  let bCommitted = false;
  try{
    fs.writeFileSync( sTemp, JSON.stringify( aJson, null, 2 ) + "\n" );
    fs.renameSync( sTemp, sPath );
    bCommitted = true;
  }
  finally{
    if( !bCommitted ){
      try{ fs.rmSync( sTemp, { force: true }); }
      catch( _ ){ /* Keep the original write failure. */ }
    }
  }
};

module.exports = { fzWriteJsonAtomic };
