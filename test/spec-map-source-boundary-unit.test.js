"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faSourceReader } = require( "../scripts/spec-map-source.js" );

class ConfigReader {
  fvsDirExpanded( sPattern ){
    return sPattern === "specs" ? [ "specs" ] : [];
  }
}

const aSource = faSourceReader({
  ConfigReader,
  sFileConfig: "concord.json",
  fbPathIgnored: () => false,
  fsPosix: ( sPath ) => sPath.split( path.sep ).join( "/" ),
  fsPathClean: ( sPath ) => sPath.split( path.sep ).join( "/" ),
  fbTestPathForLanguage: () => false
});
const sRoot = path.join( __dirname, "..", "tmp",
  `spec-map-source-boundary-${process.pid}` );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-n7ky2n
/* {#ut-4q9bo3} */ test( "source reader discovers files under configured spec roots", () => {
  const sPathSpec = path.join( sRoot, "specs", "example.md" );
  fs.mkdirSync( path.dirname( sPathSpec ), { recursive: true });
  fs.writeFileSync( sPathSpec, "# Example\n" );

  const reader = new aSource.TreeReader( sRoot, {
    dirs_specs: [ "specs" ],
    dirs_intents: [],
    dirs_guidance: [],
    vsDirIgnored: []
  });
  const vaSpec = reader.fvaSpec();

  expect( vaSpec.map(( aFile ) => aFile.sPath )).toEqual([
    "specs/example.md"
  ]);
  expect( vaSpec[ 0 ].sText ).toBe( "# Example\n" );
});
