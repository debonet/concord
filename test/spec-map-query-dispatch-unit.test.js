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
// @spec specs/spec-map-line-types.md
// @proves s-1jdhhf
// @proves s-2nx55n
// @proves s-eel840
// @proves s-kz8d46
// @proves s-kzyb2a
// @proves s-o4q3m9
/* {#ut-biqonr} */ test( "dispatches valid query forms and rejects unknown, duplicate, or wrong-type ids", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-query-dispatch-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      dirs_specs: [ "specs" ],
      read_directories: [],
      suites: [],
      languages: []
    });
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.writeFileSync( path.join( sDirRoot, "specs", "queries.md" ), [
      "# Query fixture",
      "",
      "## Queries",
      "",
      "* {#s-root01} The root statement.",
      "* {#s-child1 <s-root01} A derived statement.",
      "* {#p-point1 >s-root01} A pointer.",
      "* {#m-motv01} A motive.",
      "* {#s-duplic <s-root01} Duplicate marker one.",
      "* {#s-duplic <s-root01} Duplicate marker two.",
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
    const fQuery = ( vsArg ) => {
      let sOut = "";
      let sErr = "";
      const cExit = fzQuery( aReader, vsArg, ( s ) => { sOut += s; },
        ( s ) => { sErr += s; });
      return { sOut, sErr, cExit };
    };

    expect( fQuery([ "--hash", "s-root01" ])).toMatchObject({
      sOut: expect.stringMatching( /^[a-f0-9]{7}\n$/ ), sErr: "", cExit: 0
    });
    expect( fQuery([ "--candidates", "p-point1" ])).toMatchObject({
      sOut: "", sErr: expect.stringContaining( "pointer" ), cExit: 1
    });
    expect( fQuery([ "--hash", "p-point1" ])).toMatchObject({
      sOut: expect.stringMatching( /^[a-f0-9]{7}\n$/ ), sErr: "", cExit: 0
    });
    expect( fQuery([ "--sid", "p-point1" ])).toEqual({
      sOut: "specs/queries.md:7  p-point1  pointer\ns-root01  resolves\n",
      sErr: "",
      cExit: 0
    });
    expect( fQuery([ "--hash", "s-missing" ])).toMatchObject({
      sOut: "", sErr: expect.stringContaining( "no spec marks" ), cExit: 1
    });
    expect( fQuery([ "--sid", "s-duplic" ])).toMatchObject({
      sOut: "", sErr: expect.stringContaining( "marked at 2 places" ), cExit: 1
    });
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
