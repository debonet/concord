// @spec specs/concord-process.md
"use strict";

const assert = require( "assert" );
const path = require( "path" );
const fs = require( "fs" );
const { fzMain: fzDiagnostics } = require( "../modules/module-df1928771e9f36ba/scripts/diagnostics.js" );
const { faContextModel } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/project-relationship-context.js" );
const { faSpecificationIntegrity } = require(
  "../modules/module-df1928771e9f36ba/scripts/specification-integrity.js"
);
const { fzWriteSpecificationIntegrity } = require(
  "../modules/module-df1928771e9f36ba/scripts/specification-integrity-writer.js"
);
const { fWriteConcord } = require( "./concord-fixture.js" );

// @proves s-ebe9ee
/* {#it-z2s42o} */ test( "diagnostics reports test-unit counts", () => {
  const sDirRoot = path.join(
    __dirname, "..", "tmp", `diagnostics-counts-${ process.pid }`
  );
  try{
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      suites: [{ name: "root", directories: [ "test" ] }],
      languages: [ "javascript" ],
      read_directories: [ "specs", "test" ],
      ignored_directories: []
    });
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
    fs.writeFileSync(
      path.join( sDirRoot, "specs", "test-units.md" ),
      "# Test units\n"
    );
    fs.writeFileSync(
      path.join( sDirRoot, "test", "unit.test.js" ),
      '// @spec specs/test-units.md\n'
        + '/* {#ut-unit01} */ test( "unit", () => {} );\n'
    );
    fs.writeFileSync(
      path.join( sDirRoot, "test", "integration.test.js" ),
      '// @spec specs/test-units.md\n'
        + '/* {#it-integ1} */ test( "integration", () => {} );\n'
    );
    fs.writeFileSync(
      path.join( sDirRoot, "test", "legacy.test.js" ),
      '// @spec specs/test-units.md\n'
        + '/* {#t-old001} */ test( "unclassified legacy", () => {} );\n'
    );
    const aContext = faContextModel( sDirRoot );
    fzWriteSpecificationIntegrity(
      sDirRoot, faSpecificationIntegrity( sDirRoot, aContext.aModel )
    );

    let sOut = "";
    const cExit = fzDiagnostics(
      [], sDirRoot, ( s ) => { sOut += s; }
    );

    assert.strictEqual( cExit, 0, sOut );
    assert.match( sOut, /1 unit test;/ );
    assert.match( sOut, /1 integration test;/ );
    assert.match( sOut, /1 unclassified legacy test unit;/ );
    assert.match( sOut, /0 integration tests? spanning modules/ );
    assert.match( sOut, /#t-old001 requires human kind classification/ );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
