"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sDirRepo = path.join( __dirname, ".." );
const sPathConcord = path.join( sDirRepo, "bin", "concord" );
const sPathLegacySpecMap = path.join( sDirRepo, "bin", "spec-map" );
const sPathSpecCoverage = path.join( sDirRepo, "bin", "spec-coverage" );

const faCanonicalMapArgs = ( vsArg ) => {
  const vs = vsArg;
  if( new Set([
    "diagnostics", "query", "validate", "remap", "clean", "migrate"
  ]).has( vs[ 0 ] )){ return vs;}
  if( vs.length === 0 || !vs[ 0 ].startsWith( "--" )){
    return [ "diagnostics", ...vs ];
  }
  const sFlag = vs[ 0 ];
  if( sFlag === "--assign" ){ return [ "remap", ...vs.slice( 1 ) ];}
  if( sFlag === "--clear-cache" ){ return [ "clean", ...vs.slice( 1 ) ];}
  if( sFlag === "--split-parts" ){
    return [ "migrate", "--split-parts", ...vs.slice( 1 ) ];
  }
  if( sFlag === "--validate" ){ return [ "validate", ...vs.slice( 1 ) ];}
  return [ "query", ...vs ];
};

const fsCanonicalMapOutput = ( vsArg, sOutput ) => sOutput;

const fzCanonicalMapInProcess = (
  vsArg, sDirRoot, fWrite, fWriteErr
) => {
  const [ sCommand, ...vsCommandArg ] = faCanonicalMapArgs( vsArg );
  const sModule = sCommand === "migrate" ? "concord-migrate" : sCommand;
  const { fzMain } = require( `../scripts/${sModule}.js` );
  return fzMain( vsCommandArg, sDirRoot, fWrite, fWriteErr );
};

const fzCleanMapCache = ( sDirRoot ) => {
  const { spawnSync } = require( "child_process" );
  return spawnSync( process.execPath, [ sPathConcord, "clean" ], {
    cwd: sDirRoot, encoding: "utf8"
  });
};

const aCoverageFixture = {
  runs: [
    { name: "root", directory: "." },
    { name: "web", directory: "packages/web-client" }
  ],
  commands_before: [],
  source_directories: [ "src", "packages/*/src", "scripts", "eval" ],
  review_file: "spec-coverage-review.md"
};

const aConfigFixture = {
  name: "Fixture",
  suites: [
    { name: "root", directories: [ "test" ] },
    { name: "web", directories: [ "packages/web-client/test" ] },
    { name: "remote-pacts", directories: [ "packages/remote-pacts/test" ] }
  ],
  languages: [ "javascript", "css" ],
  read_directories: [ "src", "scripts", "test", "packages/*", "lib", "web" ],
  ignored_directories: [ "node_modules" ],
  record_file: "test/interactive-passes.jsonl"
};

const fsConcordJson = ( aOverride ) => JSON.stringify(
  { ...aConfigFixture, ...( aOverride || {}) }, null, 2
) + "\n";

const fWriteConcord = ( sDir, aOverride ) => {
  fs.mkdirSync( sDir, { recursive: true });
  fs.writeFileSync(
    path.join( sDir, "concord.json" ), fsConcordJson( aOverride )
  );
};

module.exports = {
  sPathLegacySpecMap,
  sPathConcord,
  sPathSpecCoverage,
  faCanonicalMapArgs,
  fsCanonicalMapOutput,
  fzCanonicalMapInProcess,
  fzCleanMapCache,
  aConfigFixture,
  aCoverageFixture,
  fsConcordJson,
  fWriteConcord
};
