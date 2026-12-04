"use strict";

const { spawnSync } = require( "child_process" );
const path = require( "path" );

// @implements s-mo4ncx@f438242
// @implements s-48tk0i@7bc9472
// @implements s-4ebxr3@86c3944
// @implements s-4pq89a@7127ba0
// @implements s-uisfob@b8dbb51
// @implements s-y7klju@6f2431a
// @implements s-yk5sse@1012c23
// @implements s-d7r8mf@eb3db77
// @implements s-7xbrt6@71f8545
// @tested-by #t-s468ob
// @tested-by #t-6ei6rl
// @tested-by #t-jext5y
// @tested-by #t-3orz1d
// @tested-by #t-bfkqcp
// @tested-by #t-iwlmc7
const asCommands = new Set([
  "agents-sync", "clean", "concord-hook", "context", "find-conflicts",
  "review-content",
  "diagnostics", "migrate", "query", "reamp",
  "spec-coverage", "spec-map", "test-refine", "tree", "validate"
]);
// @implements s-47x7b3@d26f053
// @tested-by #t-bfkqcp
const sUsage = (
  "usage: concord <utility> [arguments]\n"
  + "utilities: agents-sync, clean, concord-hook, context, diagnostics, "
  + "find-conflicts, init, migrate, query, reamp, review-content, spec-coverage, tree, validate\n"
);

// @implements s-4pyvbb@ca117f6
// @implements s-ssquhw@f0e821c
// @implements s-39o0xv@51b819a
// @implements s-0scrxa@422bf40
// @implements s-n5ue8s@4e42f09
// @implements s-kjlp5v@5506361
// @implements s-mo4ncx@f438242
// @implements s-wq42my@339610a
// @implements s-hp433f@86be765
// @implements s-48tk0i@7bc9472
// @implements s-qwhv92@052d621
// @implements s-4pq89a@7127ba0
// @implements s-2srfew@814c560
// @implements s-ws11ii@a5eec16
// @implements s-34nedm@2605ed2
// @implements s-konb0m@551a705
// @tested-by #t-bfkqcp
// @tested-by #t-3orz1d
// @tested-by #t-4o3hxj
// @tested-by #t-y8gg1e
// @tested-by #t-y8gg1e
// @tested-by #t-4v41ds
// @tested-by #t-jext5y
// @tested-by #t-zwywxf
// @tested-by #t-6ei6rl
// @tested-by #t-q9zv4x
// @tested-by #t-k2wjsi
// @tested-by #t-iwlmc7
// @tested-by #t-5jj3r9
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {} ) => {
  const fSpawn = aDeps.spawnSync || spawnSync;
  const sNode = aDeps.sNode || process.execPath;
  const sDirBin = aDeps.sDirBin || path.resolve( __dirname, "../bin" );

  if( vsArg.length === 0 || ( vsArg.length === 1 && vsArg[ 0 ] === "--help" )){
    fWrite( sUsage );
    return 0;
  }

  const sCommand = vsArg[ 0 ];
  // @implements s-oj0v73@7cd2bb5
  // @implements s-34nedm@2605ed2
  // @implements s-konb0m@551a705
  // @implements s-47x7b3@d26f053
  // @tested-by #t-y8gg1e
  if( sCommand === "spec-map" ){
    fWriteErr(
      "concord: warning: spec-map is deprecated; use diagnostics for reports, "
      + "query for lookups, migrate for migrations, reamp for id assignment, "
      + "clean for cache removal, and validate for the gate.\n"
    );
    // @implements s-47x7b3@d26f053
    // @tested-by #t-y8gg1e
    if( vsArg[ 1 ] === "--help" ){
      fWrite( "usage: concord diagnostics [<spec path>]\n" );
      return 0;
    }
  }
  // @tested-by #t-4v41ds
  // @implements s-ct2say@fb64eb1
  // @tested-by #t-w51fx7
  if( sCommand === "migrate" && vsArg[ 1 ] === "--help" ){
    fWrite( "usage: concord migrate [--split-parts | link-propose ... | link-refine ... | test-refine ...]\n" );
    return 0;
  }
  const sMigrateAction = sCommand === "migrate" ? vsArg[ 1 ] : null;
  const aMigrationCommand = ({
    "--split-parts": { sBinary: "spec-map", nSkip: 1, vsArg: [ "--split-parts" ] },
    "link-propose": { sBinary: "link-propose", nSkip: 2 },
    "link-refine": { sBinary: "link-refine", nSkip: 2 },
    "test-refine": { sBinary: "test-refine", nSkip: 2 }
  })[ sMigrateAction ];
  const bDirectAlias = [ "link-propose", "link-refine", "test-refine" ]
    .includes( sCommand );
  // @implements s-6171kw@4032999
  // @implements s-dsbbn8@d66db7b
  // @implements s-p0iqya@b90052d
  // @implements s-vl53fd@dc0574b
  // @tested-by #t-4hdnm5
  if( sCommand === "init" || asCommands.has( sCommand ) || bDirectAlias ){
    const sBinary = sCommand === "init" ? "concord-init"
      : sCommand === "migrate" && aMigrationCommand !== undefined
        ? aMigrationCommand.sBinary
        : sCommand === "migrate" ? "concord-migrate"
          : sCommand === "find-conflicts" ? "find-conflicts"
            : sCommand === "diagnostics" ? "diagnostics"
            : sCommand;
    const nSkip = sCommand === "migrate" && aMigrationCommand !== undefined
      ? aMigrationCommand.nSkip : 1;
    const vsForward = sCommand === "migrate" && aMigrationCommand?.vsArg
      ? aMigrationCommand.vsArg.concat( vsArg.slice( nSkip + 1 ))
      : vsArg.slice( nSkip );
    const sCommandPath = path.join( sDirBin, sBinary );
    const aResult = fSpawn( sNode, [ sCommandPath, ...vsForward ], {
      cwd: sDirRoot, stdio: "inherit"
    });
    // @implements s-pa182t@8008053
    // @tested-by #t-wdarc8
    if( aResult.error !== undefined ){
      fWriteErr( `concord: unable to run ${sCommand}: ${aResult.error.message}\n` );
      return 1;
    }
    return aResult.status === null ? 1 : aResult.status;
  }

  fWriteErr( sUsage );
  return 2;
};

module.exports = { fzMain, sUsage };
