"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../project-index/scripts/project-relationship-context.js" );
const { fClearCache } = require( "../project-index/scripts/parse-cache.js" );
const { fzMain: fzDiagnostics } = require( "../scripts/diagnostics.js" );
const { fzMain: fzValidate } = require( "../scripts/validate-command.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sRoot = path.join( __dirname, "..", "tmp",
  `concord-context-model-${process.pid}` );

const sCacheRoot = path.join( sRoot, "tmp", "concord", "cache" );

const fWriteCacheProject = () => {
  fs.rmSync( sRoot, { recursive: true, force: true });
  fWriteConcord( sRoot );
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "specs", "cached.md" ),
    "# Cached project\n\n* {#s-cache01} This statement is parsed.\n" );
};

const fvsFilesUnder = ( sDir ) => {
  if( !fs.existsSync( sDir )){ return []; }
  return fs.readdirSync( sDir, { withFileTypes: true }).flatMap(( aEntry ) => {
    const sPath = path.join( sDir, aEntry.name );
    return aEntry.isDirectory() ? fvsFilesUnder( sPath ) : [ sPath ];
  });
};

const faWithSourceReadCount = ( vsPath, fWork ) => {
  const fsReadFile = fs.readFileSync;
  const asPath = new Set( vsPath.map(( sPath ) => path.resolve( sPath )));
  const vsRead = [];
  fs.readFileSync = function( sPath, ...aArg ){
    if( typeof sPath === "string" && asPath.has( path.resolve( sPath ))){
      vsRead.push( path.resolve( sPath ));
    }
    return fsReadFile.call( this, sPath, ...aArg );
  };
  try{
    return { xResult: fWork(), vsRead };
  }
  finally{
    fs.readFileSync = fsReadFile;
  }
};

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @spec modules/module-df1928771e9f36ba/specs/project-relationship-context.md
// @proves s-vqw2ei
// @proves s-936y5v
// @proves s-6q1v8x
// @proves s-7m4q2p
// @proves s-8d6t2c
// @proves s-057fc5
// @proves s-6cb339
// @proves s-936y5v
// @proves s-6q1v8x
// @proves s-7m4q2p
/* {#ut-m8a4pv} */ test( "context model builds a configured reader and relationship model", () => {
  fWriteConcord( sRoot );
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "specs", "context.md" ),
    "# Context\n\n* {#s-ctx001} Context statements are parsed.\n" );
  fs.writeFileSync( path.join( sRoot, "specs", "guidance.md" ),
    "# Guidance\n\n* {#g-guide1} Guidance cited by source code.\n" );
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "src", "context.js" ),
    "const value = true; // @implements s-ctx001\n" );
  fs.writeFileSync( path.join( sRoot, "src", "guide.js" ),
    "// @follows g-guide1@1234567\nconst guided = true;\n" );
  const sTestText = "// @proves s-ctx001\n"
    + 'test( "context proof", () => {} );\n';
  fs.writeFileSync( path.join( sRoot, "test", "context.test.js" ), sTestText );
  const aContext = faContextModel( sRoot );

  expect( aContext.sProblem ).toBeNull();
  expect( typeof aContext.reader.fvaSpec ).toBe( "function" );
  expect( aContext.aModel.vaSpecParsed.map(( aSpec ) => aSpec.sPath ))
    .toContain( "specs/context.md" );
  expect( aContext.aModel.vaMarker.map(( aMarker ) => aMarker.sId ))
    .toContain( "s-ctx001" );
  expect( aContext.aModel.vaTestParsed ).toEqual(expect.arrayContaining([
    expect.objectContaining({
      sPath: "test/context.test.js",
      sText: sTestText,
      vaLink: expect.arrayContaining([
        expect.objectContaining({ sId: "s-ctx001" })
      ])
    })
  ]));
  expect( aContext.aModel.aLines.vaCodeRefBad ).toEqual(expect.arrayContaining([
    expect.objectContaining({
      sPath: "src/context.js",
      sTarget: "s-ctx001",
      sReason: "misplaced"
    })
  ]));
  expect( aContext.aModel.aLines.vaFollows ).toEqual(expect.arrayContaining([
    expect.objectContaining({
      sPath: "src/guide.js", sId: "g-guide1", sReason: null
    })
  ]));
  const aJavaScript = aContext.reader.faLanguageForPath(
    "src/context.js", "const value = true; // @implements s-ctx001\n"
  );
  expect( aJavaScript.fvaCodeReference({
    sPath: "src/context.js",
    sText: "const value = true; // @implements s-ctx001\n"
  })).toEqual(expect.arrayContaining([
    expect.objectContaining({
      sKind: "implements", sTarget: "s-ctx001", bMisplaced: true
    })
  ]));
  expect( aJavaScript.fvaFollows({
    sPath: "src/guide.js",
    sText: "// @follows g-guide1@1234567\nconst guided = true;\n"
  })).toEqual(expect.arrayContaining([
    expect.objectContaining({ sPath: "src/guide.js", sId: "g-guide1" })
  ]));
  expect( fvsFilesUnder( sCacheRoot ).length ).toBeGreaterThan( 0 );
});

// @spec modules/module-df1928771e9f36ba/specs/project-relationship-context.md
// @proves s-vqw2ei
/* {#ut-u4v1jm} */ test( "context model can build the model without persistent parse cache", () => {
  fWriteConcord( sRoot );
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.writeFileSync(
    path.join( sRoot, "specs", "project.md" ),
    "# Project\n\n* {#s-prj002} Loaded without cache.\n"
  );

  const aContext = faContextModel( sRoot, { bUseParseCache: false });

  expect( aContext.sProblem ).toBeNull();
  expect( aContext.reader.aParseCache ).toBeUndefined();
  expect( aContext.aModel.aParseCache ).toBeUndefined();
  expect( aContext.aModel.vaMarker.map(( aMarker ) => aMarker.sId ))
    .toContain( "s-prj002" );
  expect( fs.existsSync( path.join( sRoot, "tmp", "concord", "cache" )))
    .toBe( false );
  fClearCache( sRoot );
});

// @spec modules/module-df1928771e9f36ba/specs/project-relationship-context.md
// @proves s-vqw2ei
// @proves s-4be2d1
// @proves s-b80636
/* {#ut-j6q0a3} */ test( "context model keeps persistent parse caching enabled by default", () => {
  fWriteConcord( sRoot );
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.writeFileSync(
    path.join( sRoot, "specs", "project.md" ),
    "# Project\n\n* {#s-prj003} Loaded with default cache.\n"
  );

  const aContext = faContextModel( sRoot );

  expect( aContext.sProblem ).toBeNull();
  expect( aContext.reader.aParseCache ).toBeDefined();
  expect( fs.existsSync( path.join( sRoot, "tmp", "concord", "cache" )))
    .toBe( true );
  fClearCache( sRoot );
});

// @proves s-8d6t2c
// @proves s-4be2d1
/* {#ut-f8nepu} */ test( "context builder delegates indexing and returns its shared model", () => {
  fWriteConcord( sRoot );
  const aModel = { vaSpecParsed: [], vaTestParsed: [], vaCode: [] };
  const fBuildModel = jest.fn(() => aModel);
  const aContext = faContextModel( sRoot, {
    faModelForContext: fBuildModel
  });
  expect( aContext.sProblem ).toBeNull();
  expect( aContext.aModel ).toBe( aModel );
  expect( fBuildModel ).toHaveBeenCalledWith(
    aContext.reader, aContext.reader.aParseCache
  );
  fClearCache( sRoot );
});

// @proves s-1222cf
// @proves s-e9df70
/* {#ut-b8qq2j} */ test( "source-reader file views reuse cached raw text", () => {
  fWriteConcord( sRoot );
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  const sText = "# Cached file\n\n* {#s-cached1} Cached text.\n";
  const sPath = path.join( sRoot, "specs", "cached.md" );
  fs.writeFileSync( sPath, sText );
  const aContext = faContextModel( sRoot );
  const { xResult: sRead, vsRead } = faWithSourceReadCount(
    [ sPath ], () => aContext.reader.faFile( "specs/cached.md" ).sText
  );
  expect( sRead ).toBe( sText );
  expect( vsRead ).toEqual([]);
  fClearCache( sRoot );
});

// @proves s-375f4f
/* {#ut-w9pp4h} */ test( "extensionless language classification reuses cached file text", () => {
  fWriteConcord( sRoot, {
    languages: [ "javascript", "bash" ],
    read_directories: [ "src", "test" ],
    suites: [{ name: "root", directories: [ "test" ] }]
  });
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  const sPath = path.join( sRoot, "src", "tool" );
  fs.writeFileSync( sPath, "#!/usr/bin/env bash\necho cached\n" );
  fs.chmodSync( sPath, 0o755 );
  const aReader = faContextModel( sRoot ).reader;
  const { xResult: aFiles, vsRead } = faWithSourceReadCount(
    [ sPath ], () => aReader.faFilesRead()
  );
  expect( aFiles.vaCiter.map(( aFile ) => aFile.sPath )).toContain( "src/tool" );
  expect( vsRead ).toEqual([]);
  fClearCache( sRoot );
});

// @proves s-1222cf
// @proves s-6cb339
// @proves s-3a22d5
// @proves s-126b1d
// @proves s-2541a9
// @proves s-4be2d1
// @proves s-84263e
/* {#it-21yfl8} */ test( "project context reads only changed source files and rebuilds cross-file relationships", () => {
  fWriteConcord( sRoot, {
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "src", "test" ]
  });
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, "specs", "index.md" ),
    "# Index\n\n* {#s-ctx001} First.\n* {#s-ctx002} Second.\n"
      + "* {#s-ctx003} Third.\n" );
  const sPathFirst = path.join( sRoot, "src", "first.js" );
  const sPathSecond = path.join( sRoot, "src", "second.js" );
  fs.writeFileSync( sPathFirst,
    "// @implements s-ctx001\nfunction first(){ return 1; }\n" );

  const aInitial = faContextModel( sRoot );
  expect( aInitial.aModel.vaCodeRef.map(( aRef ) => aRef.sId ))
    .toContain( "s-ctx001" );

  const { xResult: aCached, vsRead: vsUnchangedRead } = faWithSourceReadCount(
    [ path.join( sRoot, "specs", "index.md" ), sPathFirst ],
    () => faContextModel( sRoot )
  );
  expect( vsUnchangedRead ).toEqual([]);
  expect( aCached.aModel.vaCodeRef.map(( aRef ) => aRef.sId ))
    .toContain( "s-ctx001" );

  const vsProjectSource = [
    path.join( sRoot, "specs", "index.md" ), sPathFirst
  ];
  const { vsRead: vsCommandRead } = faWithSourceReadCount(
    vsProjectSource,
    () => {
      fzDiagnostics( [], sRoot, () => {}, () => {} );
      fzValidate( [], sRoot, () => {}, () => {} );
    }
  );
  expect( vsCommandRead ).toEqual([]);

  fs.writeFileSync( sPathFirst,
    "// @implements s-ctx002\nfunction first(){ return false; }\n" );
  fs.writeFileSync( sPathSecond,
    "// @implements s-ctx003\nfunction second(){ return 3; }\n" );
  const { xResult: aUpdated, vsRead: vsChangedRead } = faWithSourceReadCount(
    [ path.join( sRoot, "specs", "index.md" ), sPathFirst, sPathSecond ],
    () => faContextModel( sRoot )
  );
  expect( vsChangedRead.sort()).toEqual([ sPathFirst, sPathSecond ].sort());
  expect( aUpdated.aModel.vaCodeRef.map(( aRef ) => aRef.sId ).sort())
    .toEqual([ "s-ctx002", "s-ctx003" ]);

  fs.rmSync( sPathFirst );
  const { xResult: aDeleted, vsRead: vsDeletedRead } = faWithSourceReadCount(
    [ path.join( sRoot, "specs", "index.md" ), sPathSecond ],
    () => faContextModel( sRoot )
  );
  expect( vsDeletedRead ).toEqual([]);
  expect( aDeleted.aModel.vaCodeRef.map(( aRef ) => aRef.sId ))
    .toEqual([ "s-ctx003" ]);
});

// @spec modules/module-df1928771e9f36ba/specs/context.md
// @proves s-n9ifqc
// @proves s-abvpic
// @proves s-jrmhcf
/* {#ut-zhg9i0} */ test( "loads Concord artifacts from the supplied project root", () => {
  fs.rmSync( sRoot, { recursive: true, force: true });
  fWriteConcord( sRoot, {
    spec_directories: [ "specs" ],
    suites: [{ name: "root", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "specs", "test", "src" ],
    ignored_directories: [ "node_modules" ]
  });
  fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  fs.writeFileSync(
    path.join( sRoot, "specs", "project.md" ),
    "# Project\n\n* {#s-prj001} Loaded from this project.\n"
  );
  const sTestText = 'test( "project test", () => {} );\n';
  fs.writeFileSync( path.join( sRoot, "test", "project.test.js" ), sTestText );
  fs.writeFileSync( path.join( sRoot, "src", "project.js" ), "const project = true;\n" );

  const aContext = faContextModel( sRoot );

  expect( aContext.sProblem ).toBe( null );
  expect( aContext.reader.fvaSpec().map(( aFile ) => aFile.sPath ))
    .toContain( "specs/project.md" );
  expect( aContext.aModel.vaMarker.map(( aMarker ) => aMarker.sId ))
    .toContain( "s-prj001" );
  expect( aContext.aModel.vaTestParsed ).toMatchObject([{
    sPath: "test/project.test.js",
    sText: sTestText
  }]);
  expect( aContext.aModel.vaCode.map(( aFile ) => aFile.sPath ))
    .toContain( "src/project.js" );

  fs.writeFileSync( path.join( sRoot, "concord.json" ), "{ malformed\n" );
  const aMalformed = faContextModel( sRoot );
  expect( aMalformed.sProblem ).toMatch( /concord\.json/ );
  expect( aMalformed.aModel ).toBeUndefined();

  fs.rmSync( sRoot, { recursive: true, force: true });
});

// @spec modules/module-df1928771e9f36ba/specs/project-relationship-context.md
// @proves s-vqw2ei
/* {#ut-vxbq28} */ test( "context model uses the persistent parse cache by default", () => {
  fWriteCacheProject();

  expect( faContextModel( sRoot ).sProblem ).toBeNull();
  const vaCacheEntry = fvsFilesUnder( sCacheRoot );
  expect( vaCacheEntry.length ).toBeGreaterThan( 0 );

  const fReadFile = fs.readFileSync;
  const vaRead = [];
  const aReadSpy = jest.spyOn( fs, "readFileSync" ).mockImplementation(
    function( ...vaArg ){
      if( String( vaArg[ 0 ]).startsWith( sCacheRoot )){
        vaRead.push( String( vaArg[ 0 ]));
      }
      return fReadFile.apply( this, vaArg );
    }
  );
  try{
    expect( faContextModel( sRoot ).sProblem ).toBeNull();
  }
  finally{
    aReadSpy.mockRestore();
  }

  expect( vaRead.length ).toBeGreaterThan( 0 );
});

// @spec modules/module-df1928771e9f36ba/specs/relationship-index.md
// @proves s-vqw2ei
/* {#ut-9cb4m0} */ test( "context model can bypass persistent parse cache reads and writes", () => {
  fWriteCacheProject();
  expect( faContextModel( sRoot ).sProblem ).toBeNull();
  expect( fvsFilesUnder( sCacheRoot ).length ).toBeGreaterThan( 0 );

  const fReadFile = fs.readFileSync;
  const fWriteFile = fs.writeFileSync;
  const fRename = fs.renameSync;
  const vaCacheAccess = [];
  const fbCachePath = ( xPath ) => String( xPath ).startsWith( sCacheRoot );
  const aReadSpy = jest.spyOn( fs, "readFileSync" ).mockImplementation(
    function( ...vaArg ){
      if( fbCachePath( vaArg[ 0 ])){ vaCacheAccess.push( "read" ); }
      return fReadFile.apply( this, vaArg );
    }
  );
  const aWriteSpy = jest.spyOn( fs, "writeFileSync" ).mockImplementation(
    function( ...vaArg ){
      if( fbCachePath( vaArg[ 0 ])){ vaCacheAccess.push( "write" ); }
      return fWriteFile.apply( this, vaArg );
    }
  );
  const aRenameSpy = jest.spyOn( fs, "renameSync" ).mockImplementation(
    function( ...vaArg ){
      if( fbCachePath( vaArg[ 0 ]) || fbCachePath( vaArg[ 1 ])){
        vaCacheAccess.push( "rename" );
      }
      return fRename.apply( this, vaArg );
    }
  );
  try{
    const aContext = faContextModel( sRoot, { bUseParseCache: false });
    expect( aContext.sProblem ).toBeNull();
    expect( aContext.aModel.vaSpecParsed.map(( aSpec ) => aSpec.sPath ))
      .toContain( "specs/cached.md" );
  }
  finally{
    aReadSpy.mockRestore();
    aWriteSpy.mockRestore();
    aRenameSpy.mockRestore();
  }

  expect( vaCacheAccess ).toEqual([]);
});
