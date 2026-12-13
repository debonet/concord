"use strict";

const { spawnSync } = require( "child_process" );

// @implements s-yu6zbr
// @tested-by #it-fcrto6
// @tested-by #ut-664xvs
// #im-56b303b3
const ftGit = ( sDirRoot, fxSpawnSync = spawnSync ) => {
  const fsGit = ( vsArg ) => fxSpawnSync( "git", vsArg, {
    cwd: sDirRoot, encoding: "utf8"
  }).stdout || "";
  return {
    sRevision: fsGit([ "rev-parse", "HEAD" ]).trim(),
    bDirty: fsGit([ "status", "--porcelain" ]).trim() !== ""
  };
};

module.exports = { ftGit };
