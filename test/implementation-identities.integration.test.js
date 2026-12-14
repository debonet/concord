"use strict";

const assert = require( "assert" );
const crypto = require( "crypto" );
const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirRoot = path.join( sDirRepo, "tmp", "implementation-identities-integration-" + process.pid );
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

// @proves s-w9e7ta
// @proves s-e86s05
// @proves s-mhktj1
// @proves s-ovfhvf
// @proves s-3a2w97
// @proves s-03zimm
/* {#it-ka2nqk} */ test( "remap materializes the legacy identity and preserves it after a move", () => {
  const sPath = path.join( sDirRoot, "src", "implementation.js" );
  fs.writeFileSync( sPath,
    `// @implements ${sStatementId}@${sStatementHash}\nfunction legacy() {}\n` );

  const aMigration = fRunReamp([ "--migrate-implementation-identities" ]);
  assert.strictEqual( aMigration.status, 0, aMigration.stderr );
  assert.match( fs.readFileSync( sPath, "utf8" ),
    new RegExp( `// #im-${sLegacyIdentity}\\n` ));
  assert.strictEqual( JSON.parse( fs.readFileSync(
    path.join( sDirRoot, "concord.json" ), "utf8"
  )).implementation_identity_version, 1 );

  const sMoved = path.join( sDirRoot, "src", "moved.js" );
  fs.renameSync( sPath, sMoved );
  const sMovedBefore = fs.readFileSync( sMoved, "utf8" );
  const aAgain = fRunReamp();
  assert.strictEqual( aAgain.status, 0, aAgain.stderr );
  assert.strictEqual( fs.readFileSync( sMoved, "utf8" ), sMovedBefore );
  assert.match( sMovedBefore, new RegExp( `// #im-${sLegacyIdentity}\\n` ));
});

// @proves s-0hpg5i
/* {#it-3jstkx} */ test( "remap replaces an explicit identity placeholder", () => {
  const sPath = path.join( sDirRoot, "src", "implementation.js" );
  fs.writeFileSync( sPath,
    `// @implements ${sStatementId}@${sStatementHash}\n// #im-?\nfunction work() {}\n` );
  const aRun = fRunReamp();
  assert.strictEqual( aRun.status, 0, aRun.stderr );
  const sAfter = fs.readFileSync( sPath, "utf8" );
  assert.match( sAfter, /^\/\/ #im-[a-f0-9]{8}$/m );
  assert.doesNotMatch( sAfter, /#im-\?/ );
});

// @proves s-mhktj1
/* {#it-m4rgmc} */ test( "remap associates identity after the full implementation directive group", () => {
  const sPath = path.join( sDirRoot, "src", "implementation.js" );
  const sSource = `// @implements ${sStatementId}@${sStatementHash}\n`
    + "// @tested-by #ut-abcdef\n"
    + "// #im-1234abcd\n"
    + "function work() {}\n";
  fs.writeFileSync( sPath, sSource );

  const aRun = fRunReamp();
  assert.strictEqual( aRun.status, 0, aRun.stderr );
  assert.strictEqual( fs.readFileSync( sPath, "utf8" ),
    sSource.replace( `@implements ${sStatementId}@${sStatementHash}`,
      `@implements ${sStatementId}` )
  );
});

// @proves s-coib03
/* {#it-i89akp} */ test( "remap ignores identity-like text inside JavaScript templates", () => {
  const sPath = path.join( sDirRoot, "src", "implementation.js" );
  const sSource = "const sTemplate = `\n"
    + `// @implements ${sStatementId}@${sStatementHash}\n`
    + "// #im-1234abcd\n"
    + "function generated() {}\n"
    + "`;\n";
  fs.writeFileSync( sPath, sSource );

  const aRun = fRunReamp();
  assert.strictEqual( aRun.status, 0, aRun.stderr );
  assert.strictEqual( fs.readFileSync( sPath, "utf8" ), sSource );
});

// @proves s-zby0sx
// @proves s-coib03
/* {#it-kaorwk} */ test( "remap writes sidecar identities without changing the target", () => {
  const sTarget = "src/package.json";
  const sTargetText = "{\"name\":\"fixture\"}\n";
  fs.writeFileSync( path.join( sDirRoot, sTarget ), sTargetText );
  fs.writeFileSync( path.join( sDirRoot, sTarget + ".concord" ), [
    `--- a/${sTarget}`, `+++ b/${sTarget}`, "@@ -0,0 +1,3 @@",
    `+@implements ${sStatementId}@${sStatementHash}`,
    "+@tested-by #ut-abcdef", "+#im-?", ""
  ].join( "\n" ));

  const aRun = fRunReamp();
  assert.strictEqual( aRun.status, 0, aRun.stderr );
  assert.strictEqual( fs.readFileSync( path.join( sDirRoot, sTarget ), "utf8" ),
    sTargetText );
  const sSidecar = fs.readFileSync(
    path.join( sDirRoot, sTarget + ".concord" ), "utf8"
  );
  assert.match( sSidecar, /^\+#im-[a-f0-9]{8}$/m );
  assert.match( sSidecar,
    /\+@implements s-im0001\n\+@tested-by #ut-abcdef\n\+#im-[a-f0-9]{8}/ );
  assert.doesNotMatch( sSidecar, /#im-\?/ );

  const aRepeat = fRunReamp();
  assert.strictEqual( aRepeat.status, 0, aRepeat.stderr );
  assert.strictEqual( fs.readFileSync(
    path.join( sDirRoot, sTarget + ".concord" ), "utf8"
  ), sSidecar );
});

// @proves s-1829aw
/* {#it-z3g9rr} */ test( "migration refuses duplicate stored IDs before modifying source or settings", () => {
  const sPath = path.join( sDirRoot, "src", "implementation.js" );
  const sOriginal = `// @implements ${sStatementId}@${sStatementHash}\n// #im-1234abcd\n`
    + "function first() {}\n\n"
    + `// @implements ${sStatementId}@${sStatementHash}\n// #im-1234abcd\n`
    + "function second() {}\n";
  fs.writeFileSync( sPath, sOriginal );
  const sConfig = fs.readFileSync( path.join( sDirRoot, "concord.json" ), "utf8" );

  const aRun = fRunReamp([ "--migrate-implementation-identities" ]);
  assert.notStrictEqual( aRun.status, 0 );
  assert.match( aRun.stderr, /duplicate implementation-group identity/ );
  assert.strictEqual( fs.readFileSync( sPath, "utf8" ), sOriginal );
  assert.strictEqual( fs.readFileSync( path.join( sDirRoot, "concord.json" ), "utf8" ), sConfig );
});

// @proves s-1829aw
/* {#it-mv8wav} */ test( "remap rejects a marker separated from its implementation group", () => {
  const sPath = path.join( sDirRoot, "src", "implementation.js" );
  const sOriginal = `// @implements ${sStatementId}@${sStatementHash}\n\n`
    + "// #im-1234abcd\nfunction work() {}\n";
  fs.writeFileSync( sPath, sOriginal );
  const aRun = fRunReamp();
  assert.notStrictEqual( aRun.status, 0 );
  assert.match( aRun.stderr, /not attached to exactly one @implements group/ );
  assert.strictEqual( fs.readFileSync( sPath, "utf8" ), sOriginal );
});
