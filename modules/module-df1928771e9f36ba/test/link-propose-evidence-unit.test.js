"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { EvidenceReader, LoadGraph, Proposer, faExecution }
  = require( "../scripts/link-propose-evidence.js" );
const { fsSha1 } = require( "../scripts/spec-coverage-collect.js" );
const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-i4ogyf
// @proves s-b1ftta
// @proves s-aj3ymw
/* {#ut-v1kisq} */ test( "fresh measured source regions map to the test file and its test calls", () => {
  const sPathTest = "test/one.test.js";
  const sPathImpl = "src/one.js";
  const sSource = "module.exports = 1;\n";
  const sStalePath = "src/changed.js";
  const sMeasuredStale = "module.exports = 2;\n";
  const sCurrentStale = "module.exports = 3;\n";
  const aCall = {
    sKind: "test", sPath: sPathTest, nStart: 0, nLine: 0, nEnd: 2
  };
  const aModel = {
    vaTestParsed: [{ sPath: sPathTest, vaCall: [ aCall ] }]
  };
  const aMeasurement = {
    vaUnit: [{ sPathTest, sName: null, vnLineFrame: [] }],
    aFile: {
      [ sPathImpl ]: { sHash: fsSha1( sSource ) },
      [ sStalePath ]: { sHash: fsSha1( sMeasuredStale ) }
    },
    vaRegion: [
      { sPath: sPathImpl, vnUnit: [ 0 ] },
      { sPath: sStalePath, vnUnit: [ 0 ] }
    ]
  };

  const aExecution = faExecution(
    aMeasurement, aModel, ( sPath ) => (
      sPath === sPathImpl ? sSource : sCurrentStale
    ), new Set([ sPathImpl, sStalePath ])
  );
  const aWithoutMeasurement = faExecution( null, aModel, () => "", new Set());

  expect( Array.from( aWithoutMeasurement.aasPathForTest )).toEqual([]);
  expect( Array.from( aWithoutMeasurement.aasPathForCall )).toEqual([]);
  expect( Array.from( aExecution.aasPathForTest.get( sPathTest ))).toEqual([
    sPathImpl
  ]);
  const aReader = new EvidenceReader({
    aModel, graph: {}, aExecution, vsPathImpl: [ sPathImpl ]
  });
  expect( Array.from( aReader.fasExecCall({ ...aCall }))).toEqual([ sPathImpl ]);
  expect( aReader.fasExecCall({ ...aCall, nStart: 1 })).toEqual( new Set());
  expect( aExecution.aasPathForTest.get( sPathTest )).not.toContain( sStalePath );
});

// @proves s-qy3hrx
/* {#ut-maqz2j} */ test( "execute evidence counts distinct proving test files and their spread", () => {
  const aProposer = Object.create( Proposer.prototype );
  aProposer.evidence = {
    fasExecCall: ( aCall ) => aCall.asPath
  };
  const maCandidate = new Map();
  const faCandidate = ( sPath ) => {
    if( !maCandidate.has( sPath )){
      maCandidate.set( sPath, {
        acKind: { executes: 0 }, acSpread: { executes: 0 }
      });
    }
    return maCandidate.get( sPath );
  };

  aProposer.fAddCalls( faCandidate, [
    { sPath: "test/one.test.js", asPath: new Set([ "src/one.js", "src/two.js" ]) },
    { sPath: "test/one.test.js", asPath: new Set([ "src/one.js" ]) },
    { sPath: "test/two.test.js", asPath: new Set([ "src/one.js" ]) }
  ]);

  expect( maCandidate.get( "src/one.js" )).toEqual({
    acKind: { executes: 2 }, acSpread: { executes: 3 }
  });
  expect( maCandidate.get( "src/two.js" )).toEqual({
    acKind: { executes: 1 }, acSpread: { executes: 2 }
  });
});

// @proves s-ozip2w
// @proves s-2e76bt
// @proves s-4j3efn
/* {#ut-7c4jkh} */ test( "test evidence counts each proving test file once", () => {
  const maPathForKind = new Map([
    [ "test/a.test.js", {
      loads: new Set([ "src/direct.js" ]),
      reaches: new Set([ "src/reached.js" ]),
      mentions: new Set([ "src/page.css" ])
    }],
    [ "test/b.test.js", {
      loads: new Set([ "src/direct.js", "src/other-direct.js" ]),
      reaches: new Set([ "src/reached.js", "src/deep.js" ]),
      mentions: new Set([ "src/page.css", "src/other.css" ])
    }]
  ]);
  const aProposer = Object.create( Proposer.prototype );
  aProposer.evidence = {
    fcSpreadTest: () => 0,
    fasForTest: ( sKind, sPathTest ) => (
      maPathForKind.get( sPathTest )[ sKind ]
    )
  };
  const maCandidate = new Map();
  const faCandidate = ( sPath ) => {
    if( !maCandidate.has( sPath )){
      maCandidate.set( sPath, {
        acKind: { loads: 0, reaches: 0, mentions: 0 },
        acSpread: { loads: 0, reaches: 0, mentions: 0 }
      });
    }
    return maCandidate.get( sPath );
  };

  aProposer.fAddTests( faCandidate, [ "test/a.test.js", "test/b.test.js" ]);

  expect( maCandidate.get( "src/direct.js" ).acKind.loads ).toBe( 2 );
  expect( maCandidate.get( "src/other-direct.js" ).acKind.loads ).toBe( 1 );
  expect( maCandidate.get( "src/reached.js" ).acKind.reaches ).toBe( 2 );
  expect( maCandidate.get( "src/deep.js" ).acKind.reaches ).toBe( 1 );
  expect( maCandidate.get( "src/page.css" )).toEqual({
    acKind: { loads: 0, reaches: 0, mentions: 2 },
    acSpread: { loads: 0, reaches: 0, mentions: 0 }
  });
  expect( maCandidate.get( "src/other.css" )).toEqual({
    acKind: { loads: 0, reaches: 0, mentions: 1 },
    acSpread: { loads: 0, reaches: 0, mentions: 0 }
  });
});

// @proves s-epo23m
/* {#ut-9d4mb9} */ test( "mentions evidence resolves literals through the path resolver", () => {
  const graph = {
    faFacts: jest.fn(() => ({ vsLiteral: [
      "src/page.css", "./unique.css", "./shared.css", "missing.css"
    ] }))
  };
  const reader = new EvidenceReader({
    aModel: {},
    graph,
    aExecution: { aasPathForCall: new Map() },
    vsPathImpl: [
      "src/page.css", "src/components/unique.css",
      "src/a/shared.css", "src/b/shared.css"
    ]
  });

  expect( reader.fasForTest( "mentions", "test/page.test.js" )).toEqual(
    new Set([ "src/page.css", "src/components/unique.css" ])
  );
  expect( graph.faFacts ).toHaveBeenCalledWith( "test/page.test.js" );
});

// @proves s-09fs47
/* {#ut-c0wdj3} */ test( "test spread counts unique files loaded, reached or executed", () => {
  const reader = new EvidenceReader({
    aModel: {},
    graph: {},
    aExecution: { aasPathForCall: new Map() },
    vsPathImpl: []
  });
  reader.fasForTest = jest.fn(( sKind ) => new Map([
    [ "loads", new Set([ "src/a.js", "src/shared.js" ]) ],
    [ "reaches", new Set([ "src/shared.js", "src/b.js" ]) ],
    [ "executes", new Set([ "src/b.js", "src/c.js" ]) ]
  ]).get( sKind ));

  expect( reader.fcSpreadTest( "test/spread.test.js" )).toBe( 4 );
  expect( reader.fasForTest ).toHaveBeenCalledTimes( 3 );
});

// @proves s-b1ftta
/* {#ut-r0e1do} */ test( "call execution evidence returns measured paths or an empty set", () => {
  const aCall = {};
  const asPath = new Set([ "src/one.js" ]);
  const reader = new EvidenceReader({
    aModel: {},
    graph: {},
    aExecution: { aasPathForCall: new Map([[ aCall, asPath ]]) },
    vsPathImpl: []
  });

  expect( reader.fasExecCall( aCall )).toBe( asPath );
  expect( reader.fasExecCall({})).toEqual( new Set());
});

// @proves s-epo23m
/* {#ut-i9858f} */ test( "path mentions resolve exact and unique paths but reject ambiguous or missing tails", () => {
  const reader = new EvidenceReader({
    aModel: {},
    graph: {},
    aExecution: { aasPathForCall: new Map() },
    vsPathImpl: [
      "src/page.css", "src/components/unique.css",
      "src/a/shared.css", "src/b/shared.css"
    ]
  });

  expect( reader.fsPathMentioned( "src/page.css" )).toBe( "src/page.css" );
  expect( reader.fsPathMentioned( "./unique.css" ))
    .toBe( "src/components/unique.css" );
  expect( reader.fsPathMentioned( "./shared.css" )).toBe( null );
  expect( reader.fsPathMentioned( "missing.css" )).toBe( null );
});

// @proves s-ozip2w
/* {#ut-fyi11b} */ test( "LoadGraph reports only files loaded directly by a path", () => {
  const sDirRoot = path.join(
    sDirRepo, "tmp", "link-propose-load-unit-" + process.pid
  );
  fs.rmSync( sDirRoot, { recursive: true, force: true });
  fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
  fs.mkdirSync( path.join( sDirRoot, "src" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, "test", "load.test.js" ), [
    'require( "../src/direct.js" );',
    'require( "./helper.js" );',
    ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sDirRoot, "test", "helper.js" ),
    'require( "../src/chained.js" );\n'
  );
  fs.writeFileSync( path.join( sDirRoot, "src", "direct.js" ), "module.exports = 1;\n" );
  fs.writeFileSync( path.join( sDirRoot, "src", "chained.js" ), "module.exports = 2;\n" );
  try{
    const graph = new LoadGraph( sDirRoot, [], new Map());

    expect( Array.from( graph.fasLoad( "test/load.test.js" )).sort()).toEqual([
      "src/direct.js", "test/helper.js"
    ]);
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});

// @proves s-2e76bt
/* {#ut-reztn4} */ test( "LoadGraph returns only indirect loads and terminates on cycles", () => {
  const sDirRoot = path.join(
    sDirRepo, "tmp", "link-propose-reach-unit-" + process.pid
  );
  fs.rmSync( sDirRoot, { recursive: true, force: true });
  fs.mkdirSync( path.join( sDirRoot, "test", "ignored" ), { recursive: true });
  fs.mkdirSync( path.join( sDirRoot, "src" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, "test", "load.test.js" ), [
    'require( "../src/direct.js" );',
    'require( "./helper.js" );',
    ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sDirRoot, "test", "helper.js" ), [
    'require( "../src/reached.js" );',
    'require( "./ignored/hidden.js" );',
    ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sDirRoot, "src", "reached.js" ), [
    'require( "./deeper.js" );',
    'require( "../test/helper.js" );',
    ""
  ].join( "\n" ));
  fs.writeFileSync( path.join( sDirRoot, "src", "direct.js" ), "module.exports = 1;\n" );
  fs.writeFileSync( path.join( sDirRoot, "src", "deeper.js" ), "module.exports = 2;\n" );
  fs.writeFileSync( path.join( sDirRoot, "test", "ignored", "hidden.js" ),
    "module.exports = 3;\n"
  );
  try{
    const graph = new LoadGraph( sDirRoot, [ "ignored" ], new Map());

    expect( Array.from( graph.fasReach( "test/load.test.js" )).sort()).toEqual([
      "src/deeper.js", "src/reached.js"
    ]);
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
