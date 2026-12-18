"use strict";

// @implements s-pa182t
// @implements s-al3hui
// @implements s-xcy77w
// #im-ea01c4e6
// @tested-by #ut-637cwd
const fnRunDispatch = (
  aDispatch, sCommand, sDirRoot, fSpawn, sNode, fWriteErr
) => {
  if( aDispatch === null ){
    return null;
  }
  const aResult = fSpawn(
    sNode, [ aDispatch.sCommandPath, ...aDispatch.vsForward ], {
      cwd: sDirRoot,
      stdio: "inherit",
      env: {
        ...process.env,
        CONCORD_TIMING_COMMAND: sCommand,
        CONCORD_TIMING_ENTRY: aDispatch.sCommandPath
      }
    }
  );
  if( aResult.error !== undefined ){
    fWriteErr(
      `concord: unable to run ${sCommand}: ${aResult.error.message}\n`
    );
    return 1;
  }
  return aResult.status === null ? 1 : aResult.status;
};

module.exports = { fnRunDispatch };
