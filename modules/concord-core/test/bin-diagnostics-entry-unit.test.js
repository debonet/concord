"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faSpecificationIntegrity } = require(
  "../scripts/specification-integrity.js"
);
const { fzWriteSpecificationIntegrity } = require(
  "../scripts/specification-integrity-writer.js"
);
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

// @spec specs/build.md
// @proves s-jrxz5t
/* {#ut-881j2q} */ test( "diagnostics binary forwards its working directory, output, and exit status", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/diagnostics-entry-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      read_directories: [ "specs" ],
      ignored_directories: []
    });
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.writeFileSync( path.join( sDirRoot, "specs", "selected.md" ), [
      "# Selected", "", "Statement ids: complete", "", "## Rules", "",
      "* {#s-selected1 <arch} Diagnostics reads the caller's project.", ""
    ].join( "\n" ));
    const aContext = faContextModel( sDirRoot );
    fzWriteSpecificationIntegrity(
      sDirRoot, faSpecificationIntegrity( sDirRoot, aContext.aModel )
    );

    const aResult = spawnSync(
      process.execPath,
      [ path.join( __dirname, "../bin/diagnostics" ) ],
      { cwd: sDirRoot, encoding: "utf8" }
    );
    assert.strictEqual( aResult.status, 0, aResult.stderr );
    assert.strictEqual( aResult.stderr, "" );
    assert.match( aResult.stdout, /specs\/selected\.md/ );
    assert.doesNotMatch( aResult.stdout, /specs\/build\.md/ );

    const aInvalid = spawnSync(
      process.execPath,
      [ path.join( __dirname, "../bin/diagnostics" ), "--hash" ],
      { cwd: sDirRoot, encoding: "utf8" }
    );
    assert.strictEqual( aInvalid.status, 2 );
    assert.strictEqual( aInvalid.stdout, "" );
    assert.match( aInvalid.stderr, /^usage: concord diagnostics/ );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
