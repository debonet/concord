"use strict";

const fs = require( "fs" );
const path = require( "path" );

// @implements s-owsy86
// @tested-by #it-omag5b
// @tested-by #it-4qso4h
// @tested-by #ut-qs8m2u
// #im-fc7ef51e
const fzWriteJsonAtomic = ( sRoot, sRelative, aJson ) => {
  const sPath = path.join( sRoot, sRelative );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  const sTemp = sPath + ".tmp-" + process.pid;
  fs.writeFileSync( sTemp, JSON.stringify( aJson, null, 2 ) + "\n" );
  fs.renameSync( sTemp, sPath );
};

module.exports = { fzWriteJsonAtomic };
