"use strict";

const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );
const { fsDigest, faRecordsMerge } = require( "../scripts/incremental-test-state.js" );
const { fvaRuntimeCoverageFinding, fbSavedInputsCurrent,
  fbExecutableInputsChanged, fsRuntimeContract, faRefreshReport } = require(
  "../scripts/validation-runtime-coverage.js"
);

const sRoot = __dirname;
const faReader = ( aCoverage ) => ({ aConfig: { aCoverage }});

// @proves s-9704c3
// @proves s-b8df05
/* {#ut-vcgate} */ test( "runtime coverage requires a configured completed baseline", () => {
  expect( JSON.parse( fsRuntimeContract({ aContract: { runner: "jest" },
    aFile: {
      "z.test.js": { sKind: "test", sHash: "z" },
      "README.md": { sKind: "documentation", sHash: "doc" },
      "a.js": { sKind: "source", sHash: "a" }
    }})).aFiles ).toEqual({
      "a.js": { sKind: "source", sHash: "a" },
      "z.test.js": { sKind: "test", sHash: "z" }
    });
  expect( fvaRuntimeCoverageFinding( sRoot, faReader( undefined )))
    .toEqual([ expect.stringContaining( "declares no runtime coverage" ) ]);
  expect( fvaRuntimeCoverageFinding( sRoot, faReader({
    sPathReview: "spec-coverage-review.md"
  }), { faSavedState: () => null })).toEqual([
    expect.stringContaining( "no completed runtime coverage measurement" )
  ]);
});

// @proves s-9704c3
// @proves s-vt8d2q
// @proves s-vt8d5t
/* {#ut-vcgat2} */ test( "runtime coverage reports the affected refresh scope when its contract changes", () => {
  const aSaved = { bComplete: true, aMeasurement: {},
    aState: { sContract: "old" }, vaRecord: [
      { sPathTest: "test/a.js", nElapsedMs: 1250 }
    ]};
  const aCurrent = { sContract: "current", aTestUnits: {
    "test/a.js": [ {} ], "test/b.js": [ {} ],
    "test/c.js": [ {} ], "test/d.js": [ {} ]
  }};
  const aFinding = fvaRuntimeCoverageFinding( sRoot, faReader({}), {
    faSavedState: () => aSaved,
    faInput: () => aCurrent,
    faPlan: () => ({ bFull: false, vsRunTestFile: [ "test/a.js" ] })
  });
  expect( aFinding ).toEqual(expect.arrayContaining([
    expect.stringContaining( "refresh required for 25% (1/4) of test files" ),
    expect.stringContaining( "affected test units 1/4" ),
    expect.stringContaining( "Estimated time required: 1.250s (1250 ms)" )
  ]));
  expect( fvaRuntimeCoverageFinding( sRoot, faReader({}), {
    faSavedState: () => aSaved,
    faInput: () => ({ sProblem: "parse index is stale" })
  })).toEqual([
    expect.stringContaining( "runtime coverage inputs cannot be verified: parse index is stale" )
  ]);
});

// @proves s-9704c3
// @proves s-b8df05
/* {#ut-vcgat3} */ test( "runtime coverage blocks any current measurement finding", () => {
  const aSaved = { bComplete: true, aMeasurement: {},
    aState: { sContract: "same" }};
  const aFinding = fvaRuntimeCoverageFinding( sRoot, faReader({
    sPathReview: "review.md"
  }), {
    faSavedState: () => aSaved,
    faInput: () => ({ sContract: "same" }),
    faMap: () => ({ vaRegion: [{
      vnUnit: [], sPath: "src/a.js", nFirst: 3, nLast: 4
    }], aMeasurement: { vaUnmeasured: [] }}),
    faReviewRead: () => ({ vaMalformed: [], vaStale: [], vaDischarged: [] }),
    fbFindings: () => true
  });
  expect( aFinding ).toContain(
    "runtime coverage has unclassified region src/a.js:3-4"
  );

  const aExpanded = fvaRuntimeCoverageFinding( sRoot, faReader({
    sPathReview: "missing-review.md"
  }), {
    faSavedState: () => aSaved,
    faInput: () => ({ sContract: "same" }),
    faMap: () => ({ vaRegion: [
      { vnUnit: [], sPath: "src/a.js", nFirst: 3, nLast: 4 },
      { vnUnit: [ 0 ], vsIdStmt: [], bStale: true,
        sPath: "src/b.js", nFirst: 8, nLast: 8 }
    ], aMeasurement: { vaUnmeasured: [{ sKind: "child", sText: "node child.js" }] }}),
    fbFindings: () => true
  });
  expect( aExpanded ).toEqual(expect.arrayContaining([
    expect.stringContaining( "unclassified region src/a.js:3-4" ),
    expect.stringContaining( "stale at src/b.js:8-8" ),
    expect.stringContaining( "has no specification at src/b.js:8-8" ),
    expect.stringContaining( "unmeasured child execution" )
  ]));
  expect( fvaRuntimeCoverageFinding( sRoot, faReader({
    sPathReview: "missing-review.md"
  }), {
    faSavedState: () => aSaved,
    faInput: () => ({ sContract: "same" }),
    faMap: () => ({ vaRegion: [], aMeasurement: { vaUnmeasured: [] }}),
    fbFindings: () => true
  })).toEqual([
    expect.stringContaining( "runtime coverage has blocking findings" )
  ]);
});

// @proves s-9704c3
// @proves s-r8c2mw
/* {#ut-n5p3vw} */ test( "reuses runtime coverage when only motive or spec records changed", () => {
  const aSaved = { bComplete: true, aMeasurement: {}, aState: {
    aContract: { runner: "jest-v1" },
    aFile: {
      "intent/request.md": { sKind: "intent", sHash: "before" },
      "spec/a.md": { sKind: "spec", sHash: "before" }
    }
  }};
  const aIncremental = {
    sFallback: null,
    aPrevious: { files: [
      { path: "intent/request.md", metadata: "m-1", kinds: [ "intent" ] },
      { path: "spec/a.md", metadata: "s-1", kinds: [ "spec" ] }
    ]},
    aCurrent: { files: [
      { path: "intent/request.md", metadata: "m-2", kinds: [ "intent" ] },
      { path: "spec/a.md", metadata: "s-2", kinds: [ "spec" ] }
    ]}
  };
  let cReadInputs = 0;
  const vaFinding = fvaRuntimeCoverageFinding( sRoot, faReader({}), {
    aIncrementalState: aIncremental,
    faSavedState: () => aSaved,
    faInput: () => { cReadInputs++; return { aContract: { runner: "jest-v1" }}; },
    faMap: () => ({ vaRegion: [], aMeasurement: { vaUnmeasured: [] }}),
    faReviewRead: () => ({ vaMalformed: [], vaStale: [], vaDischarged: [] }),
    fbFindings: () => false
  });
  expect( vaFinding ).toEqual([]);
  expect( cReadInputs ).toBe( 0 );

  const sTempRoot = fs.mkdtempSync( path.join( os.tmpdir(), "concord-fast-check-" ));
  try{
    const sFile = path.join( sTempRoot, "source.js" );
    fs.writeFileSync( sFile, "same" );
    const aStatSaved = { aState: { sRevision: "base", aGitInput: {},
      aFile: { "source.js": { sKind: "source", sHash: "same" }}}};
    expect( fbSavedInputsCurrent( sTempRoot, aStatSaved, () => [] )).toBe( true );
    const aChanged = { aState: { ...aStatSaved.aState,
      aGitInput: { "source.js": fsDigest( Buffer.from( "same" )) } }};
    expect( fbSavedInputsCurrent( sTempRoot, aChanged,
      () => [ "source.js" ])).toBe( true );
    fs.writeFileSync( sFile, "diff" );
    expect( fbSavedInputsCurrent( sTempRoot, aChanged,
      () => [ "source.js" ])).toBe( false );

    const sHelper = path.join( sTempRoot, "test-helper.js" );
    fs.writeFileSync( sHelper, "stable helper" );
    const aUnknownSaved = { aState: { sRevision: "base",
      aGitInput: { "test-helper.js": fsDigest( Buffer.from( "stable helper" )) },
      aFile: {}}};
    expect( fbSavedInputsCurrent( sTempRoot, aUnknownSaved,
      () => [ "test-helper.js" ])).toBe( true );
    expect( fbSavedInputsCurrent( sTempRoot, { aState: {
      sRevision: "base", aGitInput: {}, aFile: {}}},
      () => [ "new-source.js" ])).toBe( false );
    expect( fbSavedInputsCurrent( sTempRoot, aUnknownSaved,
      () => [ "test-helper.js" ],
      () => { throw new Error( "read failed" ); })).toBe( false );
    fs.writeFileSync( sHelper, "changed helper" );
    expect( fbSavedInputsCurrent( sTempRoot, aUnknownSaved,
      () => [ "test-helper.js" ])).toBe( false );
    const aDeletedSaved = { aState: { sRevision: "base",
      aGitInput: { "gone.js": "<deleted>" }, aFile: {}}};
    expect( fbSavedInputsCurrent( sTempRoot, aDeletedSaved,
      () => [ "gone.js" ])).toBe( true );
    fs.writeFileSync( path.join( sTempRoot, "gone.js" ), "returned" );
    expect( fbSavedInputsCurrent( sTempRoot, aDeletedSaved,
      () => [ "gone.js" ])).toBe( false );
    const aDocSaved = { aState: { sRevision: "base",
      aGitInput: { "README.md": "old document digest" }, aFile: {}}};
    expect( fbSavedInputsCurrent( sTempRoot, aDocSaved,
      () => [ "README.md" ],
      () => { throw new Error( "documentation is not a runtime input" ); })).toBe( true );
  } finally { fs.rmSync( sTempRoot, { recursive: true, force: true }); }

  expect( fbSavedInputsCurrent( sRoot, { aState: { sRevision: "base",
    aGitInput: { "src/a.js": "hash" },
    aFile: { "src/a.js": { sKind: "source" }}}}, () => [] )).toBe( false );
  expect( fbSavedInputsCurrent( sRoot, { aState: { sRevision: "base",
    aGitInput: {}, aFile: {}}}, () => [ "README.md" ])).toBe( true );
  expect( fbSavedInputsCurrent( sRoot, { aState: { sRevision: "base",
    aGitInput: { "src/a.js": "hash" },
    aFile: { "src/a.js": { sKind: "source" }}}}, () => [ "src/a.js" ],
    () => { throw new Error( "read failed" ); })).toBe( false );
  expect( fbExecutableInputsChanged( null )).toBe( true );
});

// @proves s-9704c3
/* {#ut-q5v8n2} */ test( "rechecks runtime inputs when executable code changes", () => {
  const aSaved = { bComplete: true, aMeasurement: {}, aState: {
    aContract: { runner: "jest-v1" },
    aFile: { "src/a.js": { sKind: "source", sHash: "before" } }
  }};
  const aIncremental = {
    sFallback: null,
    aPrevious: { files: [
      { path: "src/a.js", metadata: "before", kinds: [ "code" ] }
    ]},
    aCurrent: { files: [
      { path: "src/a.js", metadata: "after", kinds: [ "code" ] }
    ]}
  };
  let cReadInputs = 0;
  const vaFinding = fvaRuntimeCoverageFinding( sRoot, faReader({}), {
    aIncrementalState: aIncremental,
    faSavedState: () => aSaved,
    faInput: () => { cReadInputs++; return { aContract: { runner: "jest-v1" }}; },
    faMap: () => ({ vaRegion: [], aMeasurement: { vaUnmeasured: [] }}),
    faReviewRead: () => ({ vaMalformed: [], vaStale: [], vaDischarged: [] }),
    fbFindings: () => false
  });
  expect( vaFinding ).toEqual([
    expect.stringContaining( "measurement is stale for current source" )
  ]);
  expect( cReadInputs ).toBe( 1 );
});

// @proves s-9704c3
/* {#ut-k3m8w2} */ test( "skips runtime input reads when executable metadata and kinds match", () => {
  const aSaved = { bComplete: true, aMeasurement: {}, aState: {
    aContract: { runner: "jest-v1" }
  }};
  const aIncremental = {
    sFallback: null,
    aPrevious: { files: [
      { path: "src/a.js", metadata: "same", kinds: [ "code" ] }
    ]},
    aCurrent: { files: [
      { path: "src/a.js", metadata: "same", kinds: [ "code" ] }
    ]}
  };
  let cReadInputs = 0;
  const vaFinding = fvaRuntimeCoverageFinding( sRoot, faReader({}), {
    aIncrementalState: aIncremental,
    faSavedState: () => aSaved,
    faInput: () => { cReadInputs++; return { aContract: { runner: "jest-v1" }}; },
    faMap: () => ({ vaRegion: [], aMeasurement: { vaUnmeasured: [] }}),
    faReviewRead: () => ({ vaMalformed: [], vaStale: [], vaDischarged: [] }),
    fbFindings: () => false
  });
  expect( vaFinding ).toEqual([]);
  expect( cReadInputs ).toBe( 0 );
});

// @proves s-9704c3
// @proves s-r8c2mw
// @proves s-9x2m7q
// @proves s-5m7q2x
/* {#ut-8k2p4z} */ test( "reuses a complete coverage snapshot after its input fast check passes", () => {
  const aSaved = { bComplete: true, aMeasurement: {}, aState: {
    aContract: { runner: "jest-v1" },
    aFile: { "src/a.js": { sKind: "source", sHash: "same",
      nSize: 4, nMtimeMs: 10 }}
  }};
  let cReadInputs = 0;
  const vaFinding = fvaRuntimeCoverageFinding( sRoot, faReader({}), {
    faSavedState: () => aSaved,
    fbSavedInputsCurrent: () => true,
    faInput: () => { cReadInputs++; return { aContract: { runner: "jest-v1" }}; },
    faMap: () => ({ vaRegion: [], aMeasurement: { vaUnmeasured: [] }}),
    faReviewRead: () => ({ vaMalformed: [], vaStale: [], vaDischarged: [] }),
    fbFindings: () => false
  });
  expect( vaFinding ).toEqual([]);
  expect( cReadInputs ).toBe( 0 );

  const sTempRoot = fs.mkdtempSync( path.join( os.tmpdir(), "concord-fast-check-unit-" ));
  try{
    const sFile = path.join( sTempRoot, "helper.js" );
    fs.writeFileSync( sFile, "stable helper" );
    const aSavedInputs = { aState: { sRevision: "base",
      aGitInput: { "helper.js": fsDigest( Buffer.from( "stable helper" )) },
      aFile: {}}};
    expect( fbSavedInputsCurrent( sTempRoot, aSavedInputs,
      () => [ "helper.js" ])).toBe( true );
    fs.writeFileSync( sFile, "changed helper" );
    expect( fbSavedInputsCurrent( sTempRoot, aSavedInputs,
      () => [ "helper.js" ])).toBe( false );
  } finally { fs.rmSync( sTempRoot, { recursive: true, force: true }); }
});

// @proves s-9704c3
/* {#ut-vcgat4} */ test( "a current completed measurement with no findings passes the coverage check", () => {
  const aSaved = { bComplete: true, aMeasurement: { sRevision: "revision" },
    aState: { sContract: "same" }};
  const vaFinding = fvaRuntimeCoverageFinding( sRoot, faReader({
    sPathReview: "review.md"
  }), {
    faSavedState: () => aSaved,
    faInput: () => ({ sContract: "same" }),
    faMap: () => ({ vaRegion: [], aMeasurement: { vaUnmeasured: [] }}),
    faReviewRead: () => ({ vaMalformed: [], vaStale: [], vaDischarged: [] }),
    fbFindings: () => false
  });
  expect( vaFinding ).toEqual([]);
});

// @proves s-vt8d2q
// @proves s-vt8d3r
// @proves s-vt8d4s
// @proves s-vt8d5t
/* {#ut-vcgat5} */ test( "stale coverage reports affected files, units, and a summed prior duration", () => {
  const aCurrent = { aTestUnits: {
    "test/a.test.js": [ {}, {} ],
    "test/b.test.js": [ {}, {}, {} ],
    "test/c.test.js": [ {}, {} ],
    "test/d.test.js": [ {} ]
  }};
  const aSaved = { vaRecord: [
    { sPathTest: "test/a.test.js", nElapsedMs: 1200 },
    { sPathTest: "test/b.test.js", nElapsedMs: 3400 },
    { sPathTest: "test/c.test.js", nElapsedMs: 2100 },
    { sPathTest: "test/unknown.test.js", nElapsedMs: Number.NaN },
    { sPathTest: "test/d.test.js", nElapsedMs: 900 }
  ]};
  const sReport = faRefreshReport( sRoot, aSaved, aCurrent, () => ({
    bFull: false, vsRunTestFile: [ "test/a.test.js" ]
  }));
  expect( sReport ).toContain( "25% (1/4) of test files" );
  expect( sReport ).toContain( "affected test units 2/8" );
  expect( sReport ).toContain( "Estimated time required: 1.200s (1200 ms)" );

  const sIncomplete = faRefreshReport( sRoot, { vaRecord: [
    { sPathTest: "test/a.test.js", nElapsedMs: 1200 }
  ]}, aCurrent, () => ({ bFull: false,
    vsRunTestFile: [ "test/a.test.js", "test/b.test.js" ] }) );
  expect( sIncomplete ).toContain( "Known prior-duration subtotal: 1.200s (1200 ms)" );
  expect( sIncomplete ).toContain( "duration unavailable for 1 affected test file" );
  expect( sIncomplete ).toContain( "complete estimate is unavailable" );

  const aCurrentRecords = faRecordsMerge({ vaRecord: [
    { sSuite: "root", sPathTest: "test/a.test.js", nElapsedMs: 1200 },
    { sSuite: "root", sPathTest: "test/b.test.js", nElapsedMs: 3400 }
  ]}, [{ sSuite: "root", sPathTest: "test/a.test.js", nElapsedMs: 1800 }], {
    bFull: false, vsRunTestFile: [ "test/a.test.js" ], vaCodeChanged: []
  }, { aTestUnits: { "test/a.test.js": [ {} ], "test/b.test.js": [ {} ] }});
  expect( aCurrentRecords ).toEqual([
    { sSuite: "root", sPathTest: "test/a.test.js", nElapsedMs: 1800 },
    { sSuite: "root", sPathTest: "test/b.test.js", nElapsedMs: 3400, aFile: {} }
  ]);
});
