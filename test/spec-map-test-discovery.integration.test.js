"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { TreeReader, faModel } = require( "../scripts/spec-map-index.js" );
const { ConfigReader } = require( "../scripts/concord-config.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );

const faModelForConfiguredFile = ( sLanguage, sPath, sText ) => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-explicit-test-file-" )
  );
  fWriteConcord( sDirRoot, {
    languages: [ sLanguage ], test_files: [ sPath ],
    suites: [{ name: "root", directories: [ "test" ] }],
    read_directories: [], ignored_directories: []
  });
  fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
  const sPathFull = path.join( sDirRoot, sPath );
  fs.mkdirSync( path.dirname( sPathFull ), { recursive: true });
  fs.writeFileSync( sPathFull, sText );
  const aRead = new ConfigReader( sDirRoot ).faConfig();
  if( aRead.sProblem !== null ){
    fs.rmSync( sDirRoot, { recursive: true, force: true });
    throw new Error( aRead.sProblem );
  }
  const aReader = new TreeReader( sDirRoot, aRead.aConfig );
  return {
    sDirRoot,
    aModel: faModel({ vaSpec: [], vaTest: aReader.fvaTest() })
  };
};

// @proves s-kp16mu
/* {#it-na609x} */ test( "parses an explicitly listed Rust file as a test", () => {
  const { sDirRoot, aModel } = faModelForConfiguredFile(
    "rust", "fixtures/manual.rs", "#[test]\nfn explicitly_listed() {}\n"
  );
  try{
    expect( aModel.vaTestParsed ).toHaveLength( 1 );
    expect( aModel.vaTestParsed[ 0 ].sPath ).toBe( "fixtures/manual.rs" );
    expect( aModel.vaCallTest.map(( aCall ) => aCall.sName ))
      .toEqual([ "explicitly_listed" ]);
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});

// @proves s-shxv5z
/* {#it-nnpf8d} */ test( "parses an explicitly listed Bash file as a test", () => {
  const { sDirRoot, aModel } = faModelForConfiguredFile(
    "bash", "checks/manual.sh", "#!/bin/bash\nprintf 'checked\\n'\n"
  );
  try{
    expect( aModel.vaTestParsed ).toHaveLength( 1 );
    expect( aModel.vaTestParsed[ 0 ].sPath ).toBe( "checks/manual.sh" );
    expect( aModel.vaCallTest.map(( aCall ) => aCall.sName ))
      .toEqual([ "manual" ]);
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
