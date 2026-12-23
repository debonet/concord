"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );

// @spec specs/concord-process.md
// @spec specs/artifact-markers.md
// @spec specs/language-registry.md
// @proves s-2l6ys1
// @proves s-m4fr78
// @proves s-599efd
// @proves s-pkmrq7
// @proves s-71c3e9
/* {#it-nnvlg3} */ test( "reads nested implementation, test, and sidecar files under configured directories", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-files-read-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      languages: [ "javascript", "bash" ],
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
    fWrite( "src/nested/node-tool",
      "#!/usr/bin/env node\nconsole.log( 'ready' );\n" );
    fs.chmodSync( path.join( sDirRoot, "src/nested/node-tool" ), 0o755 );
    fWrite( "src/nested/bash-tool", "#!/usr/bin/env bash\necho ready\n" );
    fs.chmodSync( path.join( sDirRoot, "src/nested/bash-tool" ), 0o755 );
    fWrite( "src/nested/not-executable",
      "#!/usr/bin/env bash\necho ignored\n" );
    fs.chmodSync( path.join( sDirRoot, "src/nested/not-executable" ), 0o644 );
    fWrite( "src/nested/record.json", "{\"value\": true}\n" );
    fWrite(
      "src/nested/record.json.concord",
      "@implements s-abcdef@1234567\n"
    );
    fWrite( "src/ignored/hidden.js", "const ignored = true;\n" );
    fWrite( "test/nested/example.test.js", "test( \"example\", () => {} );\n" );

    const aReader = faContextModel(
      sDirRoot, { bUseParseCache: false }
    ).reader;
    const { vaGuided, vaCiter, vaSideBad } = aReader.faFilesRead();

    expect( vaSideBad ).toEqual([]);
    expect( vaGuided.map(( aFile ) => aFile.sPath ).sort()).toEqual([
      "src/nested/bash-tool",
      "src/nested/module.js",
      "src/nested/node-tool",
      "src/nested/record.json",
      "test/nested/example.test.js"
    ]);
    expect( vaCiter.map(( aFile ) => aFile.sPath ).sort()).toEqual([
      "src/nested/bash-tool",
      "src/nested/module.js",
      "src/nested/node-tool",
      "src/nested/record.json"
    ]);
    expect( vaGuided.find(( aFile ) => aFile.sPath === "src/nested/record.json" ))
      .toMatchObject({ bSide: true, sPathSidecar: "src/nested/record.json.concord" });
  }
  finally {
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
