"use strict";

const path = require( "path" );

const asCommands = new Set([
  "agents-sync", "clean", "concord-hook", "context", "find-conflicts",
  "review-content", "get", "find",
  "modules", "propose-modules", "validate-modules",
  "diagnostics", "dirty", "migrate", "move", "remove", "query", "remap", "set",
  "spec-coverage", "test", "test-refine", "tree", "validate"
]);

// @implements s-pn4lzd
// @tested-by #ut-c4w7p2
// #im-543e0559
const fsBinaryForCommand = ( sCommand ) => (
  sCommand === "test" ? "test" : sCommand
);

// @implements s-p0iqya
// @implements s-4pyvbb
// @implements s-4ebxr3
// @implements s-y7klju
// @implements s-c3vnno
// @implements s-dsbbn8
// @implements s-7xbrt6
// @implements s-rm0011
// @implements s-rm0008
// @implements s-t6k1p8
// @implements s-6o60ol
// @implements s-9r4b2q
// @implements s-wcdjwh
// @implements s-e1v6q4
// @implements s-6c212e
// @implements s-jsdtad
// @implements s-v3qk8m
// @implements s-r4h8n2
// @implements s-gl6mlh
// @implements s-huhbqr
// #im-f8c109b3
// @tested-by #ut-yhce70
// @tested-by #ut-s7cl12
// @tested-by #it-s468ob
// @tested-by #it-6ei6rl
// @tested-by #it-nkjidj
const faDispatchPlan = ( vsArg, sDirBin, { asCommands, fsBinaryForCommand } ) => {
  const sCommand = vsArg[ 0 ];
  const sMigrateAction = sCommand === "migrate" ? vsArg[ 1 ] : null;
  const aMigrationCommand = ({
    "--split-parts": { sBinary: "concord-migrate", nSkip: 1, vsArg: [ "--split-parts" ] },
    "strip-motive-hashes": { sBinary: "concord-migrate", nSkip: 1, vsArg: [ "--strip-motive-hashes" ] },
    "module-directories": { sBinary: "concord-migrate", nSkip: 1, vsArg: [ "--module-directories" ] },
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
          : sCommand === "move" ? "concord-move"
          : sCommand === "remove" ? "concord-remove"
            : sCommand === "dirty" ? "concord-dirty"
              : sCommand === "set" ? "concord-set"
              : fsBinaryForCommand( sCommand );
  const nSkip = sCommand === "migrate" && aMigrationCommand !== undefined
    ? aMigrationCommand.nSkip : 1;
  const vsForward = [ "get", "find" ].includes( sCommand )
    ? [ sCommand, ...vsArg.slice( 1 )]
    : sCommand === "migrate" && aMigrationCommand?.vsArg
    ? aMigrationCommand.vsArg.concat( vsArg.slice( nSkip + 1 ))
    : vsArg.slice( nSkip );
  const sCommandPath = [ "get", "find" ].includes( sCommand )
    ? path.resolve( sDirBin,
      "../modules/concord-core/scripts/tag-retrieval.js" )
    : path.join( sDirBin, sBinary );

  return { sCommandPath, vsForward };
};

module.exports = { asCommands, fsBinaryForCommand, faDispatchPlan };
