"use strict";

const fs = require( "fs" );
const crypto = require( "crypto" );
const path = require( "path" );
const v8 = require( "v8" );
const { spawn } = require( "child_process" );
const { ParseCache, fClearCache } = require( "../modules/module-df1928771e9f36ba/project-index/scripts/parse-cache.js" );
const { fWriteConcord, fsWithoutConcordTiming } = require(
  "./concord-fixture.js"
);

const sDirRepo = path.join( __dirname, ".." );
const sPathConcord = path.join( sDirRepo, "bin", "concord" );
const sDirFixture = path.join(
  sDirRepo, "tmp", "concord-cache-" + process.pid
);
const sPathCacheDir = path.join( sDirFixture, "tmp", "concord", "cache" );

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
    [ sPathConcord ].concat( vsArg),
    {
      cwd: sDirFixture,
      encoding: "utf8",
      maxBuffer: 64 * 1024 * 1024
    }
  );
  return {
    cExit: aRun.status, sOut: aRun.stdout,
    sErr: fsWithoutConcordTiming( aRun.stderr )
  };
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
  return {
    cExit: aRun.status, sOut: aRun.stdout,
    sErr: fsWithoutConcordTiming( aRun.stderr )
  };
};

const faCacheInput = ( sPath, sText, nMtimeMs = 1 ) => ({
  sPath,
  sText,
  nSize: String( Buffer.byteLength( sText )),
  sMtimeNs: String( nMtimeMs )
});

const fRunConcurrent = ( vsArg ) => new Promise(( fResolve, fReject ) => {
  const aChild = spawn( process.execPath,
    [ sPathConcord, ...vsArg ], {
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
  aChild.on( "close", ( cExit ) => fResolve({
    cExit, sOut, sErr: fsWithoutConcordTiming( sErr )
  }));
});

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

describe( "concord's persistent parse cache", () => {
  // @proves s-7tvl91
  /* {#it-0ggavu} */ test( "sidecar metadata reaches the parser and invalidates its cached parse", () => {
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

  // @proves s-etnggy
  /* {#it-2sgt3m} */ test( "reuses a parse only for the same path, contents and parser "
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

  /* {#it-rcx2d8} */ test( "reuses a statement hash across cache instances", () => {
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

  // @proves s-gb47zx
  /* {#it-txteao} */ test( "an edit to one input does not reparse unchanged files", () => {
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

  // @proves s-akhzjv
  // @proves s-itrb42
  /* {#it-704wsv} */ test( "clean forces a fresh read after a fast-check cache hit", () => {
    fWriteTree({
      "specs/a.md": "# A\n\n## API\n\n* {#s-cch006} First text.\n"
    });
    const sPathSpec = path.join( sDirFixture, "specs", "a.md" );
    const aFixedTime = new Date( "2026-01-01T00:00:00.000Z" );
    fs.utimesSync( sPathSpec, aFixedTime, aFixedTime );
    const sOutputBefore = faRun([ "query", "--hash", "s-cch006" ]).sOut;
    fs.writeFileSync( sPathSpec,
      "# A\n\n## API\n\n* {#s-cch006} Other text.\n"
    );
    fs.utimesSync( sPathSpec, aFixedTime, aFixedTime );
    expect( faRun([ "query", "--hash", "s-cch006" ]).sOut )
      .toBe( sOutputBefore );
    expect( faRunConcord([ "clean" ]).cExit ).toBe( 0 );
    expect( faRun([ "query", "--hash", "s-cch006" ]).sOut )
      .not.toBe( sOutputBefore );
  });

  // @spec specs/artifact-model.md
  // @proves s-9mxl0a
  // @proves s-7wq05d
  /* {#it-kk3sdl} */ test( "warm and corrupt-cache runs match a fresh report", () => {
    fWriteTree({
      "specs/a.md": "# A\n\n## API\n\n* {#s-cch001} A rule.\n"
    });
    const aCold = faRun([ "diagnostics" ]);
    const aWarm = faRun([ "diagnostics" ]);
    expect( fs.existsSync( sPathCacheDir )).toBe( true );
    expect( aWarm ).toEqual( aCold );
    const asCacheEntry = fs.readdirSync( sPathCacheDir, { recursive: true })
      .map(( sEntry ) => path.join( sPathCacheDir, sEntry ))
      .filter(( sEntry ) => sEntry.endsWith( ".bin" ));
    expect( asCacheEntry ).toHaveLength( 2 );
    const sPathSpecEntry = asCacheEntry.find(( sPathEntry ) => {
      const aEntry = fs.readFileSync( sPathEntry );
      const nHeader = aEntry.indexOf( 10 );
      return aEntry.toString( "utf8", 0, nHeader ).split( ":" )[ 2 ]
        === "spec";
    });
    expect( sPathSpecEntry ).toBeDefined();
    const aEntry = fs.readFileSync( sPathSpecEntry );
    const nHeader = aEntry.indexOf( 10 );
    const asHeader = aEntry.toString( "utf8", 0, nHeader ).split( ":" );
    asHeader[ 3 ] = "invalid-digest";
    fs.writeFileSync( sPathSpecEntry, Buffer.concat([
      Buffer.from( asHeader.join( ":" ) + "\n" ),
      aEntry.subarray( nHeader + 1 )
    ]));
    expect( faRun([ "diagnostics" ])).toEqual( aCold );

    fs.writeFileSync( sPathSpecEntry, "corrupt entry without a header" );
    expect( faRun([ "diagnostics" ])).toEqual( aCold );

    const aRepairedEntry = fs.readFileSync( sPathSpecEntry );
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
    fs.writeFileSync( sPathSpecEntry, Buffer.concat([
      Buffer.from( asRepairedHeader.join( ":" ) + "\n" ), yWrongKey
    ]));
    expect( faRun([ "diagnostics" ])).toEqual( aCold );

    fs.rmSync( sPathCacheDir, { recursive: true, force: true });
    fs.writeFileSync( sPathCacheDir, "blocks cache writes" );
    const aWriteFailure = faRun([ "diagnostics" ]);
    expect( aWriteFailure ).toEqual( aCold );
    expect( faRun([ "diagnostics" ])).toEqual( aCold );
  });

  // @proves s-7wq05d
  // @proves s-opw47h
  /* {#it-lsg9rz} */ test( "failed atomic cache writes remove their temporary file", () => {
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

  // @proves s-0vnzcm
  // @proves s-abnt7s
  // @proves s-zhg7ac
  // @proves s-fc4ubx
  /* {#it-85yeev} */ test( "file-set and inclusion edits use current statements and hashes", () => {
    fWriteTree({
      "specs/a.md": [
        "# A", "", "## API", "",
        "* {#s-cch002} Parent includes {s-cch003}.", ""
      ].join( "\n" ),
      "specs/b.md": [
        "# B", "", "## API", "", "* {#s-cch003} First text.", ""
      ].join( "\n" )
    });
    const sHashBefore = faRun([ "query", "--hash", "s-cch002" ]).sOut;
    const sPathB = path.join( sDirFixture, "specs", "b.md" );
    const aStatBefore = fs.statSync( sPathB );
    fs.writeFileSync( sPathB,
      "# B\n\n## API\n\n* {#s-cch003} Other text.\n"
    );
    fs.utimesSync( sPathB, aStatBefore.atime, aStatBefore.mtime );
    const sHashAfter = faRun([ "query", "--hash", "s-cch002" ]).sOut;
    expect( sHashAfter ).not.toBe( sHashBefore );
    fs.renameSync(
      sPathB,
      path.join( sDirFixture, "specs", "c.md" )
    );
    expect( faRun([ "query", "--hash", "s-cch003" ]).cExit ).toBe( 0 );
    const sRenamedSource = faRun([ "query", "--sid", "s-cch003" ]).sOut;
    expect( sRenamedSource ).toContain( "specs/c.md" );
    expect( sRenamedSource ).not.toContain( "specs/b.md" );
    fs.writeFileSync(
      path.join( sDirFixture, "specs", "d.md" ),
      "# D\n\n## API\n\n* {#s-cch005} New file.\n"
    );
    expect( faRun([ "query", "--hash", "s-cch005" ]).cExit ).toBe( 0 );
    fs.rmSync( path.join( sDirFixture, "specs", "c.md" ));
    expect( faRun([ "query", "--hash", "s-cch003" ]).cExit ).toBe( 1 );
  });

  // @proves s-opw47h
  /* {#it-750n55} */ test( "concurrent reports are complete and equivalent", async () => {
    fWriteTree({
      "specs/a.md": "# A\n\n## API\n\n* {#s-cch004} A rule.\n"
    });
    const aaRun = await Promise.all([
      fRunConcurrent([ "diagnostics" ]), fRunConcurrent([ "diagnostics" ])
    ]);
    const aBefore = faRun([ "diagnostics" ]);
    aaRun.forEach(( aRun ) => expect( aRun ).toEqual( aBefore ));
  });

  // @proves s-69o630
  // @proves s-xo02s8
  /* {#it-8aym7g} */ test( "clears only the current cache before reading settings", () => {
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
    const sPathOther = path.join( sDirFixture, "tmp", "concord", "other" );
    fs.mkdirSync( sPathOther, { recursive: true });
    fs.writeFileSync( path.join( sPathOther, "keep" ), "other data" );
    const aRun = faRunConcord([ "clean" ]);
    expect( aRun ).toEqual({
      cExit: 0,
      sOut: "concord clean: cache cleared\n",
      sErr: ""
    });
    expect( fs.existsSync( sPathCacheDir )).toBe( false );
    expect( fs.readFileSync( path.join( sPathOther, "keep" ), "utf8" ))
      .toBe( "other data" );
  });

  // @proves s-69o630
  // @proves s-xo02s8
  // @proves s-itrb42
  // @proves s-nl7dsj
  /* {#it-ce4f0q} */ test( "clean clears an empty cache", () => {
    fWriteTree({});
    expect( faRunConcord([ "clean" ])).toEqual({
      cExit: 0,
      sOut: "concord clean: cache cleared\n",
      sErr: ""
    });
  });

  // @proves s-7wb5lg
  /* {#it-a8etr7} */ test( "reports cache filesystem errors", () => {
    fWriteTree({});
    const { fzMain: fzClean } = require( "../modules/module-df1928771e9f36ba/scripts/clean.js" );
    let sOut = "";
    let sErr = "";
    const cExit = fzClean(
      [], sDirFixture,
      ( sText ) => { sOut += sText; },
      ( sText ) => { sErr += sText; }, {
        fClearCache: () => {
          const xError = new Error( "fixture removal failure" );
          xError.code = "EACCES";
          throw xError;
        }
      }
    );
    expect({ cExit, sOut, sErr }).toEqual({
      cExit: 1,
      sOut: "",
      sErr: "concord clean: unable to clear cache: fixture removal failure\n"
    });
  });

  // @proves s-t7f2gm
  /* {#it-d5nvcm} */ test( "rejects extra arguments without clearing the cache", () => {
    fWriteTree({});
    fs.mkdirSync( sPathCacheDir, { recursive: true });
    fs.writeFileSync( path.join( sPathCacheDir, "keep" ), "cache data" );
    const aRun = faRunConcord([ "clean", "--hashes" ]);
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sOut ).toBe( "" );
    expect( aRun.sErr ).toContain( "usage: concord clean" );
    expect( fs.readFileSync( path.join( sPathCacheDir, "keep" ), "utf8" ))
      .toBe( "cache data" );
  });

});
