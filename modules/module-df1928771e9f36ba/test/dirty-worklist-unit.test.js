"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faReadDirty, faAddDirty, fClearDirty } = require(
  "../scripts/dirty-worklist.js"
);

const fsRoot = () => fs.mkdtempSync(
  path.join( __dirname, "../tmp/", "concord-dirty-" )
);

// @proves s-h5u2fz
// @proves s-t5w9qf
/* {#ut-d7k2pv} */ test( "reads an empty dirty worklist from the project cache", () => {
  const sRoot = fsRoot();
  try{
    fs.mkdirSync( path.join( sRoot, ".git" ));
    assert.deepStrictEqual( faReadDirty( sRoot ), {
      nSchema: 1, vaPath: [], vaTag: [], sProblem: null
    });
  } finally{ fs.rmSync( sRoot, { recursive: true, force: true });}
});

// @proves s-f7n2ac
/* {#ut-r6m1zn} */ test( "refuses malformed worklists without replacing their contents", () => {
  const sRoot = fsRoot();
  try{
    fs.mkdirSync( path.join( sRoot, ".git" ));
    const sPath = path.join( sRoot, ".git/concord/cache/dirty-worklist.json" );
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sPath, "not json\n" );
    const aRead = faReadDirty( sRoot );
    assert.match( aRead.sProblem, /cannot be read/u );
    assert.match( faAddDirty( sRoot, { vaPath: [ "src/a.js" ] }).sProblem,
      /cannot be read/u );
    assert.strictEqual( fs.readFileSync( sPath, "utf8" ), "not json\n" );
  } finally{ fs.rmSync( sRoot, { recursive: true, force: true });}
});

// @proves s-f7n2ac
/* {#ut-2m8x6d} */ test( "rejects valid JSON with an unsupported schema or invalid paths", () => {
  const sRoot = fsRoot();
  try{
    fs.mkdirSync( path.join( sRoot, ".git/concord/cache" ), { recursive: true });
    const sPath = path.join( sRoot, ".git/concord/cache/dirty-worklist.json" );
    for( const aBad of [
      { nSchema: 2, vaPath: [], vaTag: [] },
      { nSchema: 1, vaPath: [ "../escape" ], vaTag: [] },
      { nSchema: 1, vaPath: [], vaTag: [ "#t-invalid" ] }
    ]){
      const sBefore = JSON.stringify( aBad );
      fs.writeFileSync( sPath, sBefore );
      assert.match( faReadDirty( sRoot ).sProblem, /malformed or unsupported/u );
      assert.match( faAddDirty( sRoot, { vaTag: [ "#s-abc123" ] }).sProblem,
        /malformed or unsupported/u );
      assert.strictEqual( fs.readFileSync( sPath, "utf8" ), sBefore );
    }
  } finally{ fs.rmSync( sRoot, { recursive: true, force: true });}
});

// @proves s-a9c4bw
/* {#ut-7p3v9c} */ test( "preserves previous dirty work when an atomic replacement fails", () => {
  const sRoot = fsRoot();
  const fsModule = require( "fs" );
  try{
    fs.mkdirSync( path.join( sRoot, ".git" ));
    faAddDirty( sRoot, { vaPath: [ "src/a.js" ] });
    const fRename = jest.spyOn( fsModule, "renameSync" ).mockImplementation(() => {
      throw new Error( "rename denied" );
    });
    try{
      const aFailed = faAddDirty( sRoot, { vaPath: [ "src/b.js" ] });
      assert.match( aFailed.sProblem, /rename denied/u );
      assert.deepStrictEqual( faReadDirty( sRoot ).vaPath, [ "src/a.js" ] );
    } finally{ fRename.mockRestore();}
  } finally{ fs.rmSync( sRoot, { recursive: true, force: true });}
});

// @proves s-a9c4bw
/* {#ut-a5r8q3} */ test( "adds and deduplicates dirty tags and files", () => {
  const sRoot = fsRoot();
  try{
    fs.mkdirSync( path.join( sRoot, ".git" ));
    assert.strictEqual( faAddDirty( sRoot, {
      vaPath: [ "src/a.js" ], vaTag: [ "#s-abc123" ]
    }).sProblem, null );
    const aNext = faAddDirty( sRoot, {
      vaPath: [ "src/a.js", "spec/a.md" ], vaTag: [ "#s-abc123", "#m-def456" ]
    });
    assert.strictEqual( aNext.sProblem, null );
    assert.deepStrictEqual( faReadDirty( sRoot ), {
      nSchema: 1,
      vaPath: [ "spec/a.md", "src/a.js" ],
      vaTag: [ "#m-def456", "#s-abc123" ], sProblem: null
    });
  } finally{ fs.rmSync( sRoot, { recursive: true, force: true });}
});

// @proves s-q5f9da
// @proves s-x8c3qf
/* {#ut-k2w5n9} */ test( "clears dirty work only when requested", () => {
  const sRoot = fsRoot();
  try{
    fs.mkdirSync( path.join( sRoot, ".git" ));
    faAddDirty( sRoot, { vaPath: [ "spec/a.md" ], vaTag: [ "#s-abc123" ] });
    assert.strictEqual( fClearDirty( sRoot ), null );
    assert.deepStrictEqual( faReadDirty( sRoot ), {
      nSchema: 1, vaPath: [], vaTag: [], sProblem: null
    });
  } finally{ fs.rmSync( sRoot, { recursive: true, force: true });}
});

// @proves s-x8c3qf
/* {#ut-w7k2p9} */ test( "reports failure when dirty-worklist clearing is denied", () => {
  const sRoot = fsRoot();
  const fRemove = jest.spyOn( fs, "rmSync" ).mockImplementationOnce(() => {
    throw new Error( "unlink denied" );
  });
  try{
    assert.strictEqual( fClearDirty( sRoot ), "unlink denied" );
  } finally{
    fRemove.mockRestore();
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
