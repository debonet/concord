"use strict";

const fs = require( "fs" );
const path = require( "path" );

const mockParserBytes = [ Buffer.from( "first parser module" ),
  Buffer.from( "second parser module" ) ];
jest.mock( "../scripts/parser-module-inventory.js", () => ({
  faParserModuleBytes: jest.fn(() => mockParserBytes),
  fvaParserModulePaths: jest.fn(() => [])
}));
jest.mock( "../scripts/parse-cache.js", () => ({
  fsFingerprintParser: jest.fn(() => "fixture fingerprint")
}));

const { faParserModuleBytes } = require(
  "../scripts/parser-module-inventory.js"
);
const { fsFingerprintParser } = require( "../scripts/parse-cache.js" );
const { faLookupIndex } = require( "../scripts/tag-retrieval-cache.js" );

// @spec modules/module-df1928771e9f36ba/specs/tag-retrieval.md
// @spec modules/module-df1928771e9f36ba/specs/parser-module-inventory.md
// @proves s-j9r2c4
// @proves s-3p6t8k
/* {#ut-b8g21q} */ test( "tag cache forwards the shared ordered parser bytes to its fingerprint", () => {
  const sRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/tag-cache-consumer-" )
  );
  fs.mkdirSync( path.join( sRoot, ".git" ));
  fs.writeFileSync( path.join( sRoot, "concord.json" ), "{}\n" );
  const aReader = {
    sDirRoot: sRoot,
    aConfig: {
      dirs_specs: [], dirs_intents: [], dirs_guidance: [],
      vsDirRead: [], vsDirTest: [], vaSuite: []
    },
    fvaSpec: () => [],
    fvaTest: () => [],
    faFilesRead: () => ({ vaGuided: [] }),
    fvsDirExpanded: () => []
  };

  try{
    const fModel = jest.fn(() => ({
      sProblem: null, reader: aReader, aModel: { vaMarker: [] }
    }));
    const fTree = () => ({ vaNode: [] });
    const aOut = faLookupIndex( sRoot, fModel, fTree );

    expect( aOut.sProblem ).toBeNull();
    expect( faParserModuleBytes ).toHaveBeenCalledWith( sRoot );
    expect( fsFingerprintParser ).toHaveBeenCalledWith(
      expect.objectContaining({
        aParserModuleBytes: mockParserBytes,
        sDirRoot: sRoot
      })
    );
    expect( faLookupIndex( sRoot, fModel, fTree ).sProblem ).toBeNull();
    expect( fModel ).toHaveBeenCalledTimes( 1 );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
