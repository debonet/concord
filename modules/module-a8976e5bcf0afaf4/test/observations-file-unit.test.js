"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faSourceReader } = require( "../../module-df1928771e9f36ba/project-index/scripts/project-source-reader.js" );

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

const sDirRoot = path.join(
  __dirname, "..", "tmp", "concord-observations-file-" + process.pid
);

beforeEach(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));
afterAll(() => fs.rmSync( sDirRoot, { recursive: true, force: true }));

// @proves s-89dowx
/* {#ut-i8exqj} */ test( "returns no observation file when the setting is absent", () => {
  const aReader = new TreeReader( "unused-project-root", {}, null );
  expect( aReader.faObservationFile()).toBeNull();
});

// @proves s-jt2a2g
/* {#ut-jubxvc} */ test( "reads entries only from the configured observations file", () => {
  fs.mkdirSync( path.join( sDirRoot, "notes" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, "notes", "observations.md" ), "declared\n" );
  fs.writeFileSync( path.join( sDirRoot, "observations.md" ), "other\n" );
  const aReader = new TreeReader( sDirRoot, {
    sPathObservations: "notes/observations.md"
  }, null );

  expect( aReader.faObservationFile()).toEqual({
    sPath: "notes/observations.md", sText: "declared\n"
  });
});
