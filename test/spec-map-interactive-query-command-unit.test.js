"use strict";

const fs = require( "fs" );
const path = require( "path" );
const aIndex = require( "../scripts/spec-map-index.js" );
const { faContextModel } = aIndex;
const aReport = require( "./spec-map-report-api.js" );
const { fzList } = require( "../scripts/spec-map-query.js" )
  .faQueryOperations({ ...aIndex, ...aReport });
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );

// @proves s-31cdr2
// @proves s-8xfzz3
// @proves s-m4hujx
// @proves s-rypq7c
// @proves s-khy3o7
/* {#ut-qm393i} */ test( "list queries report whole-tree guidance and succeed for failed checks", () => {
  const sRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-interactive-query-unit-" )
  );
  try{
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    fWriteConcord( sRoot, {
      name: "Interactive query fixture",
      spec_directories: [ "specs" ],
      suites: [{ name: "root", directories: [ "test" ] }],
      languages: [ "javascript" ],
      read_directories: [ "specs", "test" ],
      ignored_directories: [],
      record_file: "test/interactive-passes.jsonl"
    });
    const sPathSpec = path.join( sRoot, "specs", "checks.md" );
    const sSpec = [
      "# Checks",
      "",
      "* {#i-check1} **Do:** inspect the menu. **Look for:** it opens.",
      "* {#g-first1 for=fixer} Read the contract.",
      ""
    ].join( "\n" );
    fs.writeFileSync( sPathSpec, sSpec );
    const sPathOtherSpec = path.join( sRoot, "specs", "other.md" );
    const sOtherSpec = [
      "# Other",
      "",
      "* {#g-second for=architect} Keep the boundary.",
      ""
    ].join( "\n" );
    fs.writeFileSync( sPathOtherSpec, sOtherSpec );
    const sPathRecord = path.join( sRoot, "test", "interactive-passes.jsonl" );
    const sRecord = JSON.stringify({
      sId: "i-check1", sVerdict: "fail", sDate: "2026-12-09",
      sNote: "menu stays closed"
    }) + "\n";
    fs.writeFileSync( sPathRecord, sRecord );

    const aContext = faContextModel( sRoot );
    expect( aContext.sProblem ).toBeNull();
    const vaOut = [];
    expect( fzList( aContext.reader, [ "--interactive" ],
      ( sText ) => vaOut.push( sText )
    )).toBe( 0 );
    expect( vaOut.join( "" )).toContain( "failed" );
    expect( vaOut.join( "" )).toContain( "Interactive checks: 0 passed of 1" );
    vaOut.length = 0;
    expect( fzList( aContext.reader, [ "--guidance" ],
      ( sText ) => vaOut.push( sText )
    )).toBe( 0 );
    expect( vaOut.join( "" )).toContain( "specs/checks.md" );
    expect( vaOut.join( "" )).toContain( "Read the contract." );
    expect( vaOut.join( "" )).toContain( "specs/other.md" );
    expect( vaOut.join( "" )).toContain( "Keep the boundary." );
    expect( fs.readFileSync( sPathSpec, "utf8" )).toBe( sSpec );
    expect( fs.readFileSync( sPathRecord, "utf8" )).toBe( sRecord );
    expect( fs.readFileSync( sPathOtherSpec, "utf8" )).toBe( sOtherSpec );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
