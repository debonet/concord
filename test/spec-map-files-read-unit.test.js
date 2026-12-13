"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { TreeReader } = require( "../scripts/spec-map-index.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );

// @spec specs/concord-process.md
// @spec specs/spec-map-line-types.md
// @proves s-2l6ys1
// @proves s-m4fr78
// @proves s-nrp172
// @proves s-pkmrq7
/* {#it-nnvlg3} */ test( "reads nested implementation, test, and sidecar files under configured directories", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-files-read-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      read_directories: [ "src", "test" ],
      ignored_directories: [ "ignored" ],
      suites: [{ name: "root", directories: [ "test" ] }]
    });
    const fWrite = ( sPath, sText ) => {
      const sPathFull = path.join( sDirRoot, sPath );
      fs.mkdirSync( path.dirname( sPathFull ), { recursive: true });
      fs.writeFileSync( sPathFull, sText );
    };
    fWrite( "src/nested/module.js", "const moduleValue = true;\n" );
    fWrite( "src/nested/record.json", "{\"value\": true}\n" );
    fWrite(
      "src/nested/record.json.concord",
      "@implements s-abcdef@1234567\n"
    );
    fWrite( "src/ignored/hidden.js", "const ignored = true;\n" );
    fWrite( "test/nested/example.test.js", "test( \"example\", () => {} );\n" );

    const aReader = new TreeReader( sDirRoot, {
      vsDirRead: [ "src", "test" ],
      vsDirIgnored: [ "ignored" ],
      vsLanguage: [ "javascript" ],
      vaSuite: [{ name: "root", vsDir: [ "test" ] }]
    });
    const { vaGuided, vaCiter, vaSideBad } = aReader.faFilesRead();

    expect( vaSideBad ).toEqual([]);
    expect( vaGuided.map(( aFile ) => aFile.sPath ).sort()).toEqual([
      "src/nested/module.js",
      "src/nested/record.json",
      "test/nested/example.test.js"
    ]);
    expect( vaCiter.map(( aFile ) => aFile.sPath ).sort()).toEqual([
      "src/nested/module.js",
      "src/nested/record.json"
    ]);
    expect( vaGuided.find(( aFile ) => aFile.sPath === "src/nested/record.json" ))
      .toMatchObject({ bSide: true, sPathSidecar: "src/nested/record.json.concord" });
  }
  finally {
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
