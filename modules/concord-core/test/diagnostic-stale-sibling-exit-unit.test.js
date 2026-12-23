"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain: fzDiagnostics } = require( "../scripts/diagnostics.js" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { faSpecificationIntegrity } = require(
  "../scripts/specification-integrity.js"
);
const { fzWriteSpecificationIntegrity } = require(
  "../scripts/specification-integrity-writer.js"
);
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

// @proves s-nudxy0
/* {#ut-qi5i22} */ test( "a stale sibling link fails only the diagnostics run for its target spec", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/diagnostics-stale-sibling-" )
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
    fs.writeFileSync( path.join( sDirRoot, "specs", "a.md" ), [
      "# A", "", "## Rules", "", "* {#s-sib001 <arch} The sibling rule.", ""
    ].join( "\n" ));
    fs.writeFileSync( path.join( sDirRoot, "specs", "b.md" ), [
      "# B", "", "## Required cases", "", "* `bee-sib-one` — the case holds.", ""
    ].join( "\n" ));
    fs.writeFileSync( path.join( sDirRoot, "test", "one.test.js" ), [
      "// @spec specs/b.md",
      "// @proves s-sib001@0000000",
      "test( \"bee-sib-one — holds\", () => {} );",
      ""
    ].join( "\n" ));
    const aContext = faContextModel( sDirRoot );
    fzWriteSpecificationIntegrity(
      sDirRoot, faSpecificationIntegrity( sDirRoot, aContext.aModel )
    );

    let sForSibling = "";
    const cForSibling = fzDiagnostics(
      [ "specs/b.md" ], sDirRoot, ( sText ) => { sForSibling += sText; }
    );
    expect( cForSibling ).toBe( 0 );
    expect( sForSibling ).toContain(
      "other specs' stale links in this spec's test files"
    );
    expect( sForSibling ).toContain( "test/one.test.js" );

    let sForTarget = "";
    const cForTarget = fzDiagnostics(
      [ "specs/a.md" ], sDirRoot, ( sText ) => { sForTarget += sText; }
    );
    expect( cForTarget ).not.toBe( 0 );
    expect( sForTarget ).toContain( "stale links" );
    expect( sForTarget ).toContain( "s-sib001" );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
