"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { sPathConcord, fWriteConcord } = require(
  "../../../test/concord-fixture.js"
);

const sDirRepo = path.join( __dirname, "../../.." );

const fProject = ( sSuffix, sText ) => {
  const sDirRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-main-cache-unit-" + sSuffix )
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
  const aRun = require( "child_process" ).spawnSync( process.execPath, [
    sPathConcord, ...vsArg
  ], { cwd: sDirRoot, encoding: "utf8" });
  return { cExit: aRun.status, sOut: aRun.stdout, sErr: aRun.stderr };
};

// @spec specs/artifact-model.md
// @proves s-akhzjv
/* {#ut-5egi4a} */ test( "validation after remap reads the IDs remap just wrote", () => {
  const sDirRoot = fProject(
    "remap-handoff-",
    "# Cache\n\n## Rule\n\n* {#s-?fresh} A remapped rule.\n"
  );
  try{
    fs.writeFileSync(
      path.join( sDirRoot, "test", "unchanged.test.js" ),
      '/* {#ut-abc123} */ test( "fixture", () => {} );\n'
    );
    const aWarm = faRun( sDirRoot, [ "validate" ]);
    expect( aWarm.cExit ).toBe( 1 );

    const aRemap = faRun( sDirRoot, [ "remap" ]);
    expect( aRemap.cExit ).toBe( 0 );
    const sRemapped = fs.readFileSync(
      path.join( sDirRoot, "specs", "cache.md" ), "utf8"
    );
    const vsId = sRemapped.match( /\{#(s-[a-z0-9]{6})\}/ );
    expect( vsId ).not.toBeNull();

    const aValidated = faRun( sDirRoot, [ "validate" ]);
    expect( aValidated.cExit ).toBe( 1 );
    expect( aValidated.sOut ).toContain( "implicit whole-project module" );
    expect( aValidated.sOut ).toContain( "project declares no runtime coverage" );
    expect( aValidated.sOut ).not.toContain( "s-?fresh" );
  }
  finally{
    fs.rmSync( sDirRoot, { recursive: true, force: true });
  }
});
