"use strict";

const fs = require( "fs" );
const path = require( "path" );

const { fzWorklist, faContextModel } = require( "../../../test/query-test-api.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-m4jorm
// @proves s-q7m4bx
// @proves s-3q9f1m
// @proves s-hbugc9
// @proves s-bnd075
// @proves s-b0mknl
// @proves s-pclybh
/* {#ut-scv00h} */ test( "writes the requested project worklist and reports its count", () => {
  const sRoot = path.join( sDirRepo, "tmp", "concord-worklist-" + process.pid );
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
  fWriteConcord( sRoot, {
    name: "Worklist Fixture",
    spec_directories: [ "specs" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "test" ],
    ignored_directories: [],
    record_file: "test/interactive-passes.jsonl"
  });

  const sOriginalCwd = process.cwd();
  try{
    process.chdir( sRoot );
    const aContext = faContextModel( sRoot );
    expect( aContext.sProblem ).toBeNull();
    const reader = aContext.reader;
    const vaWrite = [];
    const vaRecord = [];
    const vsOut = [];
    const vsErr = [];
    const fWriteAt = reader.fWriteAt.bind( reader );
    reader.fWriteAt = ( sPath, sText ) => {
      vaWrite.push({ sPath, sText });
      fWriteAt( sPath, sText );
    };
    reader.fAppendRecord = ( aRecord ) => vaRecord.push( aRecord );

    expect( fzWorklist(
      reader,
      [ "--worklist", "reports/checks.html" ],
      ( sText ) => vsOut.push( sText ),
      ( sText ) => vsErr.push( sText )
    )).toBe( 0 );

    expect( vsErr ).toEqual([]);
    expect( vsOut ).toEqual([ "Worklist: 0 checks written to reports/checks.html\n" ]);
    expect( vaRecord ).toEqual([]);
    expect( vaWrite.map(( aEntry ) => aEntry.sPath )).toEqual([
      "reports/checks.html"
    ]);
    const sPage = fs.readFileSync(
      path.join( sRoot, "reports/checks.html" ), "utf8"
    );
    expect( sPage ).toContain( "Worklist Fixture hand checks" );
    expect( sPage ).toContain( "Nothing to check." );
    expect( sPage ).toContain( "const msSend = 3000;" );
    expect( sPage ).not.toContain( "__SCRIPT__" );

    vaWrite.length = 0;
    vsOut.length = 0;
    expect( fzWorklist(
      reader,
      [ "--worklist", "reports/checks.html" ],
      ( sText ) => vsOut.push( sText ),
      ( sText ) => vsErr.push( sText )
    )).toBe( 0 );
    expect( vsOut ).toEqual([ "Worklist: 0 checks written to reports/checks.html\n" ]);
    expect( vaRecord ).toEqual([]);
    expect( vaWrite ).toEqual([{ sPath: "reports/checks.html", sText: sPage }]);
    expect( fs.readFileSync(
      path.join( sRoot, "reports/checks.html" ), "utf8"
    )).toBe( sPage );
  } finally{
    process.chdir( sOriginalCwd );
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
