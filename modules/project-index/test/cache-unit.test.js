"use strict";

const fs = require( "fs" );
const crypto = require( "crypto" );
const path = require( "path" );
const v8 = require( "v8" );
const { ParseCache, fClearCache, fClearParseCache, fInvalidateCachedFiles,
  fsPathCache } = require(
  "../scripts/parse-cache.js"
);
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "concord-cache-unit-" + process.pid
);
const sPathCacheDir = path.join( sDirFixture, "tmp", "concord", "cache" );

const fWriteTree = () => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
};

const faCacheInput = ( sPath, sText, nMtimeMs = 1 ) => ({
  sPath,
  sText,
  nSize: String( Buffer.byteLength( sText )),
  sMtimeNs: String( nMtimeMs )
});

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

// @proves s-abnt7s
/* {#ut-v6m2nk} */ test( "a renamed path does not retrieve the old path's cached parse", () => {
  fWriteTree();
  let cParse = 0;
  const aCache = new ParseCache( sDirFixture, "renamed-path" );
  const fxParse = ( aInput ) => {
    cParse++;
    return `${aInput.sPath}:${aInput.sText}`;
  };
  const aOriginal = faCacheInput( "specs/original.md", "same text" );
  expect( aCache.fxParse( "spec", aOriginal, fxParse ))
    .toBe( "specs/original.md:same text" );

  const aRenamed = { ...aOriginal, sPath: "specs/renamed.md" };
  expect( new ParseCache( sDirFixture, "renamed-path" )
    .fxParse( "spec", aRenamed, fxParse )).toBe( "specs/renamed.md:same text" );
  expect( new ParseCache( sDirFixture, "renamed-path" )
    .fxParse( "spec", aRenamed, fxParse )).toBe( "specs/renamed.md:same text" );
  expect( cParse ).toBe( 2 );
});

// @proves s-lxo4qe
/* {#ut-89p0t6} */ test( "stores the cache inside a directory-based Git metadata folder", () => {
  fWriteTree();
  fs.mkdirSync( path.join( sDirFixture, ".git" ), { recursive: true });
  const aCache = new ParseCache( sDirFixture, "git-cache" );
  aCache.fxParse(
    "spec", faCacheInput( "specs/a.md", "alpha" ), ( aInput ) => aInput
  );
  expect( fs.existsSync( path.join(
    sDirFixture, ".git", "concord", "cache"
  ))).toBe( true );
  expect( fs.existsSync( path.join(
    sDirFixture, "tmp", "concord", "cache"
  ))).toBe( false );
});

// @proves s-lxo4qe
// @proves s-bnd024
/* {#ut-c0wefa} */ test( "uses the temporary cache path when .git is a file", () => {
  fWriteTree();
  fs.writeFileSync( path.join( sDirFixture, ".git" ), "gitdir: ../.git/worktrees/x\n" );
  new ParseCache( sDirFixture, "git-file-cache" ).fxParse(
    "spec", faCacheInput( "specs/a.md", "alpha" ), ( aInput ) => aInput
  );
  expect( fs.existsSync( path.join(
    sDirFixture, "tmp", "concord", "cache"
  ))).toBe( true );

  const sReadOnlyRoot = path.join( sDirFixture, "readonly-cache" );
  fs.mkdirSync( path.join( sReadOnlyRoot, ".git" ), { recursive: true });
  const fAccess = fs.accessSync;
  const fSpy = jest.spyOn( fs, "accessSync" ).mockImplementation(( sPath, ...vaArg ) => {
    if( sPath === path.join( sReadOnlyRoot, ".git" )){
      const xError = new Error( "read-only Git metadata" );
      xError.code = "EPERM";
      throw xError;
    }
    return fAccess( sPath, ...vaArg );
  });
  try{
    expect( fsPathCache( sReadOnlyRoot )).toBe(
      path.join( sReadOnlyRoot, "tmp", "concord", "cache" )
    );
  } finally{ fSpy.mockRestore(); }
});

// @proves s-7wq05d
// @proves s-t8c4vn
/* {#ut-j5zioj} */ test( "recomputes malformed or incompatible cache entries", () => {
  fWriteTree();
  let cParse = 0;
  const aFile = faCacheInput( "specs/a.md", "alpha" );
  const fxParse = ( aInput ) => ( cParse++, aInput.sText );
  new ParseCache( sDirFixture, "malformed-header" )
    .fxParse( "spec", aFile, fxParse );
  const asEntry = fs.readdirSync( sPathCacheDir, { recursive: true })
    .filter(( sEntry ) => sEntry.endsWith( ".bin" ));
  expect( asEntry ).toHaveLength( 1 );
  const sPathEntry = path.join( sPathCacheDir, asEntry[ 0 ] );
  [ "headerless cache data", "bad:header\npayload" ].forEach(( sBad ) => {
    fs.writeFileSync( sPathEntry, sBad );
    expect( new ParseCache( sDirFixture, "malformed-header" )
      .fxParse( "spec", aFile, fxParse )).toBe( "alpha" );
  });
  const fWriteTamperedEntry = ( fHeader, fValue ) => {
    const aCurrent = fs.readFileSync( sPathEntry );
    const nCurrentHeader = aCurrent.indexOf( 10 );
    const asCurrentHeader = aCurrent.toString(
      "utf8", 0, nCurrentHeader
    ).split( ":" );
    let aValue = v8.deserialize( aCurrent.subarray( nCurrentHeader + 1 ));
    if( fValue !== undefined ){ aValue = fValue( aValue );}
    const yValue = v8.serialize( aValue );
    if( fHeader !== undefined ){ fHeader( asCurrentHeader );}
    asCurrentHeader[ 3 ] = crypto.createHash( "sha256" )
      .update( yValue ).digest( "hex" );
    fs.writeFileSync( sPathEntry, Buffer.concat([
      Buffer.from( asCurrentHeader.join( ":" ) + "\n" ), yValue
    ]));
  };
  const aaTampered = [
    [ "header version", ( asHeader ) => { asHeader[ 0 ] = "4"; } ],
    [ "header fingerprint", ( asHeader ) => { asHeader[ 1 ] = "other"; } ],
    [ "header kind", ( asHeader ) => { asHeader[ 2 ] = "test"; } ],
    [ "serialized version", undefined, ( aValue ) => ({
      ...aValue, nVersion: 4
    }) ],
    [ "serialized fingerprint", undefined, ( aValue ) => ({
      ...aValue, sFingerprint: "other"
    }) ],
    [ "serialized kind", undefined, ( aValue ) => ({
      ...aValue, sKind: "test"
    }) ],
    [ "serialized key", undefined, ( aValue ) => ({
      ...aValue, sKey: "specs/not-a.md"
    }) ]
  ];
  aaTampered.forEach(( [ sName, fHeader, fValue ], n ) => {
    fWriteTamperedEntry( fHeader, fValue );
    expect( new ParseCache( sDirFixture, "malformed-header" )
      .fxParse( "spec", aFile, fxParse )).toBe( "alpha" );
    expect( cParse ).toBe( n + 4 );
  });
  expect( cParse ).toBe( aaTampered.length + 3 );
});

// @proves s-etnggy
// @proves s-gb47zx
/* {#ut-flztd1} */ test( "invalidates independently when input size or mtime changes", () => {
  fWriteTree();
  let cParse = 0;
  const aFile = faCacheInput( "specs/a.md", "alpha", 1 );
  const fxParse = ( aInput ) => ( cParse++, aInput.sText );
  new ParseCache( sDirFixture, "metadata-fields" )
    .fxParse( "spec", aFile, fxParse );
  new ParseCache( sDirFixture, "metadata-fields" )
    .fxParse( "spec", aFile, fxParse );
  expect( cParse ).toBe( 1 );

  expect( new ParseCache( sDirFixture, "metadata-fields" ).fxParse(
    "spec", { ...aFile, sText: "alphas", nSize: "6" }, fxParse
  )).toBe( "alphas" );
  expect( cParse ).toBe( 2 );

  expect( new ParseCache( sDirFixture, "metadata-fields" )
    .fxParse( "spec", aFile, fxParse )).toBe( "alpha" );
  expect( cParse ).toBe( 3 );

  expect( new ParseCache( sDirFixture, "metadata-fields" ).fxParse(
    "spec", { ...aFile, sMtimeNs: "2" }, fxParse
  )).toBe( "alpha" );
  expect( cParse ).toBe( 4 );
});

// @proves s-nl7dsj
/* {#ut-m3rd2x} */ test( "clear removes an abandoned cache path after .git changes type", () => {
  fWriteTree();
  fs.writeFileSync( path.join( sDirFixture, ".git" ), "gitdir: elsewhere\n" );
  fs.mkdirSync( sPathCacheDir, { recursive: true });
  fs.writeFileSync( path.join( sPathCacheDir, "entry" ), "cache" );
  fs.rmSync( path.join( sDirFixture, ".git" ));
  fs.mkdirSync( path.join( sDirFixture, ".git" ));
  const sPathGitCache = path.join( sDirFixture, ".git", "concord", "cache" );
  fs.mkdirSync( sPathGitCache, { recursive: true });
  fs.writeFileSync( path.join( sPathGitCache, "entry" ), "cache" );

  fClearCache( sDirFixture );

  expect( fs.existsSync( sPathGitCache )).toBe( false );
  expect( fs.existsSync( sPathCacheDir )).toBe( false );
});

// @proves s-yr6v2k
/* {#ut-q8m2v6} */ test( "parser-cache invalidation preserves incremental coverage records", () => {
  fWriteTree();
  const sPathParser = path.join( sDirFixture, "tmp", "concord", "cache",
    "entry.bin" );
  const sPathCompleted = path.join( sDirFixture, "tmp", "spec-coverage",
    "incremental", "completed.json" );
  fs.mkdirSync( path.dirname( sPathParser ), { recursive: true });
  fs.mkdirSync( path.dirname( sPathCompleted ), { recursive: true });
  fs.writeFileSync( sPathParser, "stale parser data" );
  fs.writeFileSync( sPathCompleted, "completed test data" );

  fClearParseCache( sDirFixture );

  expect( fs.existsSync( sPathParser )).toBe( false );
  expect( fs.readFileSync( sPathCompleted, "utf8" )).toBe(
    "completed test data"
  );
});

// @proves s-akhzjv
// @proves s-bnd020
/* {#ut-353fio} */ test( "invalidates only the rewritten file parse entries", () => {
  fWriteTree();
  const aCache = new ParseCache( sDirFixture, "remap-invalidation" );
  const fsPathEntry = ( sKind, sKey ) => path.join(
    aCache.sPath,
    aCache.sFingerprint,
    crypto.createHash( "sha256" )
      .update( sKind + "\0" + sKey )
      .digest( "hex" ) + ".bin"
  );
  const vsPathEntry = [
    fsPathEntry( "spec", "src/a.js" ),
    fsPathEntry( "test", "src/a.js" ),
    fsPathEntry( "code", "src/a.js" ),
    fsPathEntry( "code", "src/a.js.concord" ),
    fsPathEntry( "code", "src/stable.js" )
  ];
  const fSeedEntries = () => vsPathEntry.forEach(( sPath ) => {
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sPath, "cache entry" );
  });
  fSeedEntries();
  fInvalidateCachedFiles( sDirFixture, [ "src/a.js.concord" ] );
  expect( vsPathEntry.map(( sPath ) => fs.existsSync( sPath )))
    .toEqual([ false, false, false, false, true ]);
  fSeedEntries();
  fInvalidateCachedFiles( sDirFixture, [ "src/a.js" ] );
  expect( vsPathEntry.map(( sPath ) => fs.existsSync( sPath )))
    .toEqual([ false, false, false, false, true ]);
});

// @proves s-bnd024
// @proves s-bnd020
/* {#ut-b4k7nx} */ test( "skips the inactive read-only Git cache and invalidates the temporary cache", () => {
  fWriteTree();
  fs.mkdirSync( path.join( sDirFixture, ".git" ), { recursive: true });
  const fsEntry = ( sRoot ) => path.join( sRoot, "fingerprint",
    crypto.createHash( "sha256" ).update( "code\0src/a.js" ).digest( "hex" )
      + ".bin" );
  const sGitCache = path.join( sDirFixture, ".git/concord/cache" );
  const sGitRoot = path.join( sDirFixture, ".git" );
  const sTmpCache = path.join( sDirFixture, "tmp/concord/cache" );
  const sGitEntry = fsEntry( sGitCache );
  const sTmpEntry = fsEntry( sTmpCache );
  [ sGitEntry, sTmpEntry ].forEach(( sPath ) => {
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sPath, "cache entry" );
  });
  const fAccess = fs.accessSync;
  const fSpy = jest.spyOn( fs, "accessSync" ).mockImplementation(( sPath, ...vaArg ) => {
    if( sPath === sGitCache || sPath === sGitRoot ){
      const xError = new Error( "read-only Git cache" );
      xError.code = "EPERM";
      throw xError;
    }
    return fAccess( sPath, ...vaArg );
  });
  try{
    const aCache = new ParseCache( sDirFixture, "read-only-fallback" );
    fInvalidateCachedFiles( sDirFixture, [ "src/a.js" ] );
    expect( fs.existsSync( sGitEntry )).toBe( true );
    expect( fs.existsSync( sTmpEntry )).toBe( false );
    expect( aCache.sPath ).toBe( sTmpCache );
  } finally{ fSpy.mockRestore(); }
});

// @proves s-9mxl0a
/* {#ut-p3k7qw} */ test( "ParseCache invalidates a file entry and its sidecar pair", () => {
  fWriteTree();
  const aCache = new ParseCache( sDirFixture, "direct-file-invalidation" );
  let cParse = 0;
  const fxParse = ( aInput ) => { cParse++; return aInput.sText; };
  const aInput = ( sPath ) => faCacheInput( sPath, "same", 1 );
  expect( aCache.fxParse( "code", aInput( "src/a.js" ), fxParse )).toBe( "same" );
  expect( aCache.fxParse( "code", aInput( "src/a.js.concord" ), fxParse )).toBe( "same" );
  aCache.fInvalidateFile( "src/a.js" );
  cParse = 0;
  aCache.fxParse( "code", aInput( "src/a.js" ), fxParse );
  aCache.fxParse( "code", aInput( "src/a.js.concord" ), fxParse );
  expect( cParse ).toBe( 2 );
});
