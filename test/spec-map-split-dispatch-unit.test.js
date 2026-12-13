"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { fzMain } = require( "../scripts/concord-migrate.js" );
const { faMigrationOperations } = require( "../scripts/spec-map-migration.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );

// @proves s-otio7w
// @proves s-wcdjwh
/* {#ut-6irp21} */ test( "migrate owns split-parts and invokes its migration operation", () => {
  const sRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-split-dispatch-unit-" )
  );
  try{
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fWriteConcord( sRoot, {
      name: "Split dispatch fixture",
      spec_directories: [ "specs" ],
      suites: [{ name: "root", directories: [ "test" ] }],
      languages: [ "javascript" ],
      read_directories: [ "specs", "test" ],
      ignored_directories: [],
      record_file: "test/interactive-passes.jsonl"
    });
    const sPathSpec = path.join( sRoot, "specs", "plain.md" );
    const sBefore = "# Plain spec\n\n* {#s-plain1 <arch parts=left,right} A behavior.\n";
    fs.writeFileSync( sPathSpec, sBefore );

    const fWrite = jest.fn();
    const fWriteErr = jest.fn();

    expect( fzMain([ "--split-parts" ], sRoot, fWrite, fWriteErr )).toBe( 0 );
    expect( fWrite ).toHaveBeenCalledTimes( 1 );
    expect( fWrite.mock.calls[ 0 ][ 0 ]).toMatch(
      /^specs\/plain\.md:4\s+s-[a-z0-9]{6}\s+s-plain1\s+left\n/m
    );
    expect( fWrite.mock.calls[ 0 ][ 0 ]).toMatch(
      /^specs\/plain\.md:5\s+s-[a-z0-9]{6}\s+s-plain1\s+right\n/m
    );
    expect( fWriteErr ).toHaveBeenCalledTimes( 1 );
    expect( fWriteErr ).toHaveBeenCalledWith( "" );
    const sAfter = fs.readFileSync( sPathSpec, "utf8" );
    expect( sAfter ).not.toBe( sBefore );
    expect( sAfter ).toContain( "{#s-plain1 <arch} A behavior." );
    expect( sAfter ).toMatch( /surface=left/ );
    expect( sAfter ).toMatch( /surface=right/ );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-otio7w
/* {#ut-x9w2na} */ test( "migration API exposes the split-parts operation", () => {
  const aIndex = require( "../scripts/spec-map-index.js" );
  const aOperations = faMigrationOperations( aIndex );

  expect( Object.keys( aOperations )).toEqual([
    "fbSplittable", "faSplitForMarker", "fsBulletForBlock", "fvsLineForSplit",
    "fvsLineSplit", "fvsOutForSpecSplit", "fsByHand", "fsRewritten",
    "TestSplitter", "fsHashSplit", "fsIdForLabel", "fbCallsShareRegion",
    "faLinkForTestSplit", "fsErrForPartList", "fzSplitParts"
  ]);
  expect( typeof aOperations.fzSplitParts ).toBe( "function" );
});

// @proves s-otio7w
/* {#ut-36yrb0} */ test( "migrate dispatches split-parts through its migration operation", () => {
  const sPathScript = path.join( sDirRepo, "scripts", "concord-migrate.js" );
  const sSource = fs.readFileSync( sPathScript, "utf8" );
  const aModule = { exports: {} };
  const aReader = { name: "fixture reader" };
  let aCall = null;
  let sOut = "";
  let sErr = "";
  const fzSplitParts = ( ...aArgs ) => {
    aCall = aArgs;
    aArgs[ 1 ]( "split result\n" );
    aArgs[ 2 ]( "split warning\n" );
    return 7;
  };

  vm.runInNewContext( sSource, {
    __dirname: path.join( sDirRepo, "scripts" ),
    module: aModule,
    require: ( sRequest ) => {
      if( sRequest === "fs" ){ return fs; }
      if( sRequest === "path" ){ return path; }
      if( sRequest === "./spec-map-index.js" ){
        return { faContextModel: () => ({ sProblem: null, reader: aReader }) };
      }
      if( sRequest === "./spec-map-migration.js" ){
        return { faMigrationOperations: () => ({ fzSplitParts }) };
      }
      throw new Error( "unexpected module: " + sRequest );
    }
  }, { filename: sPathScript });

  const nExit = aModule.exports.fzMain(
    [ "--split-parts" ], "/project", ( s ) => { sOut += s; },
    ( s ) => { sErr += s; }
  );
  expect( nExit ).toBe( 7 );
  expect( aCall[ 0 ] ).toBe( aReader );
  expect( sOut ).toBe( "split result\n" );
  expect( sErr ).toBe( "split warning\n" );

  sErr = "";
  expect( aModule.exports.fzMain(
    [ "--unknown" ], "/project", () => {}, ( s ) => { sErr += s; }
  )).toBe( 2 );
  expect( sErr ).toMatch( /^usage: concord migrate / );
});
