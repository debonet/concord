"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( __dirname, "../../.." );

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
/* {#ut-sc9ct6} */ test( "init applies a build plan and refuses it before writing on conflict", () => {
  const sSuccessRoot = fsProject( "unit-apply" );
  try{
    const sPackage = JSON.stringify({
      name: "fixture",
      scripts: { test: "node test.js" }
    }) + "\n";
    const sPackageNext = JSON.stringify({
      name: "fixture",
      scripts: {
        test: "node test.js",
        validate: "concord validate",
        "spec-coverage": "concord spec-coverage"
      }
    }, null, 2 ) + "\n";
    fs.writeFileSync( path.join( sSuccessRoot, "AGENTS.md" ), "# Project\n" );
    fs.writeFileSync( path.join( sSuccessRoot, "package.json" ), sPackage );

    let cBuildCalls = 0;
    const aSuccess = faInit( sSuccessRoot, {
      bSkipHookInstall: true,
      buildUpdate: ( sRoot, sPackageText, aPackage ) => {
        cBuildCalls++;
        expect( sRoot ).toBe( sSuccessRoot );
        expect( sPackageText ).toBe( sPackage );
        expect( aPackage.scripts.test ).toBe( "node test.js" );
        return {
          vaWrite: [[ "package.json", sPackageNext ]],
          vsChange: [ "added npm scripts validate and spec-coverage" ],
          vsProblem: []
        };
      }
    });

    expect( cBuildCalls ).toBe( 1 );
    expect( aSuccess.cExit ).toBe( 0 );
    expect( aSuccess.sErr ).toBe( "" );
    expect( fs.readFileSync( path.join( sSuccessRoot, "package.json" ), "utf8" ))
      .toBe( sPackageNext );
  } finally{
    fs.rmSync( sSuccessRoot, { recursive: true, force: true });
  }

  const sConflictRoot = fsProject( "unit-conflict" );
  try{
    const sPackage = JSON.stringify({
      scripts: { validate: "custom validate" }
    }) + "\n";
    fs.writeFileSync( path.join( sConflictRoot, "AGENTS.md" ), "# Project\n" );
    fs.writeFileSync( path.join( sConflictRoot, "package.json" ), sPackage );

    const aConflict = faInit( sConflictRoot, {
      bSkipHookInstall: true,
      buildUpdate: () => ({
        vaWrite: [[ "package.json", "must not be written\n" ]],
        vsChange: [],
        vsProblem: [
          "package.json scripts.validate already exists and does not call concord validate"
        ]
      })
    });

    expect( aConflict.cExit ).toBe( 1 );
    expect( aConflict.sErr ).toContain(
      "concord init: package.json scripts.validate already exists "
        + "and does not call concord validate"
    );
    expect( fs.readFileSync( path.join( sConflictRoot, "package.json" ), "utf8" ))
      .toBe( sPackage );
  } finally{
    fs.rmSync( sConflictRoot, { recursive: true, force: true });
  }
});
