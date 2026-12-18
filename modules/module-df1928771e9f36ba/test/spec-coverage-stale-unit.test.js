"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fsSha1 } = require( "../scripts/spec-coverage-window.js" );
const {
  fbStaleFile,
  fvaUnitResolved,
  ffaAttributionCached
} = require( "../scripts/spec-coverage-map.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-5d2c66
/* {#ut-u5857s} */ test( "fbStaleFile detects changed and missing measured files", () => {
  const sDirTemp = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-coverage-stale-unit-" )
  );
  try{
    const sPathFile = "test/sample.test.js";
    const sPathAbsolute = path.join( sDirTemp, sPathFile );
    const sOriginal = "test source\n";
    fs.mkdirSync( path.dirname( sPathAbsolute ), { recursive: true });
    fs.writeFileSync( sPathAbsolute, sOriginal );

    const aMeasured = { sHash: fsSha1( sOriginal )};
    expect( fbStaleFile( sDirTemp, sPathFile, aMeasured )).toBe( false );
    fs.writeFileSync( sPathAbsolute, sOriginal + "// changed\n" );
    expect( fbStaleFile( sDirTemp, sPathFile, aMeasured )).toBe( true );
    expect( fbStaleFile( sDirTemp, "test/missing.test.js", aMeasured ))
      .toBe( true );
  }
  finally{
    fs.rmSync( sDirTemp, { recursive: true, force: true });
  }
});

// @proves s-r6304g
/* {#ut-2stqlw} */ test( "fvaUnitResolved uses the source test identity and proof data", () => {
  const sPathFile = "test/sample.test.js";
  const aCall = {
    sUnitId: "ut-example",
    sTestKind: "unit",
    sName: "returns a value",
    nLine: 3,
    vaStmt: [{ sId: "s-example" }],
    asOwner: new Set([ "specs/example.md" ])
  };
  const aTestIndex = new Map([[ sPathFile, {
    vaPlace: [{
      aCall,
      nLineFirst: 4,
      nLineLast: 4,
      nOffsetFirst: 0,
      nOffsetAfter: 12
    }],
    vnLineStart: []
  }]]);
  const vaResolved = fvaUnitResolved([{
    sSuite: "root",
    sPathTest: sPathFile,
    sName: "runtime title may differ",
    vnLineFrame: [ 4 ]
  }], aTestIndex );
  expect( vaResolved[ 0 ]).toMatchObject({
    sTag: "#ut-example",
    sKind: "unit",
    sLabel: sPathFile + ":4  returns a value",
    vsIdStmt: [ "s-example" ],
    vsOwner: [ "specs/example.md" ]
  });
});

// @proves s-2ievqg
/* {#ut-vxpg6n} */ test( "ffaAttributionCached combines selected unit data deterministically", () => {
  const faAttribution = ffaAttributionCached([
    {
      sLabel: "test/z.test.js:8  later",
      sTag: "#ut-z",
      vsIdStmt: [ "s-z" ],
      vsOwner: [ "specs/z.md" ]
    },
    {
      sLabel: "test/a.test.js:2  earlier",
      sTag: "#it-a",
      vsIdStmt: [ "s-a", "s-z" ],
      vsOwner: [ "specs/a.md" ]
    }
  ]);
  const aExpected = {
    vsTest: [ "test/a.test.js:2  earlier", "test/z.test.js:8  later" ],
    vsTestTag: [ "#it-a", "#ut-z" ],
    vsIdStmt: [ "s-a", "s-z" ],
    vsOwner: [ "specs/a.md", "specs/z.md" ]
  };
  expect( faAttribution([ 1, 0, 1 ])).toEqual( aExpected );
  expect( faAttribution([ 1, 0, 1 ])).toBe( faAttribution([ 1, 0, 1 ]) );
});
