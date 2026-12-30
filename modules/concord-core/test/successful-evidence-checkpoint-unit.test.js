"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );
const { execFileSync } = require( "child_process" );
const {
  faCheckFreshness, faCheckpointRead, fsInputDigest, fsPathCheckpoint,
  faInputIdentity, fbInputRoot, fzWriteCheckpoint
} = require( "../scripts/successful-evidence-checkpoint.js" );

const fGit = ( sRoot, ...vsArg ) => execFileSync( "git", vsArg, {
  cwd: sRoot, encoding: "utf8", stdio: [ "ignore", "pipe", "ignore" ]
}).trim();
const fWrite = ( sRoot, sPath, sText ) => {
  const sFull = path.join( sRoot, sPath );
  fs.mkdirSync( path.dirname( sFull ), { recursive: true } );
  fs.writeFileSync( sFull, sText );
};

let sRoot;
beforeEach(() => {
  sRoot = fs.mkdtempSync( path.join( os.tmpdir(), "concord-evidence-" ) );
  fWrite( sRoot, "src/a.js", "exports.value = 1;\n" );
  fWrite( sRoot, "README.md", "old docs\n" );
  fGit( sRoot, "init", "-q" );
  fGit( sRoot, "config", "user.name", "Concord Test" );
  fGit( sRoot, "config", "user.email", "concord-test@example.invalid" );
  fGit( sRoot, "add", "." );
  fGit( sRoot, "commit", "-qm", "baseline" );
});
afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true } ));

// @proves s-rhsw7w
// @proves s-5pc144
// @proves s-1vo1o0
// @proves s-2co0nv
// @proves s-r8azd8
// @proves s-j5wqsw
// @proves s-jeesk8
// @proves s-tn5m8r
// @proves s-0vexf4
/* {#ut-5cgqus} */ test( "reuses saved evidence without reading unchanged inputs", () => {
  const aRecord = fzWriteCheckpoint( sRoot, "validate", {
    sPolicy: "gate-v1", vaInput: [{ sPath: "src/a.js", sText: "exports.value = 1;\n" }],
    vaArtifact: [ "#s-aaaaaa" ], aEvidence: { cChecks: 4 }
  });
  assert.ok( aRecord );
  const aFresh = faCheckFreshness( sRoot, "validate", "gate-v1" );
  assert.equal( aFresh.bReusable, true );
  assert.equal( aFresh.vaChangedPath.length, 0 );
  assert.equal( faCheckpointRead( sRoot, "validate" ).sId, aRecord.sId );
  assert.deepEqual( faCheckpointRead( sRoot, "validate" ).vaArtifact,
    [ "#s-aaaaaa" ] );
  assert.ok( fs.existsSync( fsPathCheckpoint( sRoot, "validate" ) ) );
});

// @proves s-jeesk8
// @proves s-t9nvvu
// @proves s-ezs63s
/* {#ut-22sfob} */ test( "ignores a changed file outside the saved check inputs", () => {
  fzWriteCheckpoint( sRoot, "coverage", {
    sPolicy: "coverage-v1", vaRoot: [ "src" ],
    vaInput: [{ sPath: "src/a.js", sText: "exports.value = 1;\n" }]
  });
  fWrite( sRoot, "README.md", "new docs\n" );
  assert.equal( faCheckFreshness( sRoot, "coverage", "coverage-v1" ).bReusable, true );
});

// @proves s-tn5m8r
// @proves s-wcxhet
// @proves s-uejiax
/* {#ut-w2scqy} */ test( "hashes a changed candidate and reports only changed relevant paths", () => {
  fzWriteCheckpoint( sRoot, "test", {
    sPolicy: "test-v1", vaInput: [{ sPath: "src/a.js", sText: "exports.value = 1;\n" }]
  });
  fWrite( sRoot, "src/a.js", "exports.value = 2;\n" );
  const aFresh = faCheckFreshness( sRoot, "test", "test-v1" );
  assert.equal( aFresh.bReusable, false );
  assert.deepEqual( aFresh.vaChangedPath, [ "src/a.js" ] );
});

// @proves s-tn5m8r
// @proves s-u8d2zf
/* {#ut-a3q9v6} */ test( "treats unchanged metadata as the fast candidate check and catches deleted inputs", () => {
  fWrite( sRoot, "src/retired.js", "exports.retired = true;\n" );
  fGit( sRoot, "add", "src/retired.js" );
  fGit( sRoot, "commit", "-qm", "add source that is absent before checkpoint" );
  fs.rmSync( path.join( sRoot, "src/retired.js" ));
  fzWriteCheckpoint( sRoot, "coverage", {
    sPolicy: "coverage-v1", vaRoot: [ "src" ],
    vaInput: [{ sPath: "src/a.js", sText: "exports.value = 1;\n" }]
  });
  expect( faCheckFreshness( sRoot, "coverage", "coverage-v1" ).bReusable )
    .toBe( true );

  const sOriginal = "exports.value = 1;\n";
  fWrite( sRoot, "src/a.js", "exports.value = 2;\n" );
  fzWriteCheckpoint( sRoot, "test", {
    sPolicy: "test-v1", vaInput: [{ sPath: "src/a.js", sText: sOriginal }]
  });
  expect( faCheckFreshness( sRoot, "test", "test-v1" ).bReusable ).toBe( true );
  fs.rmSync( path.join( sRoot, "src/a.js" ));
  expect( faCheckFreshness( sRoot, "test", "test-v1" )).toMatchObject({
    bReusable: false, vaChangedPath: [ "src/a.js" ]
  });
});

// @proves s-5pc144
// @proves s-1vo1o0
// @proves s-yiljpl
// @proves s-547d6f
/* {#ut-zzkhnn} */ test( "rejects incompatible and failed records without overwriting prior evidence", () => {
  const aSaved = fzWriteCheckpoint( sRoot, "validate", {
    sPolicy: "gate-v1", vaInput: [{ sPath: "src/a.js", sText: "exports.value = 1;\n" }]
  });
  assert.equal( fzWriteCheckpoint( sRoot, "validate", {
    sPolicy: "gate-v2", sResult: "fail", vaInput: []
  }), null );
  assert.equal( faCheckpointRead( sRoot, "validate" ).sId, aSaved.sId );
  assert.equal( faCheckFreshness( sRoot, "validate", "gate-v2" ).bReusable, false );
});

// @proves s-1vo1o0
// @proves s-547d6f
/* {#ut-m8k2c5} */ test( "keeps the previous record when atomic replacement fails", () => {
  const aSaved = fzWriteCheckpoint( sRoot, "validate", {
    sPolicy: "gate-v1", vaInput: [{ sPath: "src/a.js",
      sText: "exports.value = 1;\n" }]
  });
  const fRename = jest.spyOn( fs, "renameSync" ).mockImplementation(() => {
    throw new Error( "simulated rename failure" );
  });
  const fRmOriginal = fs.rmSync.bind( fs );
  const fRm = jest.spyOn( fs, "rmSync" ).mockImplementation(( sPath, aOptions ) => {
    if( String( sPath ).endsWith( ".tmp" )){
      throw new Error( "simulated cleanup failure" );
    }
    return fRmOriginal( sPath, aOptions );
  });
  try{
    expect( fzWriteCheckpoint( sRoot, "validate", {
      sPolicy: "gate-v1", vaInput: [{ sPath: "src/a.js",
        sText: "exports.value = 2;\n" }]
    })).toBeNull();
    expect( faCheckpointRead( sRoot, "validate" ).sId ).toBe( aSaved.sId );
  } finally { fRm.mockRestore(); fRename.mockRestore(); }
});

// @proves s-yiljpl
/* {#ut-vbogjm} */ test( "stores separate granular records for separate checks", () => {
  fzWriteCheckpoint( sRoot, "validate", {
    sPolicy: "gate-v1", vaInput: [{ sPath: "src/a.js", sText: "exports.value = 1;\n" }],
    vaArtifact: [ "#s-aaaaaa" ]
  });
  fzWriteCheckpoint( sRoot, "test", {
    sPolicy: "test-v1", vaInput: [{ sPath: "src/a.js", sText: "exports.value = 1;\n" }],
    vaArtifact: [ "#ut-bbbbbb" ]
  });
  assert.deepEqual( faCheckpointRead( sRoot, "validate" ).vaArtifact, [ "#s-aaaaaa" ] );
  assert.deepEqual( faCheckpointRead( sRoot, "test" ).vaArtifact, [ "#ut-bbbbbb" ] );
});

// @proves s-547d6f
/* {#ut-y9x5sa} */ test( "does not treat missing saved evidence as a pass", () => {
  const aFresh = faCheckFreshness( sRoot, "coverage", "coverage-v1" );
  assert.equal( aFresh.bReusable, false );
  assert.equal( aFresh.aPrevious, undefined );
  assert.match( aFresh.sReason, /no compatible successful checkpoint/u );
});

// @proves s-jeesk8
// @proves s-ezs63s
/* {#ut-0169on} */ test( "a package version-only edit does not invalidate test inputs", () => {
  const sOld = JSON.stringify({ name: "example", version: "1.0.0", scripts: { test: "jest" }});
  const sNew = JSON.stringify({ name: "example", version: "1.0.1", scripts: { test: "jest" }});
  fWrite( sRoot, "package.json", sOld );
  fGit( sRoot, "add", "package.json" );
  fGit( sRoot, "commit", "-qm", "add package" );
  fzWriteCheckpoint( sRoot, "test", {
    sPolicy: "test-v1", vaInput: [{ sPath: "package.json", sText: sOld,
      sKind: "config", sHash: fsInputDigest( "package.json", sOld ) }]
  });
  fWrite( sRoot, "package.json", sNew );
  assert.equal( faCheckFreshness( sRoot, "test", "test-v1" ).bReusable, true );
});

// @proves s-tn5m8r
/* {#ut-k7p3d1} */ test( "falls back to raw package bytes and records missing input identities", () => {
  const sMalformedPackage = "{ not json";
  expect( fsInputDigest( "package.json", sMalformedPackage )).toBe(
    fsInputDigest( "README.md", sMalformedPackage )
  );
  expect( faInputIdentity( sRoot, { sPath: "missing/input.js" })).toMatchObject({
    sPath: "missing/input.js", sKind: "artifact", sHash: "<missing>",
    nSize: null, sMtimeNs: null, vaArtifact: []
  });
  expect( fbInputRoot( "src/nested/a.js", [ { path: "src/*" } ])).toBe( true );
  expect( fbInputRoot( "docs/a.md", [ "src" ])).toBe( false );
});

// @proves s-jeesk8
// @proves s-ezs63s
/* {#ut-iiejiy} */ test( "a lockfile root version-only edit does not invalidate test inputs", () => {
  const aOld = { name: "example", version: "1.0.0", lockfileVersion: 3,
    packages: { "": { name: "example", version: "1.0.0" },
      "node_modules/jest": { version: "30.0.0" } }};
  const aNew = { ...aOld, version: "1.0.1", packages: {
    ...aOld.packages, "": { ...aOld.packages[ "" ], version: "1.0.1" }
  }};
  const sOld = JSON.stringify( aOld );
  fWrite( sRoot, "package-lock.json", sOld );
  fGit( sRoot, "add", "package-lock.json" );
  fGit( sRoot, "commit", "-qm", "add lockfile" );
  fzWriteCheckpoint( sRoot, "test", {
    sPolicy: "test-v1", vaInput: [{ sPath: "package-lock.json", sText: sOld,
      sKind: "config", sHash: fsInputDigest( "package-lock.json", sOld ) }]
  });
  fWrite( sRoot, "package-lock.json", JSON.stringify( aNew ));
  assert.equal( faCheckFreshness( sRoot, "test", "test-v1" ).bReusable, true );
});

// @proves s-j5wqsw
/* {#ut-88hdin} */ test( "a new file under a saved module root invalidates the checkpoint", () => {
  fzWriteCheckpoint( sRoot, "validate", {
    sPolicy: "gate-v1", vaRoot: [ "src" ],
    vaInput: [{ sPath: "src/a.js", sText: "exports.value = 1;\n" }]
  });
  fWrite( sRoot, "src/new.js", "exports.next = true;\n" );
  const aFresh = faCheckFreshness( sRoot, "validate", "gate-v1" );
  assert.equal( aFresh.bReusable, false );
  assert.deepEqual( aFresh.vaChangedPath, [ "src/new.js" ] );
});
