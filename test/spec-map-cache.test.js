"use strict";

const fs = require( "fs" );
const crypto = require( "crypto" );
const path = require( "path" );
const v8 = require( "v8" );
const { spawn } = require( "child_process" );
const { ParseCache, fClearCache } = require( "../scripts/spec-map-cache.js" );
const { fzMain } = require( "../scripts/spec-map.js" );
const { sPathSpecMap, fWriteConcord } = require(
  "./concord-fixture.js"
);

const sDirRepo = path.join( __dirname, ".." );
const sPathConcord = path.join( sDirRepo, "bin", "concord" );
const sDirFixture = path.join(
  sDirRepo, "tmp", "spec-map-cache-" + process.pid
);
const sPathCacheDir = path.join( sDirFixture, "tmp", "spec-map", "cache" );

const fWriteTree = ( asBodyForPath ) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
  Object.entries( asBodyForPath ).forEach(([ sPath, sText ]) => {
    const sPathFile = path.join( sDirFixture, sPath );
    fs.mkdirSync( path.dirname( sPathFile ), { recursive: true });
    fs.writeFileSync( sPathFile, sText );
  });
};

const faRun = ( vsArg ) => {
  const aRun = require( "child_process" ).spawnSync(
    process.execPath,
    [ sPathSpecMap ].concat( vsArg ),
    {
      cwd: sDirFixture,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024
    }
  );
  return { cExit: aRun.status, sOut: aRun.stdout, sErr: aRun.stderr };
};

const faRunConcord = ( vsArg ) => {
  const aRun = require( "child_process" ).spawnSync(
    process.execPath, [ sPathConcord, ...vsArg ],
    {
      cwd: sDirFixture,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024
    }
  );
  return { cExit: aRun.status, sOut: aRun.stdout, sErr: aRun.stderr };
};

const faCacheInput = ( sPath, sText, nMtimeMs = 1 ) => ({
  sPath,
  sText,
  nSize: String( Buffer.byteLength( sText )),
  sMtimeNs: String( nMtimeMs )
});

const fRunConcurrent = ( vsArg ) => new Promise(( fResolve, fReject ) => {
  const aChild = spawn( process.execPath, [ sPathSpecMap, ...vsArg ], {
    cwd: sDirFixture,
    stdio: [ "ignore", "pipe", "pipe" ]
  });
  let sOut = "";
  let sErr = "";
  aChild.stdout.setEncoding( "utf8" ).on( "data", ( sChunk ) => {
    sOut += sChunk;
  });
  aChild.stderr.setEncoding( "utf8" ).on( "data", ( sChunk ) => {
    sErr += sChunk;
  });
  aChild.on( "error", fReject );
  aChild.on( "close", ( cExit ) => fResolve({ cExit, sOut, sErr }));
});

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

describe( "spec-map's persistent parse cache", () => {
  // @proves s-y9wiwd@22a1a09
  /* {#t-89p0t6} */ test( "stores the cache inside a directory-based Git metadata folder", () => {
    fWriteTree({});
    fs.mkdirSync( path.join( sDirFixture, ".git" ), { recursive: true });
    const aCache = new ParseCache( sDirFixture, "git-cache" );
    aCache.fxParse(
      "spec", faCacheInput( "specs/a.md", "alpha" ), ( aInput ) => aInput
    );
    expect( fs.existsSync( path.join(
      sDirFixture, ".git", "spec-map", "cache"
    ))).toBe( true );
    expect( fs.existsSync( path.join(
      sDirFixture, "tmp", "spec-map", "cache"
    ))).toBe( false );
  });

  // @proves s-y9wiwd@22a1a09
  /* {#t-c0wefa} */ test( "uses the temporary cache path when .git is a file", () => {
    fWriteTree({});
    fs.writeFileSync( path.join( sDirFixture, ".git" ), "gitdir: ../.git/worktrees/x\n" );
    new ParseCache( sDirFixture, "git-file-cache" ).fxParse(
      "spec", faCacheInput( "specs/a.md", "alpha" ), ( aInput ) => aInput
    );
    expect( fs.existsSync( path.join(
      sDirFixture, "tmp", "spec-map", "cache"
    ))).toBe( true );
  });

  // @proves s-7wq05d@8da6561
  /* {#t-j5zioj} */ test( "recomputes malformed or incompatible cache entries", () => {
    fWriteTree({});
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

  // @proves s-w83alg@dde527f
  // @proves s-pcodyd@5016f26
  /* {#t-u8nlkz} */ test( "checksum mode reuses unchanged content and reparses same-size edits", () => {
    fWriteTree({});
    let cParse = 0;
    const aFile = faCacheInput( "specs/a.md", "alpha" );
    const fxParse = ( aInput ) => ( cParse++, aInput.sText );
    new ParseCache( sDirFixture, "checksum" ).fxParse(
      "spec", aFile, fxParse
    );
    const aCacheCheck = new ParseCache( sDirFixture, "checksum" );
    aCacheCheck.bCheckContent = true;
    expect( aCacheCheck.fxParse( "spec", aFile, fxParse )).toBe( "alpha" );
    expect( cParse ).toBe( 1 );
    expect( aCacheCheck.fxParse( "spec", {
      ...aFile, sText: "bravo"
    }, fxParse )).toBe( "bravo" );
    expect( cParse ).toBe( 2 );
  });

  // @proves s-7tvl91@3d42caf
  /* {#t-0ggavu} */ test( "sidecar metadata reaches the parser and invalidates its cached parse", () => {
    fWriteTree({});
    let cParse = 0;
    const aSidecar = {
      ...faCacheInput( "test/side.test.js", "test( 'works', () => {} );\n" ),
      bSide: true,
      sPathSidecar: "test/side.test.js.concord",
      sTextSidecar: "{#t-abc123}\n",
      sTextTarget: "test( 'works', () => {} );\n",
      vaOverlayDirective: [{ sText: "{#t-abc123}", nVirtualLine: 1 }],
      vnLineMap: [ null, 1 ]
    };
    const fxParse = ( aInput ) => ( cParse++, JSON.stringify({
      bSide: aInput.bSide,
      sPathSidecar: aInput.sPathSidecar,
      sTextSidecar: aInput.sTextSidecar,
      sTextTarget: aInput.sTextTarget,
      vaOverlayDirective: aInput.vaOverlayDirective,
      vnLineMap: aInput.vnLineMap
    }));
    const aCacheCold = new ParseCache( sDirFixture, "sidecar-parser" );
    const sColdValue = aCacheCold.fxParse( "test", aSidecar, fxParse );
    expect( JSON.parse( sColdValue )).toMatchObject({
      bSide: true, sTextSidecar: aSidecar.sTextSidecar,
      sPathSidecar: aSidecar.sPathSidecar,
      sTextTarget: aSidecar.sTextTarget,
      vnLineMap: aSidecar.vnLineMap
    });
    const aCacheWarm = new ParseCache( sDirFixture, "sidecar-parser" );
    expect( aCacheWarm.fxParse( "test", aSidecar, fxParse )).toBe( sColdValue );
    expect( cParse ).toBe( 1 );

    const aaSidecarChanges = [
      { sPathSidecar: "test/renamed.test.js.concord" },
      { sTextTarget: "test( 'changed', () => {} );\n" },
      { vnLineMap: [ null, 2 ] },
      { vaOverlayDirective: [{ sText: "{#t-abc123}", nVirtualLine: 2 }] }
    ];
    aaSidecarChanges.forEach(( aChange, n ) => {
      const aChangedSidecar = { ...aSidecar, ...aChange };
      const sChangedValue = new ParseCache(
        sDirFixture, "sidecar-parser"
      ).fxParse( "test", aChangedSidecar, fxParse );
      expect( JSON.parse( sChangedValue )).toMatchObject( aChange );
      expect( sChangedValue ).not.toBe( sColdValue );
      expect( cParse ).toBe( n + 2 );
    });
    const aChangedSidecarText = {
      ...aSidecar,
      sTextSidecar: "{#t-def456}\\n",
      vaOverlayDirective: [{ sText: "{#t-def456}", nVirtualLine: 1 }]
    };
    const sChangedValue = new ParseCache(
      sDirFixture, "sidecar-parser"
    ).fxParse( "test", aChangedSidecarText, fxParse );
    expect( JSON.parse( sChangedValue ).sTextSidecar )
      .toBe( aChangedSidecarText.sTextSidecar );
    expect( cParse ).toBe( aaSidecarChanges.length + 2 );
  });

  // @proves s-gw6o7i@4c98f1e
  // @proves s-etnggy@3444b25
  /* {#t-2sgt3m} */ test( "reuses a parse only for the same path, contents and parser "
    + "fingerprint", () => {
    let cParse = 0;
    const aFile = faCacheInput( "specs/a.md", "alpha" );
    const fxParse = ( aInput ) => (
      cParse++, { sPath: aInput.sPath, sText: aInput.sText }
    );
    const aCacheCold = new ParseCache( sDirFixture, "parser-a" );
    aCacheCold.fxParse( "spec", aFile, fxParse );
    aCacheCold.fSave();
    const aCacheWarm = new ParseCache( sDirFixture, "parser-a" );
    aCacheWarm.fxParse( "spec", aFile, fxParse );
    expect( cParse ).toBe( 1 );
    const aCacheChanged = new ParseCache( sDirFixture, "parser-b" );
    aCacheChanged.fxParse( "spec", aFile, fxParse );
    expect( cParse ).toBe( 2 );
    aCacheChanged.fxParse(
      "spec", faCacheInput( "specs/a.md", "bravo", 2 ), fxParse
    );
    expect( cParse ).toBe( 3 );
  });

  // @proves s-etnggy@3444b25
  // @proves s-gb47zx@a41b9a3
  /* {#t-flztd1} */ test( "invalidates independently when input size or mtime changes", () => {
    fWriteTree({});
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

  // @proves s-gw6o7i@4c98f1e
  /* {#t-rcx2d8} */ test( "reuses a statement hash across cache instances", () => {
    let cHash = 0;
    const fsHash = ( sText ) => ( cHash++, "hash:" + sText );
    const aCold = new ParseCache( sDirFixture, "hash-parser" );
    expect( aCold.fsHash( "statement", fsHash )).toBe( "hash:statement" );
    const aWarm = new ParseCache( sDirFixture, "hash-parser" );
    expect( aWarm.fsHash( "statement", fsHash )).toBe( "hash:statement" );
    expect( cHash ).toBe( 1 );
    expect( aWarm.fsHash( "changed", fsHash )).toBe( "hash:changed" );
    expect( cHash ).toBe( 2 );
  });

  // @proves s-gb47zx@a41b9a3
  /* {#t-txteao} */ test( "an edit to one input does not reparse unchanged files", () => {
    const aaFile = [ "a", "b", "c" ].map(( sName ) => (
      faCacheInput( `specs/${sName}.md`, `text ${sName}` )
    ));
    let cParse = 0;
    const fxParse = ( aFile ) => (
      cParse++, { sPath: aFile.sPath, sText: aFile.sText }
    );
    const aCacheCold = new ParseCache( sDirFixture, "parser-one-file" );
    aaFile.forEach(( aFile ) => (
      aCacheCold.fxParse( "spec", aFile, fxParse )
    ));
    aCacheCold.fSave();
    const aCacheChanged = new ParseCache( sDirFixture, "parser-one-file" );
    aaFile.map(( aFile, n ) => n === 1
      ? faCacheInput( aFile.sPath, "edited b", 2 )
      : aFile
    ).forEach(( aFile ) => (
      aCacheChanged.fxParse( "spec", aFile, fxParse )
    ));
    expect( cParse ).toBe( 4 );
  });

  // @proves s-w83alg@dde527f
  // @proves s-pcodyd@5016f26
  /* {#t-704wsv} */ test( "the default trusts size and modification time while the checksum "
    + "option detects same-size edits that preserve modification time", () => {
    fWriteTree({
      "specs/a.md": "# A\n\n## API\n\n* {#s-cch006} First text.\n"
    });
    const sPathSpec = path.join( sDirFixture, "specs", "a.md" );
    const aBefore = fs.statSync( sPathSpec );
    const sHashBefore = faRun([ "--hash", "s-cch006" ]).sOut;
    fs.writeFileSync( sPathSpec,
      "# A\n\n## API\n\n* {#s-cch006} Other text.\n"
    );
    fs.utimesSync( sPathSpec, aBefore.atime, aBefore.mtime );
    expect( faRun([ "--hash", "s-cch006" ]).sOut ).toBe( sHashBefore );
    expect( faRun([
      "--cache-checksum", "--hash", "s-cch006"
    ]).sOut ).not.toBe( sHashBefore );
  });

  // @proves s-akhzjv@81fd58b
  // @proves s-7wq05d@8da6561
  /* {#t-kk3sdl} */ test( "warm and corrupt-cache runs match a fresh report", () => {
    fWriteTree({
      "specs/a.md": "# A\n\n## API\n\n* {#s-cch001} A rule.\n"
    });
    const aCold = faRun([]);
    const aWarm = faRun([]);
    expect( fs.existsSync( sPathCacheDir )).toBe( true );
    expect( aWarm ).toEqual( aCold );
    const asCacheEntry = fs.readdirSync( sPathCacheDir, { recursive: true })
      .map(( sEntry ) => path.join( sPathCacheDir, sEntry ))
      .filter(( sEntry ) => sEntry.endsWith( ".bin" ));
    expect( asCacheEntry ).toHaveLength( 1 );
    const aEntry = fs.readFileSync( asCacheEntry[ 0 ] );
    const nHeader = aEntry.indexOf( 10 );
    const asHeader = aEntry.toString( "utf8", 0, nHeader ).split( ":" );
    asHeader[ 3 ] = "invalid-digest";
    fs.writeFileSync( asCacheEntry[ 0 ], Buffer.concat([
      Buffer.from( asHeader.join( ":" ) + "\n" ),
      aEntry.subarray( nHeader + 1 )
    ]));
    expect( faRun([])).toEqual( aCold );

    fs.writeFileSync( asCacheEntry[ 0 ], "corrupt entry without a header" );
    expect( faRun([])).toEqual( aCold );

    const aRepairedEntry = fs.readFileSync( asCacheEntry[ 0 ] );
    const nRepairedHeader = aRepairedEntry.indexOf( 10 );
    const asRepairedHeader = aRepairedEntry.toString(
      "utf8", 0, nRepairedHeader
    ).split( ":" );
    const yWrongKey = v8.serialize({
      nVersion: Number( asRepairedHeader[ 0 ] ),
      sFingerprint: asRepairedHeader[ 1 ],
      sKind: asRepairedHeader[ 2 ],
      sKey: "specs/not-a.md",
      nSize: 0,
      sMtimeNs: "0",
      sSidecarContextDigest: "",
      sContentDigest: "",
      xValue: null
    });
    asRepairedHeader[ 3 ] = crypto.createHash( "sha256" )
      .update( yWrongKey ).digest( "hex" );
    fs.writeFileSync( asCacheEntry[ 0 ], Buffer.concat([
      Buffer.from( asRepairedHeader.join( ":" ) + "\n" ), yWrongKey
    ]));
    expect( faRun([])).toEqual( aCold );

    fs.rmSync( sPathCacheDir, { recursive: true, force: true });
    fs.writeFileSync( sPathCacheDir, "blocks cache writes" );
    const aWriteFailure = faRun([]);
    expect( aWriteFailure ).toEqual( aCold );
    expect( faRun([])).toEqual( aCold );
  });

  // @proves s-7wq05d@8da6561
  // @proves s-opw47h@9740a63
  /* {#t-lsg9rz} */ test( "failed atomic cache writes remove their temporary file", () => {
    fWriteTree({});
    const aCache = new ParseCache( sDirFixture, "rename-failure" );
    const fsRename = jest.spyOn( fs, "renameSync" ).mockImplementation(() => {
      throw new Error( "fixture rename failure" );
    });
    try{
      aCache.fxParse( "spec", faCacheInput( "specs/a.md", "alpha" ), ( aInput ) => (
        { sPath: aInput.sPath, sText: aInput.sText }
      ));
    }
    finally{
      fsRename.mockRestore();
    }
    const asEntries = fs.readdirSync( sPathCacheDir, { recursive: true })
      .map(( sEntry ) => path.join( sPathCacheDir, sEntry ));
    expect( asEntries.filter(( sEntry ) => sEntry.endsWith( ".tmp" ))).toEqual([]);
    expect( asEntries.filter(( sEntry ) => sEntry.endsWith( ".bin" ))).toEqual([]);
  });

  // @proves s-n7r3dl@2e6c5ca
  // @proves s-zhg7ac@f7ba2b1
  /* {#t-85yeev} */ test( "file-set and inclusion edits use current statements and hashes", () => {
    fWriteTree({
      "specs/a.md": [
        "# A", "", "## API", "",
        "* {#s-cch002} Parent includes {s-cch003}.", ""
      ].join( "\n" ),
      "specs/b.md": [
        "# B", "", "## API", "", "* {#s-cch003} First text.", ""
      ].join( "\n" )
    });
    const sHashBefore = faRun([ "--hash", "s-cch002" ]).sOut;
    const sPathB = path.join( sDirFixture, "specs", "b.md" );
    const aStatBefore = fs.statSync( sPathB );
    fs.writeFileSync( sPathB,
      "# B\n\n## API\n\n* {#s-cch003} Other text.\n"
    );
    fs.utimesSync( sPathB, aStatBefore.atime, aStatBefore.mtime );
    const sHashAfter = faRun([
      "--cache-checksum", "--hash", "s-cch002"
    ]).sOut;
    expect( sHashAfter ).not.toBe( sHashBefore );
    fs.renameSync(
      sPathB,
      path.join( sDirFixture, "specs", "c.md" )
    );
    expect( faRun([ "--hash", "s-cch003" ]).cExit ).toBe( 0 );
    fs.writeFileSync(
      path.join( sDirFixture, "specs", "d.md" ),
      "# D\n\n## API\n\n* {#s-cch005} New file.\n"
    );
    expect( faRun([ "--hash", "s-cch005" ]).cExit ).toBe( 0 );
    fs.rmSync( path.join( sDirFixture, "specs", "c.md" ));
    expect( faRun([ "--hash", "s-cch003" ]).cExit ).toBe( 1 );
  });

  // @proves s-opw47h@9740a63
  /* {#t-750n55} */ test( "concurrent reports are complete and equivalent", async () => {
    fWriteTree({
      "specs/a.md": "# A\n\n## API\n\n* {#s-cch004} A rule.\n"
    });
    const aaRun = await Promise.all([
      fRunConcurrent([]), fRunConcurrent([])
    ]);
    const aBefore = faRun([]);
    aaRun.forEach(( aRun ) => expect( aRun ).toEqual( aBefore ));
  });

  // @proves s-4kencv@792e5b5
  // @proves s-69o630@1bf1c96
  // @proves s-tot8yl@4ad75b1
  /* {#t-8aym7g} */ test( "clears only the current cache before reading settings", () => {
    fWriteTree({});
    fs.writeFileSync(
      path.join( sDirFixture, "concord.json" ), "{ malformed"
    );
    fs.mkdirSync( path.join( sPathCacheDir, "old-fingerprint" ), {
      recursive: true
    });
    fs.writeFileSync(
      path.join( sPathCacheDir, "old-fingerprint", "entry.bin" ), "cache"
    );
    const sPathOther = path.join( sDirFixture, "tmp", "spec-map", "other" );
    fs.mkdirSync( sPathOther, { recursive: true });
    fs.writeFileSync( path.join( sPathOther, "keep" ), "other data" );
    const aRun = faRun([ "--clear-cache" ]);
    expect( aRun ).toEqual({
      cExit: 0,
      sOut: "spec-map: cache cleared\n",
      sErr: ""
    });
    expect( fs.existsSync( sPathCacheDir )).toBe( false );
    expect( fs.readFileSync( path.join( sPathOther, "keep" ), "utf8" ))
      .toBe( "other data" );
  });

  // @proves s-4kencv@792e5b5
  /* {#t-m3rd2x} */ test( "clear removes an abandoned cache path after .git changes type", () => {
    fWriteTree({});
    fs.writeFileSync( path.join( sDirFixture, ".git" ), "gitdir: elsewhere\n" );
    fs.mkdirSync( sPathCacheDir, { recursive: true });
    fs.writeFileSync( path.join( sPathCacheDir, "entry" ), "cache" );
    fs.rmSync( path.join( sDirFixture, ".git" ));
    fs.mkdirSync( path.join( sDirFixture, ".git" ));
    const sPathGitCache = path.join( sDirFixture, ".git", "spec-map", "cache" );
    fs.mkdirSync( sPathGitCache, { recursive: true });
    fs.writeFileSync( path.join( sPathGitCache, "entry" ), "cache" );

    fClearCache( sDirFixture );

    expect( fs.existsSync( sPathGitCache )).toBe( false );
    expect( fs.existsSync( sPathCacheDir )).toBe( false );
  });

  // @proves s-69o630@1bf1c96
  // @proves s-tot8yl@4ad75b1
  // @proves s-ws11ii@a5eec16
  // @proves s-nl7dsj@587681f
  // @proves s-34nedm@2605ed2
  /* {#t-ce4f0q} */ test( "clean clears an empty cache when invoked without arguments", () => {
    fWriteTree({});
    expect( faRunConcord([ "clean" ])).toEqual({
      cExit: 0,
      sOut: "spec-map: cache cleared\n",
      sErr: ""
    });
  });

  // @proves s-8ydtei@83a4ba4
  /* {#t-a8etr7} */ test( "reports cache filesystem errors", () => {
    fWriteTree({});
    const fsRm = jest.spyOn( fs, "rmSync" ).mockImplementation(() => {
      const xError = new Error( "fixture removal failure" );
      xError.code = "EACCES";
      throw xError;
    });
    let sOut = "";
    let sErr = "";
    const cExit = fzMain(
      [ "--clear-cache" ], sDirFixture,
      ( sText ) => { sOut += sText; },
      ( sText ) => { sErr += sText; }
    );
    fsRm.mockRestore();
    expect({ cExit, sOut, sErr }).toEqual({
      cExit: 1,
      sOut: "",
      sErr: "spec-map: unable to clear cache: fixture removal failure\n"
    });
  });

  // @proves s-h8i6xs@8462414
  /* {#t-d5nvcm} */ test( "rejects extra arguments without clearing the cache", () => {
    fWriteTree({});
    fs.mkdirSync( sPathCacheDir, { recursive: true });
    fs.writeFileSync( path.join( sPathCacheDir, "keep" ), "cache data" );
    const aRun = faRun([ "--clear-cache", "--hashes" ]);
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sOut ).toBe( "" );
    expect( aRun.sErr ).toContain( "usage: concord spec-map" );
    expect( fs.readFileSync( path.join( sPathCacheDir, "keep" ), "utf8" ))
      .toBe( "cache data" );
  });

});
