"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain: fzQuery } = require( "../scripts/query.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );

const fProject = ( sSuffix, sText ) => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-cached-invocation-unit-" + sSuffix )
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

const faRun = ( sDirRoot, vsArg = [ "--hash", "s-stabl1" ] ) => {
  let sOut = "";
  let sErr = "";
  const cExit = fzQuery(
    vsArg, sDirRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
  );
  return { cExit, sOut, sErr };
};

// @proves s-akhzjv
// @proves s-0vnzcm
// @proves s-abnt7s
/* {#it-vj9a7v} */ test( "cached command output and project files match a fresh invocation", () => {
  const sText = "# Cache\n\n## Rule\n\n* {#s-stabl1} A stable rule.\n";
  const sDirCached = fProject( "cached-", sText );
  const sDirFresh = fProject( "fresh-", sText );
  try{
    const vsPath = [
      path.join( sDirCached, "specs", "cache.md" ),
      path.join( sDirCached, "test", "unchanged.test.js" ),
      path.join( sDirCached, "concord.json" )
    ];
    const aBefore = vsPath.map(( sPath ) => fs.readFileSync( sPath, "utf8" ));

    faRun( sDirCached );
    const aCached = faRun( sDirCached );
    const aFresh = faRun( sDirFresh );

    expect( aCached ).toEqual( aFresh );
    expect( aCached.sOut ).toMatch( /^[a-f0-9]{7}\n$/ );
    expect( vsPath.map(( sPath ) => fs.readFileSync( sPath, "utf8" )))
      .toEqual( aBefore );

    const sPathAdded = path.join( sDirCached, "specs", "added.md" );
    fs.writeFileSync(
      sPathAdded, "# Added\n\n## Rule\n\n* {#s-added1} A new file.\n"
    );
    const aAdded = faRun( sDirCached, [ "--sid", "s-added1" ]);
    expect( aAdded.cExit ).toBe( 0 );
    expect( aAdded.sOut ).toContain( "specs/added.md" );

    const sPathMoved = path.join( sDirCached, "specs", "moved.md" );
    fs.renameSync( vsPath[ 0 ], sPathMoved );
    const aMoved = faRun( sDirCached, [ "--sid", "s-stabl1" ]);
    expect( aMoved.cExit ).toBe( 0 );
    expect( aMoved.sOut ).toContain( "specs/moved.md" );
    expect( aMoved.sOut ).not.toContain( "specs/cache.md" );

    fs.rmSync( sPathMoved );
    const aRemoved = faRun( sDirCached, [ "--sid", "s-stabl1" ]);
    expect( aRemoved.cExit ).toBe( 1 );
    expect( aRemoved.sOut ).not.toContain( "specs/moved.md" );
  }
  finally{
    fs.rmSync( sDirCached, { recursive: true, force: true });
    fs.rmSync( sDirFresh, { recursive: true, force: true });
  }
});
