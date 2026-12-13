"use strict";

const fs = require( "fs" );
const path = require( "path" );
const aIndex = require( "../scripts/spec-map-index.js" );
const { TreeReader } = aIndex;
const { ConfigReader } = require( "../scripts/concord-config.js" );
const aReport = require( "./spec-map-report-api.js" );
const { fzList } = require( "../scripts/spec-map-query.js" )
  .faQueryOperations({ ...aIndex, ...aReport });
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );

// @spec specs/spec-map.md
// @proves s-zybg31
// @proves s-b21zr4
/* {#ut-iuqpru} */ test( "lists only links spanning distinct suites", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-cross-suite-query-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      read_directories: [],
      suites: [
        { name: "unit", directories: [ "test/unit" ] },
        {
          name: "web-client",
          directories: [ "packages/web-client/test" ]
        }
      ],
      languages: [ "javascript" ]
    });
    fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sDirRoot, "test", "unit" ), {
      recursive: true
    });
    fs.mkdirSync( path.join(
      sDirRoot, "packages", "web-client", "test"
    ), { recursive: true });
    fs.writeFileSync( path.join( sDirRoot, "specs", "a.md" ), [
      "# Query fixture",
      "",
      "* {#s-cross1} A statement linked from both suites.",
      ""
    ].join( "\n" ));
    const sUnitTest = [
      "// @proves s-cross1",
      "/* {#ut-aaaaaa} */ test( \"unit\", () => {} );",
      ""
    ].join( "\n" );
    const sWebTest = [
      "// @proves s-cross1",
      "/* {#ut-bbbbbb} */ test( \"web\", () => {} );",
      ""
    ].join( "\n" );
    fs.writeFileSync(
      path.join( sDirRoot, "test", "unit", "a.test.js" ), sUnitTest
    );
    fs.writeFileSync(
      path.join(
        sDirRoot, "packages", "web-client", "test", "b.test.js"
      ), sWebTest
    );

    const aRead = new ConfigReader( sDirRoot ).faConfig();
    expect( aRead.sProblem ).toBeNull();
    const aReader = new TreeReader( sDirRoot, aRead.aConfig );
    let sOut = "";
    expect( fzList( aReader, [ "--cross-suite" ], ( s ) => {
      sOut += s;
    })).toBe( 0 );
    expect( sOut ).toBe([
      "specs/a.md:3  s-cross1",
      "  test/unit/a.test.js:1",
      "  packages/web-client/test/b.test.js:1",
      ""
    ].join( "\n" ));

    fWriteConcord( sDirRoot, {
      spec_directories: [ "specs" ],
      read_directories: [],
      suites: [ { name: "unit", directories: [ "test/unit" ] } ],
      languages: [ "javascript" ]
    });
    fs.mkdirSync( path.join( sDirRoot, "test", "unit", "nested" ), {
      recursive: true
    });
    fs.writeFileSync(
      path.join( sDirRoot, "test", "unit", "nested", "c.test.js" ),
      sWebTest.replace( "ut-bbbbbb", "ut-cccccc" )
    );
    const aReadSingle = new ConfigReader( sDirRoot ).faConfig();
    expect( aReadSingle.sProblem ).toBeNull();
    const aSingleSuiteReader = new TreeReader(
      sDirRoot, aReadSingle.aConfig
    );
    sOut = "";
    expect( fzList( aSingleSuiteReader, [ "--cross-suite" ], ( s ) => {
      sOut += s;
    })).toBe( 0 );
    expect( sOut ).toBe( "" );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
