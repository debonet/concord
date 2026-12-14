"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faSourceReader } = require( "../scripts/project-source-reader.js" );

class ConfigReader {
  fvsDirExpanded( sPattern ){ return [ sPattern ]; }
}

const { TreeReader } = faSourceReader({
  ConfigReader,
  sFileConfig: "concord.json",
  fsPosix: ( sPath ) => sPath.split( path.sep ).join( "/" ),
  fsPathClean: ( sPath ) => sPath.split( path.sep ).join( "/" ),
  fbTestPathForLanguage: () => false,
  faLanguageForPath: () => null,
  faOverlay: () => ({ bOk: false }),
  fsDiffForOverlay: () => "",
  fsSidecarTargetState: () => "read",
  fbFileForLanguages: ( sPath ) => sPath.endsWith( ".js" ),
  maLanguage: new Map()
});

const sDirRoot = fs.mkdtempSync(
  path.join( __dirname, "..", "tmp", "concord-observation-input-unit-" )
);

afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

const fWrite = ( sPath, sText ) => {
  const sPathFull = path.join( sDirRoot, sPath );
  fs.mkdirSync( path.dirname( sPathFull ), { recursive: true });
  fs.writeFileSync( sPathFull, sText );
};

// @proves s-h01tkj
// @proves s-93c911
/* {#ut-o74i8b} */ test( "collects the declared observation sources and readable code files", () => {
  fWrite( "notes/observations.md", "observation source\n" );
  fWrite( "AGENTS.md", "rules source\n" );
  fWrite( "src/app.js", "// code source\n" );
  fWrite( "test/app.test.js", "// test source\n" );
  fWrite( "ignored/hidden.js", "// ignored source\n" );
  fWrite( "other/hidden.js", "// undeclared source\n" );

  const aReader = new TreeReader( sDirRoot, {
    sPathObservations: "notes/observations.md",
    vsPathRules: [ "AGENTS.md", "MISSING.md" ],
    vsDirRead: [ "src" ],
    vsDirIgnored: [ "ignored" ],
    vsLanguage: [ "javascript" ],
    vaSuite: [{ name: "root", vsDir: [ "test" ] }]
  }, null );

  const aInput = aReader.faObservationInput();
  expect( aReader.fvaSpec().map(( aFile ) => aFile.sPath )).not.toContain(
    "notes/observations.md"
  );
  expect( aInput.sPathObs ).toBe( "notes/observations.md" );
  expect( aInput.sTextObs ).toBe( "observation source\n" );
  expect( aInput.vaRules ).toEqual([
    { sPath: "AGENTS.md", sText: "rules source\n" },
    { sPath: "MISSING.md", sText: null }
  ]);
  expect( aInput.vaCode.map(( aFile ) => [ aFile.sPath, aFile.sText ] )).toEqual([
    [ "src/app.js", "// code source\n" ],
    [ "test/app.test.js", "// test source\n" ]
  ]);
});
