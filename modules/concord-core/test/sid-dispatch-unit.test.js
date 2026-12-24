"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const aReport = require( "../../../test/diagnostic-test-api.js" );
const { faQueryOperations } = require( "../scripts/query-operations.js" );
const { fsProblemForId, fsProblemForType } = require( "../../query/scripts/query-id-problems.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );

// @spec specs/artifact-model.md
// @proves s-6gfnun
/* {#it-tqt8er} */ test( "dispatches --sid to its statement detail formatter", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-sid-dispatch-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      read_directories: [],
      suites: [{ name: "root", directories: [ "test" ] }],
      languages: [ "javascript" ]
    });
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.writeFileSync( path.join( sDirRoot, "specs", "query.md" ), [
      "# Query fixture",
      "",
      "## Query behavior",
      "",
      "* {#s-sid001} The statement detail is printed.",
      ""
    ].join( "\n" ));

    const aContext = faContextModel( sDirRoot );
    expect( aContext.sProblem ).toBeNull();
    const aReader = aContext.reader;
    const { fzQuery } = faQueryOperations({
      ...aReport,
      faModel: () => aContext.aModel,
      faModelForReader: () => aContext.aModel,
      fzSidObservation: () => 0,
      fsProblemForId,
      fsProblemForType
    });
    let sOut = "";
    let sErr = "";
    const cExit = fzQuery( aReader, [ "--sid", "s-sid001" ],
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; });

    expect( cExit ).toBe( 0 );
    expect( sErr ).toBe( "" );
    expect( sOut ).toContain( "s-sid001" );
    expect( sOut ).toContain( "The statement detail is printed." );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
