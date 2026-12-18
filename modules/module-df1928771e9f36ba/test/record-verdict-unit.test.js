"use strict";

const fs = require( "fs" );
const path = require( "path" );

const { fzRecord, faContextModel } = require( "../../../test/query-test-api.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-5maqkz
// @proves s-ggobif
// @proves s-4a8n2d
// @proves s-j0u6oi
// @proves s-khw3hm
/* {#ut-yv6jqk} */ test( "records verdicts at the configured path and refuses unknown checks", () => {
  const sRoot = path.join( sDirRepo, "tmp", "concord-record-verdict-" + process.pid );
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fWriteConcord( sRoot, {
    name: "Record Fixture",
    spec_directories: [ "specs" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "test" ],
    ignored_directories: [],
    record_file: "records/verdicts.jsonl"
  });
  fs.writeFileSync( path.join( sRoot, "specs", "checks.md" ), [
    "# Checks",
    "",
    "* {#i-chk001} **Do:** open the page. **Look for:** a green box.",
    ""
  ].join( "\n" ));

  try{
    const aContext = faContextModel( sRoot );
    expect( aContext.sProblem ).toBeNull();
    const reader = aContext.reader;
    const vsError = [];

    [
      [ "--pass", "pass", "green" ],
      [ "--fail", "fail", "" ],
      [ "--unable", "unable", "blocked" ],
      [ "--reopen", "reopen", "" ]
    ].forEach(([ sFlag, sVerdict, sNote ]) => {
      expect({
        cExit: fzRecord(
          reader,
          sNote === "" ? [ sFlag, "i-chk001" ]
            : [ sFlag, "i-chk001", "--note", sNote ],
          ( sText ) => vsError.push( sText )
        ),
        vsError
      }).toEqual({ cExit: 0, vsError: [] });
    });

    const sRecordPath = path.join( sRoot, "records", "verdicts.jsonl" );
    const vaRecord = fs.readFileSync( sRecordPath, "utf8" ).trim().split( "\n" )
      .map(( sLine ) => JSON.parse( sLine ));
    expect( fs.readdirSync( path.join( sRoot, "specs" ))).toEqual([ "checks.md" ]);
    expect( fs.readdirSync( path.join( sRoot, "records" )))
      .toEqual([ "verdicts.jsonl" ]);
    expect( vaRecord.map(( aRecord ) => aRecord.sVerdict )).toEqual([
      "pass", "fail", "unable", "reopen"
    ]);
    expect( vaRecord.map(( aRecord ) => aRecord.sNote )).toEqual([
      "green", "", "blocked", ""
    ]);
    vaRecord.forEach(( aRecord ) => {
      expect( Object.keys( aRecord )).toEqual([
        "sId", "sHash", "sVerdict", "sDate", "sNote", "asHashForTarget"
      ]);
      expect( aRecord.sId ).toBe( "i-chk001" );
      expect( aRecord.sDate ).toBe( new Date().toISOString().slice( 0, 10 ));
      expect( aRecord.asHashForTarget ).toEqual({});
    });

    expect( fzRecord(
      reader, [ "--pass", "i-missing" ], ( sText ) => vsError.push( sText )
    )).toBe( 1 );
    expect( vsError ).toHaveLength( 1 );
    expect( vsError[ 0 ]).toMatch( /i-missing/ );
    expect( fs.readFileSync( sRecordPath, "utf8" ).trim().split( "\n" ))
      .toHaveLength( 4 );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
