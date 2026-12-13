"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fzMain: fzCompat } = require( "../scripts/spec-map.js" );
const { sPathConcord, faCanonicalMapArgs, fWriteConcord } = require(
  "./concord-fixture.js"
);

const sDirRepo = path.join( __dirname, ".." );

const fProject = ( sSuffix, sText ) => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "spec-map-main-cache-unit-" + sSuffix )
  );
  fWriteConcord( sDirRoot );
  fs.mkdirSync( path.join( sDirRoot, "specs" ), { recursive: true });
  fs.mkdirSync( path.join( sDirRoot, "test" ), { recursive: true });
  fs.writeFileSync( path.join( sDirRoot, "specs", "cache.md" ), sText );
  fs.writeFileSync(
    path.join( sDirRoot, "test", "unchanged.test.js" ),
    "test( \"fixture\", () => {} );\n"
  );
  return sDirRoot;
};

const faRun = ( sDirRoot, vsArg ) => {
  const aRun = spawnSync( process.execPath, [
    sPathConcord, ...faCanonicalMapArgs( vsArg )
  ], { cwd: sDirRoot, encoding: "utf8" });
  return { cExit: aRun.status, sOut: aRun.stdout, sErr: aRun.stderr };
};

// @spec specs/spec-map.md
// @proves s-akhzjv
/* {#it-qrif9a} */ test( "a cached query matches a fresh query without changing project files", () => {
  const sText = "# Cache\n\n## Rule\n\n* {#s-stabl1} A stable rule.\n";
  const sDirCached = fProject( "cached-", sText );
  const sDirFresh = fProject( "fresh-", sText );
  try{
    const sPathSpec = path.join( sDirCached, "specs", "cache.md" );
    const sPathTest = path.join( sDirCached, "test", "unchanged.test.js" );
    const sPathConfig = path.join( sDirCached, "concord.json" );
    const aBefore = [ sPathSpec, sPathTest, sPathConfig ].map(( sPath ) => (
      fs.readFileSync( sPath, "utf8" )
    ));
    const aWarm = faRun( sDirCached, [ "--hash", "s-stabl1" ]);
    expect( aWarm.cExit ).toBe( 0 );
    const aCached = faRun( sDirCached, [ "--hash", "s-stabl1" ]);
    const aFresh = faRun( sDirFresh, [ "--hash", "s-stabl1" ]);

    expect( aCached ).toEqual( aFresh );
    expect( aCached.sOut ).toMatch( /^[a-f0-9]{7}\n$/ );
    expect( [ sPathSpec, sPathTest, sPathConfig ].map(( sPath ) => (
      fs.readFileSync( sPath, "utf8" )
    ))).toEqual( aBefore );
  }
  finally{
    fs.rmSync( sDirCached, { recursive: true, force: true });
    fs.rmSync( sDirFresh, { recursive: true, force: true });
  }
});

// @proves s-hohzkb
/* {#it-7eoxwo} */ test( "the main dispatcher keeps the legacy --assign compatibility form", () => {
  const sDirRoot = fProject(
    "assign-compatibility-",
    "# Cache\n\n## Rule\n\n* {#s-stabl1} A stable rule.\n"
  );
  const sPathTest = path.join( sDirRoot, "test", "unchanged.test.js" );
  try{
    fs.writeFileSync( sPathTest,
      '/* {#t-abc123 kind=unit} */ test( "fixture", () => {} );\n'
    );

    const aAssign = faRun( sDirRoot, [ "--assign" ]);

    expect( aAssign.cExit ).toBe( 0 );
    expect( fs.readFileSync( sPathTest, "utf8" ))
      .toContain( "{#ut-abc123}" );
    expect( fs.readFileSync( sPathTest, "utf8" ))
      .not.toContain( "kind=unit" );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});

// @proves s-jrmhcf
/* {#it-i3cxgs} */ test( "uses the supplied project root and resolves the cache module from Concord", () => {
  const sDirRoot = fProject(
    "project-root-",
    "# Local\n\n## Rule\n\n* {#s-local1} Project-local rule.\n"
  );
  try{
    const aRun = faRun( sDirRoot, [ "--hash", "s-local1" ]);
    expect( aRun.cExit ).toBe( 0 );
    expect( aRun.sOut ).toMatch( /^[a-f0-9]{7}\n$/ );

    let sOut = "";
    let sErr = "";
    expect( fzCompat([ "--clear-cache" ], sDirRoot,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
    )).toBe( 0 );
    expect( sOut ).toBe( "concord clean: cache cleared\n" );
    expect( sErr ).toMatch( /spec-map is deprecated/ );
    expect( fs.existsSync( path.join( sDirRoot, "tmp", "spec-map", "cache" )))
      .toBe( false );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
