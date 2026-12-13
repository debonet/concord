// @spec specs/spec-map.md
// @spec specs/concord-process.md
"use strict";
const fs = require( "fs" );
const path = require( "path" );
const { TreeReader } = require( "../scripts/spec-map-index.js" );
const { fWriteConcord } = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );

// @proves s-2l6ys1
// @proves s-m4fr78
// @proves s-nrp172
// @proves s-j9gjiz
/* {#ut-cu6vur} */ test( "faFilesRead combines declared source files and sidecar results", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-fa-files-read-unit-" )
  );
  try{
    fWriteConcord( sDirRoot );
    fs.mkdirSync( path.join( sDirRoot, "src" ), { recursive: true });
    fs.writeFileSync( path.join( sDirRoot, "src/module.js" ), "const ready = true;\n" );
    const aReader = new TreeReader( sDirRoot, {
      vsDirRead: [ "src", "assets" ], vsDirIgnored: [],
      vsLanguage: [ "javascript" ],
      vaSuite: [{ name: "root", vsDir: [ "test" ] }]
    });
    aReader.fvsDirExpanded = ( vsDir ) => vsDir;
    aReader.fvsPathWalk = ( sDir ) => ({
      src: [ "src/module.js" ], assets: [ "assets/record.json" ],
      test: [ "test/example.test.js" ]
    })[ sDir ] || [];
    aReader.fvaTest = () => [{ sPath: "test/example.test.js" }];
    const aSideFile = {
      sPath: "assets/record.json", sPathSidecar: "assets/record.json.concord",
      bSide: true
    };
    const aSideBad = { sPath: "assets/broken.json.concord", sState: "missing" };
    aReader.faSidecars = jest.fn(( vsPath, fbFileRead, vsTestPath ) => {
      expect( vsPath ).toEqual([ "assets/record.json", "src/module.js" ]);
      expect( fbFileRead( "src/module.js" )).toBe( true );
      expect( fbFileRead( "assets/record.json" )).toBe( false );
      expect( vsTestPath ).toEqual(new Set([ "test/example.test.js" ]));
      return { vaSide: [ aSideFile ], vaSideBad: [ aSideBad ] };
    });
    aReader.fvaFile = jest.fn(( vsPath ) => {
      expect( vsPath ).toEqual([ "src/module.js" ]);
      return [{ sPath: "src/module.js" }];
    });

    const aRead = aReader.faFilesRead();

    expect( aReader.faSidecars ).toHaveBeenCalledTimes( 1 );
    expect( aReader.fvaFile ).toHaveBeenCalledTimes( 1 );
    expect( aRead.vaGuided.map(( aFile ) => aFile.sPath ).sort()).toEqual([
      "assets/record.json", "src/module.js"
    ]);
    expect( aRead.vaCiter.map(( aFile ) => aFile.sPath ).sort()).toEqual([
      "assets/record.json", "src/module.js"
    ]);
    expect( aRead.vaSideBad ).toEqual([ aSideBad ]);
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
