"use strict";

const { spawnSync } = require( "child_process" );

// @implements s-vd3cy2
// @tested-by #ut-urefqm
// @tested-by #ut-palhw9
// #im-a1975a1a
const fsHead = ( sRoot ) => {
  const aResult = spawnSync( "git", [ "rev-parse", "HEAD" ], {
    cwd: sRoot, encoding: "utf8"
  });
  return aResult.status === 0 ? aResult.stdout.trim() : null;
};

module.exports = { fsHead };
