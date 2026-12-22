"use strict";

const fs = require( "node:fs" );
const path = require( "node:path" );
const { ConfigReader, faConfigForText } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../../test/concord-fixture.js" );
const sDirTemp = path.join( process.cwd(), "tmp" );

// @proves s-re769l
/* {#ut-ih3cpe} */ test( "read_directories schema accepts only arrays", () => {
  const aValid = faConfigForText( fsConcordJson({
    read_directories: [ "src", "packages/*" ]
  }));
  expect( aValid.sProblem ).toBeNull();
  expect( aValid.aConfig.vsDirRead ).toEqual([ "src", "packages/*" ]);

  const aInvalid = faConfigForText( fsConcordJson({
    read_directories: "src"
  }));
  expect( aInvalid.aConfig ).toBeNull();
  expect( aInvalid.sProblem ).toContain( "read_directories" );
});

// @proves s-bpzckm
/* {#ut-cd6l4t} */ test( "ConfigReader lists child directories relative to its root and filters ignored names", () => {
  const sDirRoot = fs.mkdtempSync( path.join( sDirTemp, "config-read-dirs-" ));
  try{
    fs.mkdirSync( path.join( sDirRoot, "src", "pkg" ), { recursive: true });
    fs.mkdirSync( path.join( sDirRoot, "src", "vendor" ), { recursive: true });
    fs.writeFileSync( path.join( sDirRoot, "src", "file.js" ), "" );
    const oReader = new ConfigReader( sDirRoot );

    expect( oReader.fvsDirChild( "src", [ "vendor" ])).toEqual([ "src/pkg" ]);
    expect( oReader.fvsDirChild( "missing", [])).toEqual([]);
    expect( oReader.fvsDirChild( "src/file.js", [])).toEqual([]);
  } finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
