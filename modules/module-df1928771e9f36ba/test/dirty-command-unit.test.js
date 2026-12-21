"use strict";

const assert = require( "assert" );
const { fzMain } = require( "../scripts/dirty-command.js" );

// @proves s-d2v8qa
// @proves s-m3q8zr
/* {#ut-e4m8qn} */ test( "dirty resolves inputs and durably queues the indexed roots", () => {
  const vaOutput = [];
  let aSaved;
  const nExit = fzMain([ "#s-abc123", "src/a.js" ], "/project",
    ( s ) => vaOutput.push( s ), ( s ) => vaOutput.push( s ), {
      faContextModel: () => ({ sProblem: null,
        reader: { sDirRoot: "/project" }, aModel: {} }),
      fInvalidateCachedFiles: () => {},
      faCurrentSnapshot: () => ({}),
      faPreviousSnapshot: () => null,
      faResolveInputs: () => ({
        vaPath: [ "src/a.js" ], vaTag: [ "#s-abc123" ], vaProblem: []
      }),
      faAddDirty: ( sRoot, aDirty ) => {
        aSaved = { sRoot, aDirty };
        return { sProblem: null, aDirty: { vaPath: aDirty.vaPath,
          vaTag: aDirty.vaTag }};
      }
    });
  assert.strictEqual( nExit, 0 );
  assert.deepStrictEqual( aSaved, { sRoot: "/project", aDirty: {
    vaPath: [ "src/a.js" ], vaTag: [ "#s-abc123" ]
  }});
  assert.match( vaOutput.join( "" ), /queued 1 tags and 1 files/u );
});

// @proves s-d2v8qa
/* {#ut-6v2m9r} */ test( "dirty prints help and rejects missing or unsupported arguments", () => {
  const vaOutput = [];
  const fWrite = ( s ) => vaOutput.push( s );
  assert.strictEqual( fzMain([ "--help" ], "/project", fWrite ), 0 );
  assert.match( vaOutput.join( "" ), /usage: concord dirty/u );
  vaOutput.length = 0;
  assert.strictEqual( fzMain([], "/project", fWrite ), 2 );
  assert.strictEqual( fzMain([ "--unexpected" ], "/project", fWrite ), 2 );
  assert.strictEqual( vaOutput.length, 2 );
});

// @proves s-d2v8qa
/* {#ut-4t7p2n} */ test( "dirty reports cache invalidation errors before reading the index", () => {
  const vaOutput = [];
  const nExit = fzMain([ "src/a.js" ], "/project", () => {},
    ( s ) => vaOutput.push( s ), {
      fInvalidateCachedFiles: () => { throw new Error( "cache denied" ); },
      faContextModel: () => { throw new Error( "must not read index" ); }
    });
  assert.strictEqual( nExit, 1 );
  assert.match( vaOutput.join( "" ), /cannot invalidate requested file parse: cache denied/u );
});

// @proves s-d2v8qa
/* {#ut-8c5w1j} */ test( "dirty reports context, input-resolution, and worklist failures", () => {
  const vaOutput = [];
  const fWriteErr = ( s ) => vaOutput.push( s );
  const aBase = { fInvalidateCachedFiles: () => {},
    faContextModel: () => ({ sProblem: "index unavailable" }) };
  assert.strictEqual( fzMain([ "src/a.js" ], "/project", () => {}, fWriteErr, aBase ), 2 );
  assert.match( vaOutput.pop(), /index unavailable/u );
  const aInputsFail = { ...aBase, faContextModel: () => ({ reader: {}, aModel: {} }),
    faCurrentSnapshot: () => ({}), faPreviousSnapshot: () => null,
    faResolveInputs: () => ({ vaProblem: [ "missing file" ] }) };
  assert.strictEqual( fzMain([ "src/missing.js" ], "/project", () => {}, fWriteErr, aInputsFail ), 2 );
  assert.match( vaOutput.pop(), /missing file/u );
  const aSaveFail = { ...aInputsFail,
    faResolveInputs: () => ({ vaPath: [ "src/a.js" ], vaTag: [], vaProblem: [] }),
    faAddDirty: () => ({ sProblem: "disk full", aDirty: {} }) };
  assert.strictEqual( fzMain([ "src/a.js" ], "/project", () => {}, fWriteErr, aSaveFail ), 1 );
  assert.match( vaOutput.pop(), /unable to write dirty worklist: disk full/u );
});

// @proves s-f2m7kc
/* {#ut-8v3c1q} */ test( "set validates syntax before resolving or writing", () => {
  const { fzMain: fzSet } = require( "../scripts/concord-set.js" );
  const vaOutput = [];
  const nExit = fzSet([ "bad", "src/a.js", "payload" ], "/project",
    ( s ) => vaOutput.push( s ), ( s ) => vaOutput.push( s ));
  assert.strictEqual( nExit, 2 );
  assert.match( vaOutput.join( "" ), /usage: concord set/u );
});
