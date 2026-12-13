"use strict";

const { spawnSync } = require( "child_process" );

// @implements s-yvjexk
// #im-6f4b8bd1
// @tested-by #it-9ah23x
// @tested-by #ut-d5h288
const fbCommand = ( sDirRoot, sCommand ) => {
  const aResult = spawnSync( sCommand, {
    cwd: sDirRoot, shell: true, stdio: [ "ignore", 2, 2 ]
  });
  return aResult.status === 0;
};

module.exports = { fbCommand };
