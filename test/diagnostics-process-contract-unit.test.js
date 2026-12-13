"use strict";

const fs = require( "fs" );
const path = require( "path" );
const assert = require( "assert" );
const { fzMain: fzDiagnostics } = require( "../scripts/diagnostics.js" );
const { faContextModel } = require( "../scripts/spec-map-index.js" );
const {
  faSpecificationIntegrity, fzWriteSpecificationIntegrity
} = require( "../scripts/specification-integrity.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

// @spec specs/concord-process.md
// @proves s-vl53fd
/* {#ut-3453iz} */ test( "diagnostics accepts no path or one spec path", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "..", "tmp", "diagnostics-process-contract-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      read_directories: [ "specs" ],
      ignored_directories: []
    });
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.writeFileSync( path.join( sDirRoot, "specs", "only.md" ), [
      "# Only", "", "Statement ids: complete", "", "## Rules", "",
      "* {#s-only01 <arch} This spec is selected by its path.",
      "* {#p-only01 >specs/missing.md} The selected report has one pointer.", ""
    ].join( "\n" ));
    const aContext = faContextModel( sDirRoot );
    fzWriteSpecificationIntegrity(
      sDirRoot, faSpecificationIntegrity( sDirRoot, aContext.aModel )
    );

    let sAll = "";
    assert.strictEqual(
      fzDiagnostics( [], sDirRoot, ( s ) => { sAll += s; }), 0
    );
    assert.match( sAll, /dangling targets/ );
    assert.match( sAll, /specs\/only\.md/ );

    let sSelected = "";
    const cSelected = fzDiagnostics(
      [ "specs/only.md" ], sDirRoot, ( s ) => { sSelected += s; }
    );
    assert.notStrictEqual( cSelected, 0 );
    assert.match( sSelected, /specs\/only\.md/ );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
