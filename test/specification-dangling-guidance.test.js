"use strict";

const fs = require( "fs" );
const path = require( "path" );
const assert = require( "assert" );
const { fzMain: fzDiagnostics } = require( "../modules/module-df1928771e9f36ba/scripts/diagnostics.js" );
const { fzMain: fzValidate } = require( "../modules/module-df1928771e9f36ba/scripts/validate.js" );
const { faContextModel } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/project-relationship-context.js" );
const { faSpecificationIntegrity } = require(
  "../modules/module-df1928771e9f36ba/scripts/specification-integrity.js"
);
const { fzWriteSpecificationIntegrity } = require(
  "../modules/module-df1928771e9f36ba/scripts/specification-integrity-writer.js"
);
const { fWriteConcord } = require( "./concord-fixture.js" );

// @spec modules/module-df1928771e9f36ba/specs/specification-immutability.md
// @proves s-d2n4qy
// @proves s-l8v5cx
// @proves s-r3w7mp
/* {#it-y09cy2} */ test( "dangling specification links name their source and recovery", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../tmp/specification-dangling-guidance-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      read_directories: [ "specs", "test" ],
      ignored_directories: [],
      suites: [{ name: "root", directories: [ "test" ] }]
    });
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
    fs.writeFileSync(
      path.join( sDirRoot, "specs", "current.md" ),
      "# Current\n\nStatement ids: complete\n\n"
        + "* {#s-cur001 <arch} Current obligation.\n"
    );
    fs.writeFileSync(
      path.join( sDirRoot, "test", "stale.test.js" ),
      "// @proves s-old001\n"
        + "/* {#it-old001} */ test( \"old obligation\", () => {} );\n"
    );
    const aContext = faContextModel( sDirRoot );
    fzWriteSpecificationIntegrity(
      sDirRoot, faSpecificationIntegrity( sDirRoot, aContext.aModel )
    );

    let sDiagnostics = "";
    assert.strictEqual(
      fzDiagnostics( [], sDirRoot, ( s ) => { sDiagnostics += s; }),
      0,
      sDiagnostics
    );
    assert.match( sDiagnostics, /test\/stale\.test\.js:1/ );
    assert.match( sDiagnostics, /@proves s-old001/ );
    assert.match( sDiagnostics, /inspect the original obligation/ );
    assert.match( sDiagnostics, /retarget.*current statement/ );
    assert.match( sDiagnostics, /remove.*unsupported relationship/ );

    let sValidation = "";
    assert.strictEqual(
      fzValidate( [], sDirRoot, ( s ) => { sValidation += s; }), 1
    );
    assert.match( sValidation, /\(8\) test\/stale\.test\.js:1/ );
    assert.match( sValidation, /@proves s-old001/ );
    assert.match( sValidation, /inspect the original obligation/ );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
