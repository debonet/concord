"use strict";

const path = require( "path" );

const asCommands = new Set([
  "agents-sync", "clean", "concord-hook", "context", "find-conflicts",
  "review-content", "modularize", "get", "find",
  "diagnostics", "migrate", "query", "remap", "reamp",
  "spec-coverage", "spec-map", "test-refine", "tree", "validate"
]);

// @implements s-0ack85
// @implements s-uisfob
// #im-7a25d40b
// @tested-by #ut-e6xoh5
const faResolveCommand = ( vsArg, fWriteErr ) => {
  if( vsArg[ 0 ] !== "reamp" ){
    return null;
  }
  fWriteErr( "concord: warning: reamp is deprecated; use remap instead.\n" );
  return "remap";
};

// @implements s-p0iqya
// @implements s-6171kw
// @implements s-4ebxr3
// @implements s-y7klju
// @implements s-c3vnno
// @implements s-dsbbn8
// @implements s-7xbrt6
// @implements s-uisfob
// @implements s-ws11ii
// @implements s-wcdjwh
// @implements s-jsdtad
// @implements s-6o60ol
// #im-f8c109b3
// @tested-by #ut-yhce70
// @tested-by #ut-s7cl12
// @tested-by #it-s468ob
// @tested-by #it-6ei6rl
const faDispatchPlan = ( vsArg, sDirBin, sLegacyBinary ) => {
  const sCommand = vsArg[ 0 ];
  const sMigrateAction = sCommand === "migrate" ? vsArg[ 1 ] : null;
  const aMigrationCommand = ({
    "--split-parts": { sBinary: "concord-migrate", nSkip: 1, vsArg: [ "--split-parts" ] },
    "link-propose": { sBinary: "link-propose", nSkip: 2 },
    "link-refine": { sBinary: "link-refine", nSkip: 2 },
    "test-refine": { sBinary: "test-refine", nSkip: 2 }
  })[ sMigrateAction ];
  const bDirectAlias = [ "link-propose", "link-refine", "test-refine" ]
    .includes( sCommand );

  if( sCommand !== "init" && !asCommands.has( sCommand ) && !bDirectAlias ){
    return null;
  }

  const sBinary = sCommand === "init" ? "concord-init"
    : sCommand === "migrate" && aMigrationCommand !== undefined
      ? aMigrationCommand.sBinary
      : sCommand === "migrate" ? "concord-migrate"
        : sCommand === "find-conflicts" ? "find-conflicts"
        : sCommand === "diagnostics" ? "diagnostics"
          : sLegacyBinary !== null ? sLegacyBinary : sCommand;
  const nSkip = sCommand === "migrate" && aMigrationCommand !== undefined
    ? aMigrationCommand.nSkip : 1;
  const vsForward = [ "get", "find" ].includes( sCommand )
    ? [ sCommand, ...vsArg.slice( 1 )]
    : sCommand === "migrate" && aMigrationCommand?.vsArg
    ? aMigrationCommand.vsArg.concat( vsArg.slice( nSkip + 1 ))
    : vsArg.slice( nSkip );
  const sCommandPath = [ "get", "find" ].includes( sCommand )
    ? path.resolve( sDirBin, "../scripts/tag-retrieval.js" )
    : path.join( sDirBin, sBinary );

  return { sCommandPath, vsForward };
};

module.exports = { faDispatchPlan, faResolveCommand };
