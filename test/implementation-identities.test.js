"use strict";

const assert = require( "assert" );
const crypto = require( "crypto" );
const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirRoot = path.join( sDirRepo, "tmp", "implementation-identities-" + process.pid );
const sBody = "An implementation group keeps its stored identity when moved.";
const sStatementId = "s-im0001";
const sStatementHash = crypto.createHash( "sha1" ).update( sBody )
  .digest( "hex" ).slice( 0, 7 );
const sLegacyIdentity = crypto.createHash( "sha256" )
  .update( "src/implementation.js:whole-file" ).digest( "hex" ).slice( 0, 8 );

const fRunReamp = ( vsArgs = []) => spawnSync(
  process.execPath,
  [ path.join( sDirRepo, "bin", "remap" ), ...vsArgs ],
  { cwd: sDirRoot, encoding: "utf8" }
);
const fRunDiagnostics = () => spawnSync(
  process.execPath,
  [ path.join( sDirRepo, "bin", "diagnostics" ) ],
  { cwd: sDirRoot, encoding: "utf8" }
);

const fWriteSpec = () => {
  fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, "specs", "identity.md" ),
    `# Persistent identities\n\n* {#${sStatementId} <arch} ${sBody}\n` );
};

beforeEach(() => {
  fs.rmSync( sDirRoot, { recursive: true, force: true });
  fs.mkdirSync( path.join( sDirRoot, "src" ), { recursive: true });
  fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
  fWriteConcord( sDirRoot, {
    spec_directories: [ "specs" ],
    read_directories: [ "src", "test" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ]
  });
  fWriteSpec();
});

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-4iu1qg
// @proves s-mhktj1
// @proves s-ovfhvf
// @proves s-0hpg5i
// @proves s-7uo4ag
/* {#ut-wiv7uj} */ test( "remap assigns an ID to a new group after migration", () => {
  const sPath = path.join( sDirRoot, "src", "implementation.js" );
  fs.writeFileSync( sPath,
    `// @implements ${sStatementId}@${sStatementHash}\n// #im-${sLegacyIdentity}\n`
    + "function legacy() {}\n\n"
    + `// @implements ${sStatementId}@${sStatementHash}\nfunction added() {}\n` );
  fs.writeFileSync( path.join( sDirRoot, "concord.json" ), JSON.stringify({
    name: "Fixture",
    spec_directories: [ "specs" ], read_directories: [ "src" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    ignored_directories: [],
    record_file: "test/interactive-passes.jsonl",
    languages: [ "javascript" ], implementation_identity_version: 1
  }, null, 2 ) + "\n" );

  const aRun = fRunReamp();
  assert.strictEqual( aRun.status, 0, aRun.stderr );
  const sAfter = fs.readFileSync( sPath, "utf8" );
  const vaId = Array.from( sAfter.matchAll( /^\/\/ #im-([a-f0-9]{8})$/gm ),
    ( aMatch ) => aMatch[ 1 ] );
  assert.strictEqual( vaId.length, 2, sAfter );
  assert.strictEqual( vaId[ 0 ], sLegacyIdentity );
  assert.match( vaId[ 1 ], /^[a-f0-9]{8}$/ );
  assert.notStrictEqual( vaId[ 1 ], vaId[ 0 ] );

  const aRepeat = fRunReamp();
  assert.strictEqual( aRepeat.status, 0, aRepeat.stderr );
  const vaIdRepeat = Array.from(
    fs.readFileSync( sPath, "utf8" ).matchAll( /^\/\/ #im-([a-f0-9]{8})$/gm ),
    ( aMatch ) => aMatch[ 1 ]
  );
  assert.deepStrictEqual( vaIdRepeat, vaId );
});

// @proves s-w9e7ta
// @proves s-ovfhvf
// @proves s-unp9g6
/* {#ut-sgq9m9} */ test( "migration stores the legacy ID and preserves it after a move", () => {
  const sPath = path.join( sDirRoot, "src", "implementation.js" );
  const sOriginal = `// @implements ${sStatementId}@${sStatementHash}\n`
    + "function legacy() {}\n\n"
    + `// @implements ${sStatementId}@${sStatementHash}\n`
    + "// #im-1234abcd\nfunction existing() {}\n";
  fs.writeFileSync( sPath, sOriginal );

  const aMigration = fRunReamp([ "--migrate-implementation-identities" ]);
  assert.strictEqual( aMigration.status, 0, aMigration.stderr );
  const sMigrated = fs.readFileSync( sPath, "utf8" );
  assert.match( sMigrated, new RegExp( `// #im-${sLegacyIdentity}\\n` ));
  assert.match( sMigrated, /\/\/ #im-1234abcd\n/ );
  assert.strictEqual( JSON.parse( fs.readFileSync(
    path.join( sDirRoot, "concord.json" ), "utf8"
  )).implementation_identity_version, 1 );

  const sMoved = path.join( sDirRoot, "src", "moved.js" );
  fs.renameSync( sPath, sMoved );
  const sMovedBefore = fs.readFileSync( sMoved, "utf8" );
  const aRepeat = fRunReamp();
  assert.strictEqual( aRepeat.status, 0, aRepeat.stderr );
  assert.strictEqual( fs.readFileSync( sMoved, "utf8" ), sMovedBefore );
});

// @proves s-zby0sx
// @proves s-coib03
/* {#ut-0oyel3} */ test( "remap writes sidecar identities without changing the target", () => {
  const sTarget = "src/package.json";
  const sTargetText = "{\"name\":\"fixture\"}\n";
  const sPathTarget = path.join( sDirRoot, sTarget );
  fs.writeFileSync( sPathTarget, sTargetText );
  fs.writeFileSync( path.join( sDirRoot, sTarget + ".concord" ), [
    `--- a/${sTarget}`, `+++ b/${sTarget}`, "@@ -0,0 +1,3 @@",
    `+@implements ${sStatementId}@${sStatementHash}`,
    "+@tested-by #ut-abcdef", "+#im-?", ""
  ].join( "\n" ));

  const aRun = fRunReamp();
  assert.strictEqual( aRun.status, 0, aRun.stderr );
  assert.strictEqual( fs.readFileSync( sPathTarget, "utf8" ), sTargetText );
  const sSidecar = fs.readFileSync(
    path.join( sDirRoot, sTarget + ".concord" ), "utf8"
  );
  assert.match( sSidecar,
    /\+@implements s-im0001\n\+@tested-by #ut-abcdef\n\+#im-[a-f0-9]{8}/ );
  const aRepeat = fRunReamp();
  assert.strictEqual( aRepeat.status, 0, aRepeat.stderr );
  assert.strictEqual( fs.readFileSync(
    path.join( sDirRoot, sTarget + ".concord" ), "utf8"
  ), sSidecar );
});

// @proves s-cbasgi
/* {#ut-2r1waz} */ test( "diagnostics reports a missing identity after migration is enabled", () => {
  const sPath = path.join( sDirRoot, "src", "implementation.js" );
  fs.writeFileSync( sPath,
    `// @implements ${sStatementId}@${sStatementHash}\nfunction work() {}\n` );
  const sConfigPath = path.join( sDirRoot, "concord.json" );
  const aConfig = JSON.parse( fs.readFileSync( sConfigPath, "utf8" ));
  aConfig.implementation_identity_version = 1;
  fs.writeFileSync( sConfigPath, JSON.stringify( aConfig, null, 2 ) + "\n" );

  const aRun = fRunDiagnostics();
  assert.match( aRun.stdout, /implementation group has no persistent #im- identity marker/ );
});
