// @spec specs/artifact-model.md
// @spec specs/concord-process.md
// @spec specs/language-registry.md
"use strict";
const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../scripts/project-relationship-context.js" );
const { fWriteConcord } = require( "../../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );

// @proves s-2l6ys1
// @proves s-m4fr78
// @proves s-j9gjiz
// @proves s-599efd
/* {#ut-cu6vur} */ test( "faFilesRead combines declared source files and sidecar results", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-fa-files-read-unit-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      read_directories: [ "src", "assets" ],
      suites: [{ name: "root", directories: [ "test" ] }]
    });
    fs.mkdirSync( path.join( sDirRoot, "src" ), { recursive: true });
    fs.writeFileSync( path.join( sDirRoot, "src/module.js" ), "const ready = true;\n" );
    const aReader = faContextModel(
      sDirRoot, { bUseParseCache: false }
    ).reader;
    aReader.fvsDirExpanded = ( vsDir ) => vsDir;
    aReader.fvsPathFile = ( sDir ) => ({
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

// @proves s-71c3e9
// @proves s-126b1d
/* {#ut-q8a6w2} */ test( "source discovery includes extensionless scripts recognized by configured language readers", () => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-fa-files-shebang-" )
  );
  try{
    fWriteConcord( sDirRoot, {
      languages: [ "javascript", "bash" ],
      read_directories: [ "src" ],
      suites: [{ name: "root", directories: [ "test" ] }]
    });
    fs.mkdirSync( path.join( sDirRoot, "src" ), { recursive: true });
    fs.writeFileSync( path.join( sDirRoot, "src/node-tool" ),
      "#!/usr/bin/env node\nconsole.log( 'ready' );\n" );
    fs.writeFileSync( path.join( sDirRoot, "src/bash-tool" ),
      "#!/usr/bin/env bash\necho ready\n" );
    fs.writeFileSync( path.join( sDirRoot, "src/not-executable" ),
      "#!/usr/bin/env bash\necho ignored\n" );
    fs.chmodSync( path.join( sDirRoot, "src/node-tool" ), 0o755 );
    fs.chmodSync( path.join( sDirRoot, "src/bash-tool" ), 0o755 );
    fs.chmodSync( path.join( sDirRoot, "src/not-executable" ), 0o644 );

    const aReader = faContextModel(
      sDirRoot, { bUseParseCache: false }
    ).reader;
    const { vaGuided, vaCiter } = aReader.faFilesRead();

    expect( vaGuided.map(( aFile ) => aFile.sPath ).sort()).toEqual([
      "src/bash-tool", "src/node-tool"
    ]);
    expect( vaCiter.map(( aFile ) => aFile.sPath ).sort()).toEqual([
      "src/bash-tool", "src/node-tool"
    ]);
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
