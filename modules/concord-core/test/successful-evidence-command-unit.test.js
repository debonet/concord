"use strict";

const assert = require( "assert" );
const path = require( "path" );
const { fzMain: fzValidate } = require( "../scripts/validate-command.js" );
const { fzMain: fzTest } = require( "../scripts/incremental-test-command.js" );
const { fzMain: fzCoverage } = require( "../scripts/spec-coverage.js" );

const aSaved = { sId: "checkpoint-123", vaArtifact: [ "#s-aaaaaa", "#ut-bbbbbb" ],
  sRevision: "revision-1", aEvidence: { cTestFiles: 4 }};
const faHit = () => ({ bReusable: true, aPrevious: aSaved, vaChangedPath: [] });

// @proves s-r8azd8
// @proves s-2co0nv
// @proves s-c174rr
/* {#ut-l06uzu} */ test( "validate reuses an unchanged passing checkpoint before building context", () => {
  let sOut = "";
  const nExit = fzValidate( [], path.resolve( "." ), ( s ) => { sOut += s; },
    () => {}, { faReadDirty: () => ({ vaPath: [], vaTag: [], sProblem: null }),
      faCheckFreshness: faHit,
      faContextModel: () => { throw new Error( "context must not be built" ); }});
  assert.equal( nExit, 0 );
  assert.match( sOut, /Gate: pass \(reused checkpoint checkpoint-123/u );
  assert.match( sOut, /Checks run: 0/u );
  assert.match( sOut, /Checks reused: 2/u );
});

// @proves s-t9nvvu
// @proves s-2co0nv
/* {#ut-qdrvq0} */ test( "validate consumes queued dirty inputs before checkpoint reuse", () => {
  let sArg = "";
  const nExit = fzValidate( [], path.resolve( "." ), () => {}, () => {}, {
    faReadDirty: () => ({ vaPath: [ "src/changed.js" ], vaTag: [], sProblem: null }),
    fzMain: ( vsArg ) => { sArg = vsArg.join( " " ); return 0; },
    faCheckFreshness: () => { throw new Error( "dirty inputs bypass the hit path" ); }
  });
  assert.equal( nExit, 0 );
  assert.equal( sArg, "--dirty" );
});

// @proves s-pn4lzd
// @proves s-0vexf4
/* {#ut-v75l9g} */ test( "the default test command reuses saved results without measuring", () => {
  let sOut = "";
  const nExit = fzTest( [], path.resolve( "." ), ( s ) => { sOut += s; },
    () => {}, { faConfigRead: () => ({ aConfig: { aCoverage: {} }}),
      faReadDirty: () => ({ vaPath: [], vaTag: [], sProblem: null }),
      faCheckFreshness: faHit,
      fzMeasure: () => { throw new Error( "tests must not run" ); }});
  assert.equal( nExit, 0 );
  assert.match( sOut, /reused checkpoint checkpoint-123/u );
  assert.match( sOut, /checks run: 0/u );
});

// @proves s-ia6zkj
// @proves s-0vexf4
/* {#ut-rkf6u0} */ test( "the default coverage command reuses complete coverage without measuring", () => {
  let sOut = "";
  const nExit = fzCoverage( [], path.resolve( "." ), ( s ) => { sOut += s; },
    () => {}, { faConfigRead: () => ({ sProblem: null, aConfig: {
      aCoverage: { vaRun: [], vsDirSource: [] }
    }}), faCheckFreshness: faHit,
    faReadDirty: () => ({ vaPath: [], vaTag: [], sProblem: null }),
    fzMeasure: () => { throw new Error( "coverage must not run" ); }});
  assert.equal( nExit, 0 );
  assert.match( sOut, /Coverage: complete \(reused checkpoint/u );
  assert.match( sOut, /Tests run: 0/u );
});

// @proves s-wrbysk
/* {#ut-j3qaf3} */ test( "coverage measures queued dirty roots instead of reusing its checkpoint", () => {
  let vaChanged = [];
  let sOut = "";
  const nExit = fzCoverage( [], path.resolve( "." ),
    ( s ) => { sOut += s; }, () => {}, {
    faConfigRead: () => ({ sProblem: null, aConfig: {
      aCoverage: { vaRun: [], vsDirSource: [] }
    }}),
    faReadDirty: () => ({ vaPath: [ "src/changed.js" ], vaTag: [], sProblem: null }),
    faCheckFreshness: () => ({ bReusable: true, aPrevious: aSaved, vaChangedPath: [] }),
    fzMeasure: ( aCtx ) => { vaChanged = aCtx.vsChanged; return 0; },
    faStateRead: () => ({ aMeasurement: { sRevision: "revision-2", aIncrementalRun: {} }}),
    fzReport: () => 0
  });
  assert.equal( nExit, 0 );
  assert.deepEqual( vaChanged, [ "src/changed.js" ] );
  assert.match( sOut, /Incremental coverage: complete/u );
});
