"use strict";

const fs = require( "fs" );
const path = require( "path" );
const assert = require( "assert" );
const { fzMain: fzDiagnostics } = require( "../scripts/diagnostics.js" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faSpecificationIntegrity } = require(
  "../scripts/specification-integrity.js"
);
const { fzWriteSpecificationIntegrity } = require(
  "../scripts/specification-integrity-writer.js"
);
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

// @proves s-e1w4a9
/* {#ut-3dwnep} */ test( "diagnostics reports an edited immutable statement and its location", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/diagnostics-immutable-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      read_directories: [ "specs" ],
      ignored_directories: [],
      suites: [{ name: "root", directories: [ "test" ] }]
    });
    const sPathSpec = path.join( sDirRoot, "specs", "rule.md" );
    fs.mkdirSync( path.dirname( sPathSpec ), { recursive: true });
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
    let sOutput = "";
    const cExit = fzDiagnostics(
      [], sDirRoot, ( sText ) => { sOutput += sText; }
    );

    assert.strictEqual( cExit, 1 );
    assert.match( sOutput,
      /specs\/rule\.md:3\s+immutable specification #s-abc123 has changed/
    );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
