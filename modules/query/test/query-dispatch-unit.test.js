"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fzMain } = require( "../../concord-core/scripts/query.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @spec specs/artifact-model.md
// @spec specs/artifact-markers.md
// @proves s-1jdhhf
// @proves s-2nx55n
// @proves s-eel840
// @proves s-kz8d46
// @proves s-kzyb2a
// @proves s-o4q3m9
/* {#ut-biqonr} */ test( "dispatches valid query forms and rejects unknown, duplicate, or wrong-type ids", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-query-dispatch-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      read_directories: [ "specs" ],
      suites: [{ name: "root", directories: [ "test" ] }],
      languages: [ "javascript" ],
      ignored_directories: []
    });
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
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

    const fQuery = ( vsArg ) => {
      let sOut = "";
      let sErr = "";
      const cExit = fzMain(
        vsArg, sDirRoot,
        ( s ) => { sOut += s; },
        ( s ) => { sErr += s; },
        { faContextModel: ( sDir ) => faContextModel(
          sDir, { bUseParseCache: false }
        ) }
      );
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
