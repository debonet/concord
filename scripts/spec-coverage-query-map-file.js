"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fsDirOut } = require( "./spec-coverage-measure.js" );

const sFileMap = "map.json";

// @implements s-ynbwjj
// #im-80b753e4
// @tested-by #ut-3lzvvl
const fzWriteMapFile = ( sDirRoot, aMapFile ) => {
  const sDir = fsDirOut( sDirRoot );
  fs.mkdirSync( sDir, { recursive: true });
  const sPath = path.join( sDir, sFileMap );
  fs.writeFileSync( sPath, JSON.stringify( aMapFile ));
  return sPath;
};

module.exports = { fzWriteMapFile };
