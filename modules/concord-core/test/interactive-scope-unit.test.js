"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faSpecificationIntegrity } = require(
  "../scripts/specification-integrity.js"
);
const { fzWriteSpecificationIntegrity } = require(
  "../scripts/specification-integrity-writer.js"
);
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fzMain: fzDiagnostics } = require( "../scripts/diagnostics.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

// @proves s-bxs0rr
/* {#ut-qkfw46} */ test( "interactive checks are reported globally and scoped to their spec", () => {
  const sRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/interactive-scope-" )
  );
  try{
    fWriteConcord( sRoot, {
      spec_directories: [ "specs" ], read_directories: [ "specs" ],
      ignored_directories: []
    });
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fs.writeFileSync( path.join( sRoot, "specs", "a.md" ), [
      "# A", "", "Statement ids: complete", "", "## Checks", "",
      "* {#i-check1} **Do:** open screen A. **Look for:** result A.", ""
    ].join( "\n" ));
    fs.writeFileSync( path.join( sRoot, "specs", "b.md" ), [
      "# B", "", "Statement ids: complete", "", "## Checks", "",
      "* {#i-check2} **Do:** open screen B. **Look for:** result B.", ""
    ].join( "\n" ));
    const aContext = faContextModel( sRoot );
    fzWriteSpecificationIntegrity(
      sRoot, faSpecificationIntegrity( sRoot, aContext.aModel )
    );

    let sAll = "";
    expect( fzDiagnostics( [], sRoot, ( s ) => { sAll += s; })).toBe( 0 );
    expect( sAll ).toContain( "interactive checks with no implementation link (2)" );
    expect( sAll ).toContain( "specs/a.md" );
    expect( sAll ).toContain( "specs/b.md" );

    let sScoped = "";
    fzDiagnostics( [ "specs/b.md" ], sRoot, ( s ) => { sScoped += s; });
    expect( sScoped ).toContain( "interactive checks with no implementation link (1)" );
    expect( sScoped ).toContain( "specs/b.md" );
    expect( sScoped ).not.toContain( "specs/a.md" );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
