"use strict";

const fs = require( "fs" );
const path = require( "path" );

const faWorklistMethods = () => ({
  // @implements s-b0mknl
  // #im-67e2b948
  // @tested-by #it-23hvam
  // @tested-by #ut-8tqttk
  fWriteAt( sPath, sText ){
    const sPathFull = path.resolve( this.sDirRoot, sPath );
    fs.mkdirSync( path.dirname( sPathFull ), { recursive: true });
    fs.writeFileSync( sPathFull, sText );
  }
});

module.exports = { faWorklistMethods };
