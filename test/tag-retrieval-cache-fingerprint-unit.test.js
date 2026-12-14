"use strict";

const fs = require( "fs" );
const path = require( "path" );

jest.mock( "../scripts/parse-cache.js", () => ({
  ...jest.requireActual( "../scripts/parse-cache.js" ),
  fsFingerprintParser: jest.fn(() => "fixture-fingerprint")
}));

const { fsFingerprintParser } = require( "../scripts/parse-cache.js" );
const { faLookupIndex } = require( "../scripts/tag-retrieval-cache.js" );
const { faParserModuleBytes } = require(
  "../scripts/parser-module-inventory.js"
);

// @spec specs/parse-cache.md
// @spec specs/parser-module-inventory.md
// @spec specs/tag-retrieval.md
// @proves s-3p6t8k
// @proves s-j9r2c4
/* {#it-vq0n7c} */ test(
  "tag retrieval fingerprints ordered bytes for its parser dependencies", () => {
    const sRoot = fs.mkdtempSync(
      path.join( __dirname, "..", "tmp", "tag-cache-fingerprint-" )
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
      faLookupIndex(
        sRoot,
        () => ({ sProblem: null, reader: aReader, aModel: { vaMarker: [] }}),
        () => ({ vaNode: [] })
      );

      const aParserConfig = fsFingerprintParser.mock.calls[ 0 ][ 0 ];
      const vaParserBytes = aParserConfig.aParserModuleBytes;
      expect( vaParserBytes ).toEqual( faParserModuleBytes( sRoot ));
      const asRequiredPath = [
        "relationship-index.js", "project-source-reader.js",
        "artifact-parser.js", "concord-overlay.js", "parse-cache.js",
        "languages/index.js", "languages/javascript.js"
      ];
      const vsBytes = vaParserBytes.map(( xBytes ) => xBytes.toString());
      asRequiredPath.forEach(( sPath ) => {
        expect( vsBytes ).toContain(
          fs.readFileSync( path.join( __dirname, "..", "scripts", sPath ),
            "utf8" )
        );
      });
      expect( vsBytes ).toContain(
        fs.readFileSync( require.resolve( "@babel/parser" ), "utf8" )
      );
      expect( vaParserBytes.every( Buffer.isBuffer )).toBe( true );
      expect( vsBytes.indexOf( fs.readFileSync(
        path.join( __dirname, "..", "scripts", "relationship-index.js" ),
        "utf8"
      ))).toBeLessThan( vsBytes.indexOf( fs.readFileSync(
        path.join( __dirname, "..", "scripts", "project-source-reader.js" ),
        "utf8"
      )));
    }
    finally{
      fs.rmSync( sRoot, { recursive: true, force: true });
    }
  }
);
