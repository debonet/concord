"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../scripts/project-relationship-context.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-n9ifqc
// @proves s-bnd001
// @proves s-jrmhcf
/* {#ut-3eb84t} */ test( "main context reads the supplied project's spec tree", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-main-project-root-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, { name: "Project Root" });
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.writeFileSync(
      path.join( sDirRoot, "specs", "project.md" ),
      "# Project\n\n## Rules\n\n* {#s-proj01} A project rule.\n"
    );

    const aContext = faContextModel( sDirRoot );

    expect( aContext.sProblem ).toBe( null );
    expect( aContext.reader.aConfig.sName ).toBe( "Project Root" );
    expect(
      aContext.aModel.vaSpecParsed.map(( aSpec ) => aSpec.sPath )
    ).toContain( "specs/project.md" );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
