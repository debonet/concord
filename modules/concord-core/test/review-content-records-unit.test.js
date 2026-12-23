"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzReadRecords } = require( "../scripts/review-content.js" );

const sDirRoot = path.join(
  __dirname, "..", "tmp", "review-content-records-unit-" + process.pid
);
const sDirRecords = path.join( sDirRoot, ".concord", "content-reviews" );

// @proves s-cvhrd8
/* {#ut-9p6lyt} */ test( "review-record reader returns valid state and reports invalid state without writes", () => {
  fs.rmSync( sDirRoot, { recursive: true, force: true });
  try{
    expect( fzReadRecords( sDirRoot )).toEqual({
      sProblem: null, maRecord: new Map()
    });

    fs.mkdirSync( sDirRecords, { recursive: true });
    const aRecord = {
      version: 1,
      id: "content-0123456789abcdef",
      verdict: "adequate",
      content_hash: "a".repeat( 64 ),
      note: "One testable obligation.",
      reviewed_at: "2026-12-09T12:00:00.000Z"
    };
    const sValidPath = path.join( sDirRecords, aRecord.id + ".json" );
    fs.writeFileSync( sValidPath, JSON.stringify( aRecord ) );
    fs.writeFileSync( path.join( sDirRecords, "ignored.tmp" ), "not a record" );
    const aValid = fzReadRecords( sDirRoot );
    expect( aValid.sProblem ).toBe( null );
    expect( aValid.maRecord ).toEqual( new Map([[ aRecord.id, aRecord ]]) );

    const sBadJsonPath = path.join( sDirRecords, "content-fedcba9876543210.json" );
    const sBadJson = "{ invalid JSON\n";
    fs.writeFileSync( sBadJsonPath, sBadJson );
    const aBadJson = fzReadRecords( sDirRoot );
    expect( aBadJson.sProblem ).toMatch( /content-reviews\/content-fedcba9876543210\.json is not valid JSON/ );
    expect( fs.readFileSync( sBadJsonPath, "utf8" )).toBe( sBadJson );

    fs.rmSync( sBadJsonPath );
    const sBadShapePath = path.join( sDirRecords, "content-abcdef0123456789.json" );
    const sBadShape = JSON.stringify({ ...aRecord, version: 2 });
    fs.writeFileSync( sBadShapePath, sBadShape );
    const aBadShape = fzReadRecords( sDirRoot );
    expect( aBadShape.sProblem ).toMatch( /content-reviews\/content-abcdef0123456789\.json has an invalid format/ );
    expect( fs.readFileSync( sBadShapePath, "utf8" )).toBe( sBadShape );

    fs.rmSync( sDirRecords, { recursive: true, force: true });
    fs.mkdirSync( path.dirname( sDirRecords ), { recursive: true });
    fs.writeFileSync( sDirRecords, "not a directory" );
    const aUnreadable = fzReadRecords( sDirRoot );
    expect( aUnreadable.sProblem ).toMatch( /content-reviews could not be read/ );
    expect( fs.readFileSync( sDirRecords, "utf8" )).toBe( "not a directory" );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
