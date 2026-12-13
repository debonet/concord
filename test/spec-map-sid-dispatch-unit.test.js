"use strict";

const fs = require( "fs" );
const path = require( "path" );
const aIndex = require( "../scripts/spec-map-index.js" );
const { TreeReader } = aIndex;
const aReport = require( "./spec-map-report-api.js" );
const { fzQuery } = require( "../scripts/spec-map-query.js" )
  .faQueryOperations({ ...aIndex, ...aReport });
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );

// @spec specs/spec-map.md
// @proves s-6gfnun
/* {#it-tqt8er} */ test( "dispatches --sid to its statement detail formatter", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-sid-dispatch-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      dirs_specs: [ "specs" ],
      read_directories: [],
      suites: [],
      languages: []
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

    const aReader = new TreeReader( sDirRoot, {
      dirs_specs: [ "specs" ],
      dirs_intents: [],
      dirs_guidance: [],
      vsDirRead: [],
      vsDirIgnored: [],
      vsLanguage: [],
      vaSuite: [],
      vsDirTest: [],
      vsPathTest: [],
      sPathObservations: "observations.md",
      sPathRecord: "test/interactive-passes.jsonl"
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
