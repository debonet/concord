"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faSourceReader } = require( "../scripts/project-source-reader.js" );

const aLanguage = { sName: "example" };
const fLanguageForPath = ( sPath, sText ) => (
  sPath === "src/example.js" && sText === "source" ? aLanguage : null
);
const fDiffForOverlay = ( sTextTarget, sPath, sTextVirtual, vnLineMap ) => ({
  sTextTarget, sPath, sTextVirtual, vnLineMap
});
const fMaskForPath = ( sText, sPath ) => [
  sPath === "src/example.js" ? "masked" : sText,
  new Set([ 1 ])
];
const fNormalForFile = ( sPath, sText ) => sPath + ":" + sText;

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
  fbTestPathForLanguage: () => false,
  faLanguageForPath: fLanguageForPath,
  ftMaskForPath: fMaskForPath,
  fsNormalForFile: fNormalForFile,
  fsDiffForOverlay: fDiffForOverlay
});
const sRoot = path.join( __dirname, "..", "tmp",
  `concord-source-boundary-${process.pid}` );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-n7ky2n
// @proves s-57qj65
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

// @proves s-1ecvra
// @proves s-euw8hd
// @proves s-7gkzjj
// @proves s-0w0xbo
// @proves s-f9q1v6
// @proves s-ae0525
// @proves s-88af36
/* {#ut-5nq9ce} */ test( "source reader composes artifact and persistence methods", () => {
  const reader = new aSource.TreeReader( sRoot, {
    dirs_specs: [ "specs" ],
    dirs_intents: [],
    dirs_guidance: [],
    vsDirIgnored: []
  });
  [ "fvaSpec", "fvaTest", "faFilesRead", "fvaRecord", "faObservationInput" ]
    .forEach(( sMethod ) => expect( typeof reader[ sMethod ]).toBe( "function" ));
  expect( reader.faLanguageForPath( "src/example.js", "source" ) )
    .toBe( aLanguage );
  expect( reader.faLanguageForPath( "src/other.js", "source" )).toBeNull();
  expect( reader.ftMaskForPath( "source", "src/example.js" ))
    .toEqual([ "masked", new Set([ 1 ]) ]);
  expect( reader.fsNormalForFile( "src/example.js", "source" ))
    .toBe( "src/example.js:source" );
  expect( reader.fsDiffForOverlay(
    "old", "source.json", "new", [ 0, 1 ]
  )).toEqual({
    sTextTarget: "old", sPath: "source.json", sTextVirtual: "new",
    vnLineMap: [ 0, 1 ]
  });
});
