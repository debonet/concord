"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { TreeReader } = require( "../scripts/spec-map-index.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );

// @proves s-2l6ys1
// @proves s-m4fr78
// @proves s-nrp172
// @proves s-pkmrq7
// @proves s-j9gjiz
/* {#it-7f00eu} */ test( "reads implementation files and sidecars only from configured roots", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-files-read-region-unit-" )
  );
  const fWrite = ( sPath, sText ) => {
    const sPathFull = path.join( sDirRoot, sPath );
    fs.mkdirSync( path.dirname( sPathFull ), { recursive: true });
    fs.writeFileSync( sPathFull, sText );
  };

  try{
    fWriteConcord( sDirRoot, {
      read_directories: [ "src", "guidance", "assets", "test" ],
      ignored_directories: [ "ignored" ],
      suites: [{ name: "root", directories: [ "test" ] }]
    });
    fWrite( "src/nested/module.js", "const moduleValue = true;\n" );
    fWrite( "src/nested/ignored/hidden.js", "const hiddenValue = true;\n" );
    fWrite( "src/nested/readme.md", "not a declared source language\n" );
    fWrite( "guidance/agent.js", "// @follows g-abcdef@1234567\n" );
    fWrite( "assets/deep/record.json", "{\"value\": true}\n" );
    fWrite(
      "assets/deep/record.json.concord",
      "@implements s-abcdef@1234567\n"
    );
    fWrite( "test/nested/example.test.js", "test( \"example\", () => {} );\n" );
    fWrite( "outside/not-read.js", "const outside = true;\n" );

    const aReader = new TreeReader( sDirRoot, {
      vsDirRead: [ "src", "guidance", "assets", "test" ],
      vsDirIgnored: [ "ignored" ],
      vsLanguage: [ "javascript" ],
      vaSuite: [{ name: "root", vsDir: [ "test" ] }]
    });
    const { vaGuided, vaCiter, vaSideBad } = aReader.faFilesRead();
    const aRecord = vaGuided.find(( aFile ) => (
      aFile.sPath === "assets/deep/record.json"
    ));

    expect( vaSideBad ).toEqual([]);
    expect( vaGuided.map(( aFile ) => aFile.sPath ).sort()).toEqual([
      "assets/deep/record.json",
      "guidance/agent.js",
      "src/nested/module.js",
      "test/nested/example.test.js"
    ]);
    expect( vaCiter.map(( aFile ) => aFile.sPath ).sort()).toEqual([
      "assets/deep/record.json",
      "guidance/agent.js",
      "src/nested/module.js"
    ]);
    expect( aRecord ).toMatchObject({
      bSide: true,
      sPathSidecar: "assets/deep/record.json.concord",
      sText: "@implements s-abcdef@1234567\n{\"value\": true}\n"
    });
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
