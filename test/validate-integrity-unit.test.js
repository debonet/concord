"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../scripts/spec-map-index.js" );
const { fzGate } = require( "../scripts/validate.js" );
const {
  faSpecificationIntegrity, fzWriteSpecificationIntegrity
} = require( "../scripts/specification-integrity.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

// @proves s-e1w4a9
/* {#ut-posk1b} */ test( "validate reports an edited immutable statement with its current location", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "..", "tmp", "validate-integrity-unit-" )
  );
  try{
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      read_directories: [ "specs" ],
      ignored_directories: [],
      suites: [{ name: "root", directories: [ "test" ] }]
    });
    const sPathSpec = path.join( sDirRoot, "specs", "rule.md" );
    fs.writeFileSync( sPathSpec,
      "# Rule\n\n* {#s-abc123} Original obligation.\n"
    );
    const aOriginal = faContextModel( sDirRoot );
    fzWriteSpecificationIntegrity(
      sDirRoot, faSpecificationIntegrity( sDirRoot, aOriginal.aModel )
    );

    fs.writeFileSync( sPathSpec,
      "# Rule\n\n* {#s-abc123} Edited obligation.\n"
    );
    const dChanged = new Date( Date.now() + 5000 );
    fs.utimesSync( sPathSpec, dChanged, dChanged );
    const aChanged = faContextModel( sDirRoot );
    let sOutput = "";
    const cExit = fzGate(
      aChanged.reader, ( sText ) => { sOutput += sText; }
    );

    expect( cExit ).toBe( 1 );
    expect( sOutput ).toMatch(
      /\(46\) specs\/rule\.md:3  .*immutable specification #s-abc123 has changed;.*run concord remap/
    );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
