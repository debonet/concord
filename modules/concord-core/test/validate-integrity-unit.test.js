"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fzGate } = require( "../scripts/validate.js" );
const { faSpecificationIntegrity } = require(
  "../scripts/specification-integrity.js"
);
const { fzWriteSpecificationIntegrity } = require(
  "../scripts/specification-integrity-writer.js"
);
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

// @proves s-e1w4a9
/* {#ut-posk1b} */ test( "validate reports an edited immutable statement with its current location", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/validate-integrity-unit-" )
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

// @proves s-mig033
// @proves s-mig034
/* {#ut-bqijem} */ test( "validate refuses a missing motive ledger only when motives are indexed", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/validate-motive-integrity-unit-" )
  );
  try{
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sDirRoot, "intent" ), { recursive: true });
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      intent_directories: [ "intent" ],
      read_directories: [ "specs", "intent" ],
      ignored_directories: [],
      suites: [{ name: "root", directories: [ "test" ] }]
    });
    fs.writeFileSync( path.join( sDirRoot, "specs", "rule.md" ),
      "# Rule\n\nAn incomplete specification.\n"
    );

    const fRun = () => {
      const aContext = faContextModel( sDirRoot );
      let sOutput = "";
      const cExit = fzGate(
        aContext.reader, ( sText ) => { sOutput += sText; }
      );
      return { cExit, sOutput };
    };

    const aNoMotive = fRun();
    expect( aNoMotive.sOutput ).not.toContain(
      ".concord/motive-hashes.json is missing"
    );
    fs.writeFileSync( path.join( sDirRoot, "intent", "change.md" ),
      "# Change\n\n{#m-abc123} USER: \"Preserve this behavior.\"\n"
    );

    const aWithMotive = fRun();
    expect( aWithMotive.cExit ).toBe( 1 );
    expect( aWithMotive.sOutput ).toMatch(
      /\(46\) \.concord\/motive-hashes\.json .*motive-hashes\.json is missing/
    );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
