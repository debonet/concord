"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );

const fsProject = ( sLabel ) => fs.mkdtempSync( path.join(
  sDirRepo, "tmp", "concord-init-build-routing-" + sLabel + "-"
));

const faInit = ( sRoot, aOverrides = {} ) => {
  let sOut = "";
  let sErr = "";
  const cExit = fzMain(
    [], sRoot,
    ( s ) => { sOut += s; },
    ( s ) => { sErr += s; },
    {
      sPackageRoot: sDirRepo,
      listFiles: () => [],
      spawnSync: () => ({ status: 0, stdout: "hook installed\n", stderr: "" }),
      ...aOverrides
    }
  );
  return { cExit, sOut, sErr };
};

// @proves s-s3xpz5
/* {#it-nv8cyt} */ test( "init applies and reports the build-update plan", () => {
  const sRoot = fsProject( "unit-plan" );
  try{
    const sPackageText = JSON.stringify({
      name: "fixture",
      scripts: { test: "node test.js" }
    }) + "\n";
    fs.writeFileSync( path.join( sRoot, "AGENTS.md" ), "# Project\n" );
    fs.writeFileSync( path.join( sRoot, "package.json" ), sPackageText );
    const sPackageNext = JSON.stringify({
      name: "fixture",
      scripts: {
        test: "node test.js",
        validate: "concord validate",
        "spec-coverage": "concord spec-coverage"
      }
    }, null, 2 ) + "\n";
    let cBuildCalls = 0;
    const aResult = faInit( sRoot, {
      bSkipHookInstall: true,
      buildUpdate: ( sRootArg, sPackageArg, aPackageArg ) => {
        cBuildCalls++;
        expect( sRootArg ).toBe( sRoot );
        expect( sPackageArg ).toBe( sPackageText );
        expect( aPackageArg.scripts.test ).toBe( "node test.js" );
        return {
          vaWrite: [[ "package.json", sPackageNext ]],
          vsChange: [ "prepared build commands" ],
          vsProblem: []
        };
      }
    });

    expect( cBuildCalls ).toBe( 1 );
    expect( aResult.cExit ).toBe( 0 );
    expect( aResult.sErr ).toBe( "" );
    expect( aResult.sOut ).toContain( "prepared build commands" );
    expect( fs.readFileSync( path.join( sRoot, "package.json" ), "utf8" ))
      .toBe( sPackageNext );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @spec modules/agent-skill/specs/agent-skill.md
// @proves s-s3xpz5
/* {#it-cib51b} */ test( "init forwards build changes and refuses conflicting build commands", () => {
  const sSuccessRoot = fsProject( "success" );
  try{
    fs.writeFileSync( path.join( sSuccessRoot, "AGENTS.md" ), "# Project\n" );
    fs.writeFileSync( path.join( sSuccessRoot, "package.json" ), JSON.stringify({
      name: "fixture",
      scripts: { test: "node test.js" }
    }) + "\n" );

    const aSuccess = faInit( sSuccessRoot );
    expect( aSuccess.cExit ).toBe( 0 );
    expect( aSuccess.sErr ).toBe( "" );
    expect( aSuccess.sOut ).toContain( "added npm script validate" );
    expect( aSuccess.sOut ).toContain( "added npm script spec-coverage" );
    expect( JSON.parse( fs.readFileSync(
      path.join( sSuccessRoot, "package.json" ), "utf8"
    )).scripts ).toEqual({
      test: "node test.js",
      validate: "concord validate",
      "spec-coverage": "concord spec-coverage"
    });
  } finally{
    fs.rmSync( sSuccessRoot, { recursive: true, force: true });
  }

  const sConflictRoot = fsProject( "conflict" );
  try{
    fs.writeFileSync( path.join( sConflictRoot, "AGENTS.md" ), "# Project\n" );
    const sPackage = JSON.stringify({
      name: "fixture",
      scripts: { validate: "custom validate" }
    }) + "\n";
    fs.writeFileSync( path.join( sConflictRoot, "package.json" ), sPackage );

    const aConflict = faInit( sConflictRoot );
    expect( aConflict.cExit ).toBe( 1 );
    expect( aConflict.sErr ).toContain(
      "concord init: package.json scripts.validate already exists "
        + "and does not call concord validate"
    );
    expect( fs.readFileSync(
      path.join( sConflictRoot, "package.json" ), "utf8"
    )).toBe( sPackage );
    expect( fs.existsSync( path.join( sConflictRoot, "concord.json" ))).toBe( false );
  } finally{
    fs.rmSync( sConflictRoot, { recursive: true, force: true });
  }
});
