"use strict";

const asQueryFlags = new Set([
  "--hash", "--sid", "--candidates", "--root", "--supersession",
  "--hashes", "--cross-suite", "--probes", "--interactive", "--guidance",
  "--pass", "--fail", "--unable", "--reopen", "--answers", "--worklist"
]);

const sUsage = "usage: concord spec-map [<spec path>] | --gate | --validate "
  + "[--allow-file-wide] [--allow-uncovered-code] | --assign "
  + "[--migrate-implementation-identities] | --clear-cache | --cache-checksum "
  + "| --split-parts "
  + "| query options\n";

// @implements s-kmh8lt
// @implements s-f4i8dl
// @implements s-4n1l8p
// @implements s-w9v1c5
// @implements s-3d7p0a
// @implements s-15u2mc
// @implements s-hohzkb
// @implements s-9vv2qd
// @implements s-vn7cm1
// @implements s-2ijike
// @implements s-h8i6xs
// @tested-by #ut-z5kbr4
// @tested-by #ut-8lvasx
// @tested-by #it-risbtf
// @tested-by #it-d5nvcm
// #im-96ec5eea
const faCommand = ( vsArg ) => {
  if( vsArg.length === 0 || !vsArg[ 0 ].startsWith( "--" )){
    return { sCommand: "diagnostics", vsForward: vsArg };
  }
  const sFlag = vsArg[ 0 ];
  if( sFlag === "--cache-checksum" ){
    return faCommand( vsArg.slice( 1 ));
  }
  if( sFlag === "--clear-cache" ){
    return { sCommand: "clean", vsForward: vsArg.slice( 1 ) };
  }
  if( sFlag === "--gate" ){
    return vsArg.length === 1
      ? { sCommand: "validate", vsForward: [] } : null;
  }
  if( sFlag === "--validate" ){
    return { sCommand: "validate", vsForward: vsArg.slice( 1 ) };
  }
  if( sFlag === "--assign" ){
    if( vsArg.length > 2 || ( vsArg.length === 2
      && vsArg[ 1 ] !== "--migrate-implementation-identities" )){
      return null;
    }
    return {
      sCommand: "remap",
      vsForward: vsArg.slice( 1 ).includes( "--migrate-implementation-identities" )
        ? [ "--migrate-implementation-identities" ] : []
    };
  }
  if( sFlag === "--split-parts" ){
    return { sCommand: "concord-migrate", vsForward: [ "--split-parts", ...vsArg.slice( 1 ) ] };
  }
  if( asQueryFlags.has( sFlag )){
    return { sCommand: "query", vsForward: vsArg };
  }
  return null;
};

module.exports = { faCommand, sUsage };
