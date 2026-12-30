"use strict";

const assert = require( "assert" );
const crypto = require( "crypto" );
const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );
const {
  fvsPreflightImplementationIdentity,
  fvsLineImplementationIdentity
} = require( "../scripts/implementation-identity-remapping.js" );

const sDirRepo = path.join( __dirname, "../../.." );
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
// @proves s-bnd023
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

// @proves s-hjbk70
/* {#ut-t2ytcz} */ test( "remap does not require implementation identities for test implementation references", () => {
  const sPath = path.join( sDirRoot, "test", "implementation.test.js" );
  fs.writeFileSync( sPath,
    `// @implements ${sStatementId}@${sStatementHash}\n`
    + `// @proves ${sStatementId}@${sStatementHash}\n`
    + '/* {#ut-111111} */ test( "test implementation", () => {} );\n' );
  const aConfig = JSON.parse( fs.readFileSync(
    path.join( sDirRoot, "concord.json" ), "utf8"
  ));
  aConfig.implementation_identity_version = 1;
  fs.writeFileSync( path.join( sDirRoot, "concord.json" ),
    JSON.stringify( aConfig, null, 2 ) + "\n" );

  const aRun = fRunReamp();
  assert.strictEqual( aRun.status, 0, aRun.stderr );
  assert.strictEqual( fs.readFileSync( sPath, "utf8" ).includes( "#im-" ), false );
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

  const aConfigWrites = new Map();
  const aConfigReader = {
    aConfig: { nImplementationIdentityVersion: 0 },
    fsTextAt: () => '{\n  "implementation_identity_version": 0\n}\n',
    fWriteText: ( sPath, sText ) => aConfigWrites.set( sPath, sText )
  };
  fvsLineImplementationIdentity( aConfigReader, {
    aFiles: { aConfig: { nImplementationIdentityVersion: 0 } },
    aLines: { vaImplementationIdentityBad: [], vaImplementationGroup: [] }
  }, true );
  assert.strictEqual( JSON.parse( aConfigWrites.get( "concord.json" ))
    .implementation_identity_version, 1 );

  const sConfigText = JSON.stringify({
    name: 'valid config text containing "implementation_identity_version": nope'
  });
  const aLookalikeWrites = new Map();
  const aLookalikeReader = {
    aConfig: {},
    fsTextAt: () => sConfigText,
    fWriteText: ( sPath, sText ) => aLookalikeWrites.set( sPath, sText )
  };
  fvsLineImplementationIdentity( aLookalikeReader, {
    aFiles: { aConfig: {} },
    aLines: { vaImplementationIdentityBad: [], vaImplementationGroup: [] }
  }, true );
  assert.strictEqual( JSON.parse( aLookalikeWrites.get( "concord.json" ))
    .implementation_identity_version, 1 );

  const aInvalidVersionWrites = [];
  const aInvalidVersionReader = {
    aConfig: {},
    fsTextAt: () => '{"implementation_identity_version":"bad"}',
    fWriteText: ( ...vaArg ) => aInvalidVersionWrites.push( vaArg )
  };
  expect(() => fvsLineImplementationIdentity( aInvalidVersionReader, {
    aFiles: { aConfig: {} },
    aLines: { vaImplementationIdentityBad: [], vaImplementationGroup: [] }
  }, true )).toThrow();
  expect( aInvalidVersionWrites ).toEqual([]);
});

// @proves s-bnd023
// @proves s-q69lmx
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
  assert.match( aRun.stdout,
    /src\/implementation\.js:1  implementation group has no persistent #im- identity marker/
  );
});

// @proves s-3a2w97
/* {#ut-wgmxka} */ test( "implementation identity preflight accepts valid markers and rejects bad ones", () => {
  const aValidModel = {
    aFiles: { aConfig: { nImplementationIdentityVersion: 1 } },
    aLines: { vaImplementationIdentityBad: [] }
  };
  expect( fvsPreflightImplementationIdentity( aValidModel, false ) )
    .toBeUndefined();

  const aInvalidModel = {
    aFiles: { aConfig: { nImplementationIdentityVersion: 1 } },
    aLines: { vaImplementationIdentityBad: [
      { sPath: "src/one.js", nLine: 4,
        sProblem: "duplicate implementation-group identity" },
      { sPath: "src/two.js", nLine: 9,
        sProblem: "implementation-group identity marker is misplaced" }
    ] }
  };
  expect(() => fvsPreflightImplementationIdentity( aInvalidModel, false ))
    .toThrow(/src\/one\.js:4 duplicate implementation-group identity/);

  const aMigrationModel = {
    aFiles: { aConfig: { nImplementationIdentityVersion: undefined } },
    aLines: { vaImplementationIdentityBad: [{
      sPath: "src/legacy.js", nLine: 1,
      sProblem: "implementation group has no persistent #im- identity marker"
    }] }
  };
  expect( fvsPreflightImplementationIdentity( aMigrationModel, true ) )
    .toBeUndefined();
});

// @proves s-03zimm
// @proves s-w9e7ta
// @proves s-q69lmx
// @proves s-ldd87r
// @proves s-6l6aqw
/* {#ut-z1e989} */ test( "implementation identity materialization writes the generated marker", () => {
  const aFile = {
    sPath: "src/new-implementation.js",
    sText: "// @implements s-im0001\nfunction work() {}\n",
    bSide: false
  };
  const aGroup = {
    sPath: aFile.sPath,
    bFileWide: false,
    bSide: false,
    nLastLine: 1,
    aMarker: { bPlaceholder: true, nLine: 2 },
    vaRef: [{ nSourceStartLine: 2, nSourceEndLine: 3 }],
    sId: null,
    aFile
  };
  const aWrites = new Map();
  const aReader = {
    aConfig: { nImplementationIdentityVersion: 1 },
    fWriteText: ( sPath, sText ) => aWrites.set( sPath, sText )
  };
  const aModel = {
    aFiles: { aConfig: { nImplementationIdentityVersion: 1 } },
    aLines: {
      vaImplementationIdentityBad: [{
        sPath: aFile.sPath, nLine: 2,
        sProblem: "implementation-group identity is a placeholder; run concord remap"
      }],
      vaImplementationGroup: [aGroup]
    }
  };

  const vaResult = fvsLineImplementationIdentity( aReader, aModel );
  expect( vaResult ).toHaveLength( 1 );
  expect( vaResult[ 0 ] ).toMatch(
    /^src\/new-implementation\.js:2  #im-[a-f0-9]{8}\n$/
  );
  const sWritten = aWrites.get( aFile.sPath );
  expect( sWritten ).toMatch(/^\/\/ @implements s-im0001\n\/\/ #im-[a-f0-9]{8}\n/);

  for( const [ sPath, sDirective, reMarker ] of [
    [ "src/shell.py", "# @implements s-im0001", /^# #im-[a-f0-9]{8}$/m ],
    [ "src/native.c", "/* @implements s-im0001 */", /^\/\* #im-[a-f0-9]{8} \*\/$/m ],
    [ "src/page.html", "<!-- @implements s-im0001 -->", /^<!-- #im-[a-f0-9]{8} -->$/m ]
  ]){
    const aVariantFile = {
      sPath, sText: sDirective + "\nsource\n", bSide: false
    };
    const aVariantGroup = {
      ...aGroup, sPath, aFile: aVariantFile
    };
    const aVariantModel = {
      aFiles: { aConfig: { nImplementationIdentityVersion: 1 } },
      aLines: {
        vaImplementationIdentityBad: [],
        vaImplementationGroup: [ aVariantGroup ]
      }
    };
    fvsLineImplementationIdentity( aReader, aVariantModel );
    expect( aWrites.get( sPath )).toMatch( reMarker );
  }

  const sCollisionPath = "src/collision.js";
  const sCollisionId = crypto.createHash( "sha256" )
    .update( `${sCollisionPath}:L2-L2`, "utf8" ).digest( "hex" ).slice( 0, 8 );
  const aCollisionFile = {
    sPath: sCollisionPath,
    sText: "// @implements s-im0001\nfunction old() {}\n",
    bSide: false
  };
  const aLegacyGroup = {
    sPath: sCollisionPath, bFileWide: false, bSide: false,
    nLastLine: 1, aMarker: null,
    vaRef: [{ nSourceStartLine: 2, nSourceEndLine: 3 }],
    sId: null, aFile: aCollisionFile
  };
  const aExistingGroup = {
    ...aLegacyGroup, sPath: "src/existing.js", sId: sCollisionId,
    aMarker: { sId: sCollisionId }
  };
  const aCollisionWrites = [];
  const aCollisionReader = {
    aConfig: {},
    fsTextAt: () => "{}",
    fWriteText: ( ...vaArg ) => aCollisionWrites.push( vaArg )
  };
  const aCollisionModel = {
    aLines: { vaImplementationIdentityBad: [],
      vaImplementationGroup: [ aLegacyGroup, aExistingGroup ] }
  };
  expect(() => fvsLineImplementationIdentity(
    aCollisionReader, aCollisionModel, true
  )).toThrow( /implementation identity collision/ );
  expect( aCollisionWrites ).toEqual([]);

  const sNonce = "00".repeat( 16 );
  const sNoncePath = "src/nonce-collision.js";
  const sNonceId = crypto.createHash( "sha256" ).update(
    `${sNoncePath}:L2-L2:${sNonce}`, "utf8"
  ).digest( "hex" ).slice( 0, 8 );
  const aNonceFile = {
    sPath: sNoncePath,
    sText: "// @implements s-im0001\nfunction newWork() {}\n",
    bSide: false
  };
  const aNonceGroup = {
    sPath: sNoncePath, bFileWide: false, bSide: false,
    nLastLine: 1, aMarker: { bPlaceholder: true, nLine: 2 },
    vaRef: [{ nSourceStartLine: 2, nSourceEndLine: 3 }],
    sId: null, aFile: aNonceFile
  };
  const aNonceCollisionGroup = {
    ...aNonceGroup, sPath: "src/occupied.js", sId: sNonceId,
    aMarker: { sId: sNonceId }
  };
  const aNonceWrites = [];
  const aNonceReader = {
    aConfig: { nImplementationIdentityVersion: 1 },
    fWriteText: ( ...vaArg ) => aNonceWrites.push( vaArg )
  };
  const aNonceModel = {
    aLines: { vaImplementationIdentityBad: [], vaImplementationGroup: [
      aNonceGroup, aNonceCollisionGroup
    ] }
  };
  const fRandomBytes = jest.spyOn( crypto, "randomBytes" )
    .mockReturnValue( Buffer.from( sNonce, "hex" ));
  try {
    expect(() => fvsLineImplementationIdentity(
      aNonceReader, aNonceModel
    )).toThrow( /unable to generate a unique implementation-group identity/ );
    expect( fRandomBytes ).toHaveBeenCalledTimes( 32 );
    expect( aNonceWrites ).toEqual([]);
  }
  finally { fRandomBytes.mockRestore(); }

  const aUnsupportedFile = {
    sPath: "src/unsupported.txt",
    sText: "@implements s-im0001\nsource\n", bSide: false
  };
  const aUnsupportedGroup = {
    ...aGroup, sPath: aUnsupportedFile.sPath, aFile: aUnsupportedFile
  };
  const aUnsupportedWrites = [];
  const aUnsupportedReader = {
    aConfig: { nImplementationIdentityVersion: 1 },
    fWriteText: ( ...vaArg ) => aUnsupportedWrites.push( vaArg )
  };
  expect(() => fvsLineImplementationIdentity( aUnsupportedReader, {
    aLines: { vaImplementationIdentityBad: [],
      vaImplementationGroup: [ aUnsupportedGroup ] }
  })).toThrow( /cannot write an implementation identity beside this language directive/ );
  expect( aUnsupportedWrites ).toEqual([]);

  [ null, "not json" ].forEach(( sConfigText ) => {
    const aInvalidConfigWrites = [];
    const aInvalidConfigReader = {
      aConfig: { nImplementationIdentityVersion: 0 },
      fsTextAt: () => sConfigText,
      fWriteText: ( ...vaArg ) => aInvalidConfigWrites.push( vaArg )
    };
    expect(() => fvsLineImplementationIdentity( aInvalidConfigReader, {
      aFiles: { aConfig: { nImplementationIdentityVersion: 0 } },
      aLines: { vaImplementationIdentityBad: [],
        vaImplementationGroup: [ aGroup ] }
    }, true )).toThrow( /concord\.json is not a JSON object/ );
    expect( aInvalidConfigWrites ).toEqual([]);
  });
});
