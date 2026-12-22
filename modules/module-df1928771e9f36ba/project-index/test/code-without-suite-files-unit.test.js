"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faCreateLanguageRegistry } = require( "../../../module-4a54c738331d3656/scripts/language-registry.js" );
const { faSourceReader } = require( "../scripts/project-source-reader.js" );

class ConfigReader {
  fvsDirExpanded( vsDir ){ return vsDir; }
}

// @spec specs/artifact-model.md
// @proves s-sg7zoy
/* {#ut-e801j7} */ test( "suite files are excluded from implementation-file discovery", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( process.cwd(), "tmp", "concord-code-without-suite-" )
  );
  try{
    const fWrite = ( sPath, sText ) => {
      const sPathFull = path.join( sDirRoot, sPath );
      fs.mkdirSync( path.dirname( sPathFull ), { recursive: true });
      fs.writeFileSync( sPathFull, sText );
    };
    fWrite( "src/main.js", "const main = true;\n" );
    fWrite( "test/main.test.js", 'test( "main", () => {} );\n' );
    fWrite( "test-support/helper.js", "const helper = true;\n" );
    fWrite( "test/metadata.json", "{}\n" );
    fWrite( "test/metadata.json.concord", "diff\n" );
    const aRegistry = faCreateLanguageRegistry(() => ({}));
    const { TreeReader } = faSourceReader({
      ConfigReader,
      fsPosix: ( sPath ) => sPath.split( path.sep ).join( "/" ),
      fsPathClean: ( sPath ) => sPath.split( path.sep ).join( "/" ),
      fbTestPathForLanguage: aRegistry.fbTestPathForLanguage,
      faLanguageForPath: aRegistry.faLanguageForPath,
      fbFileForLanguages: aRegistry.fbFileForLanguages,
      maLanguage: aRegistry.maLanguage,
      faOverlay: () => ({
        bOk: true, sText: "virtual", vaDirective: [], vnLineMap: []
      })
    });
    const reader = new TreeReader( sDirRoot, {
      vsDirRead: [ "src", "test", "test-support" ],
      vsDirIgnored: [],
      vsLanguage: [ "javascript" ],
      vaSuite: [{ name: "root", vsDir: [ "test" ] }]
    });
    const { vaGuided, vaCiter } = reader.faFilesRead();

    expect( vaCiter.map(( aFile ) => aFile.sPath )).toEqual([
      "src/main.js", "test-support/helper.js", "test/metadata.json"
    ]);
    expect( vaGuided.map(( aFile ) => aFile.sPath )).toEqual([
      "src/main.js", "test-support/helper.js", "test/main.test.js",
      "test/metadata.json"
    ]);
  } finally {
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
