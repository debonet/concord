"use strict";

const fs = require( "fs" );
const path = require( "path" );

const mockParserBytes = [ Buffer.from( "first parser module" ),
  Buffer.from( "second parser module" ) ];
jest.mock( "../project-index/scripts/parser-module-inventory.js", () => ({
  faParserModuleBytes: jest.fn(() => mockParserBytes),
  fvaParserModulePaths: jest.fn(() => [])
}));
jest.mock( "../project-index/scripts/parse-cache.js", () => ({
  fsFingerprintParser: jest.fn(() => "fixture fingerprint"),
  fsPathCache: jest.requireActual( "../project-index/scripts/parse-cache.js" ).fsPathCache
}));

const { faParserModuleBytes } = require(
  "../project-index/scripts/parser-module-inventory.js"
);
const { fsFingerprintParser } = require( "../project-index/scripts/parse-cache.js" );
const { faLookupIndex } = require( "../scripts/tag-retrieval-cache.js" );

// @spec modules/module-df1928771e9f36ba/specs/tag-retrieval.md
// @spec modules/module-df1928771e9f36ba/specs/parser-module-inventory.md
// @proves s-j9r2c4
// @proves s-3p6t8k
// @proves s-k7r5mz
/* {#ut-b8g21q} */ test( "tag cache fingerprints parser bytes and handles index failures", () => {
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

    const sFailureRoot = fs.mkdtempSync(
      path.join( __dirname, "../../../tmp/tag-cache-failure-" )
    );
    fs.mkdirSync( path.join( sFailureRoot, ".git" ));
    fs.writeFileSync( path.join( sFailureRoot, "concord.json" ), "{}\n" );
    const aFailureReader = { ...aReader, sDirRoot: sFailureRoot };
    const fFailureModel = jest.fn(() => ({
      sProblem: "invalid project configuration"
    }));
    try{
      expect( faLookupIndex(
        sFailureRoot, fFailureModel, fTree
      )).toEqual({ aCache: null, sProblem: "invalid project configuration" });
      expect( fFailureModel ).toHaveBeenCalledTimes( 1 );

      const fRename = fs.renameSync;
      const aRename = jest.spyOn( fs, "renameSync" ).mockImplementation(
        ( sFrom, sTo ) => {
          if( sTo.endsWith( "tag-lookup.json" )){
            throw new Error( "cache replacement failed" );
          }
          return fRename.call( fs, sFrom, sTo );
        }
      );
      try{
        const aWriteFailure = faLookupIndex(
          sFailureRoot,
          () => ({
            sProblem: null, reader: aFailureReader,
            aModel: { vaMarker: [] }
          }),
          fTree
        );
        expect( aWriteFailure.sProblem ).toBeNull();
        expect( aWriteFailure.aCache.vaById ).toEqual([]);
      }
      finally{
        aRename.mockRestore();
      }
      expect( fs.readdirSync(
        path.join( sFailureRoot, ".git", "concord", "cache" )
      )).toEqual([]);
    }
    finally{
      fs.rmSync( sFailureRoot, { recursive: true, force: true });
    }
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
