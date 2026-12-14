"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sDirRepo = path.join( __dirname, ".." );
const sPathConcord = path.join( sDirRepo, "bin", "concord" );
const sPathSpecCoverage = path.join( sDirRepo, "bin", "spec-coverage" );

const fzCommandInProcess = (
  vsArg, sDirRoot, fWrite, fWriteErr
) => {
  const [ sCommand, ...vsCommandArg ] = vsArg;
  if( !sCommand ){
    throw new Error( "fzCommandInProcess requires a canonical command" );
  }
  const sModule = sCommand === "migrate" ? "concord-migrate" : sCommand;
  const { fzMain } = require( `../scripts/${sModule}.js` );
  return fzMain( vsCommandArg, sDirRoot, fWrite, fWriteErr );
};

const fzCleanCache = ( sDirRoot ) => {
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
  sPathConcord,
  sPathSpecCoverage,
  fzCommandInProcess,
  fzCleanCache,
  aConfigFixture,
  aCoverageFixture,
  fsConcordJson,
  fWriteConcord
};
