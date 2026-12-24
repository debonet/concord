"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );

const fsProject = ( sLabel ) => fs.mkdtempSync( path.join(
  sDirRepo, "tmp", "concord-init-main-" + sLabel + "-"
));

const faInit = ( sRoot, aDeps = {}, vsArg = [] ) => {
  let sOut = "";
  let sErr = "";
  const cExit = fzMain(
    vsArg,
    sRoot,
    ( s ) => { sOut += s; },
    ( s ) => { sErr += s; },
    { sPackageRoot: sDirRepo, listFiles: () => [], ...aDeps }
  );
  return { cExit, sOut, sErr };
};

const fbDirectoryForTest = ( sPath ) => {
  try{
    return fs.statSync( sPath ).isDirectory();
  } catch( xError ){
    return false;
  }
};

// @spec modules/agent-skill/specs/agent-skill.md
// @spec modules/agent-skill/specs/agent-skill.md
// @proves s-ualukl
// @proves s-c5mcfp
// @proves s-ael0sz
// @proves s-esozkg
// @proves s-veo7z2
// @proves s-qfk1yl
// @proves s-jkgs4z
// @proves s-9bq50s
// @proves s-z95m3j
/* {#it-tqhmsh} */ test( "init creates baseline files, installs the hook, and does not install a skill", () => {
  const sRoot = fsProject( "success" );
  try{
    fs.writeFileSync( path.join( sRoot, "package.json" ), JSON.stringify({
      name: "fixture", scripts: { test: "node test.js" }
    }) + "\n" );
    let vaSpawn = [];
    const aResult = faInit( sRoot, {
      spawnSync: ( ...vaArg ) => {
        vaSpawn = vaArg;
        return { status: 0, stdout: "hook installed\n", stderr: "" };
      }
    });
    expect( aResult.cExit ).toBe( 0 );
    expect( aResult.sErr ).toBe( "" );
    expect( aResult.sOut ).toContain( "created concord.json" );
    expect( aResult.sOut ).toContain( "hook installed" );
    expect( vaSpawn[ 1 ]).toEqual([
      path.join( sDirRepo, "bin", "concord" ), "concord-hook", "install"
    ]);
    expect( fs.existsSync( path.join( sRoot, "concord.json" ))).toBe( true );
    const aConfig = JSON.parse(fs.readFileSync(
      path.join( sRoot, "concord.json" ), "utf8"
    ));
    expect( aConfig ).toMatchObject({
      name: "fixture",
      suites: [{ name: "root", directories: [ "test" ] }],
      test_directories: [ "test" ],
      intent_directories: [ "intent" ],
      guidance_directories: [ "guidance" ],
      languages: [ "javascript" ],
      read_directories: [ "." ],
      ignored_directories: [
        ".git", "node_modules", "tmp", "dist", "coverage"
      ],
      record_file: "test/interactive-passes.jsonl"
    });
    expect( fs.existsSync( path.join( sRoot, "intent" ))).toBe( true );
    expect( fs.statSync( path.join( sRoot, "guidance" )).isDirectory()).toBe( true );
    expect( fs.existsSync( path.join( sRoot, "AGENTS.md" ))).toBe( true );
    expect( fs.existsSync(
      path.join( sRoot, ".agents", "skills", "concord", "SKILL.md" )
    )).toBe( false );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-oezcv3
// @proves s-d4se09
/* {#it-w6xef7} */ test( "init rejects arguments and a missing project root without writing setup files", () => {
  const sRoot = fsProject( "invalid" );
  try{
    const aArgs = faInit( sRoot, {}, [ "--help" ]);
    expect( aArgs.cExit ).toBe( 2 );
    expect( aArgs.sErr ).toBe( "usage: concord init\n" );
    expect( fs.existsSync( path.join( sRoot, "concord.json" ))).toBe( false );
    const sMissing = path.join( sRoot, "missing" );
    const aMissing = faInit( sMissing );
    expect( aMissing.cExit ).toBe( 2 );
    expect( aMissing.sErr ).toContain( "not a project directory" );
    expect( fs.existsSync( sMissing )).toBe( false );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-ualukl
// @proves s-rb92h1
/* {#it-p1519m} */ test( "init reports hook-install failure after retaining the setup files", () => {
  const sRoot = fsProject( "hook-failure" );
  try{
    fs.writeFileSync( path.join( sRoot, "package.json" ), "{}\n" );
    const aResult = faInit( sRoot, {
      spawnSync: ( sCommand, vsArgs ) => vsArgs[ 1 ] === "remap"
        ? { status: 0, stdout: "", stderr: "" }
        : { status: 1, stdout: "gate refuses\n", stderr: "" }
    });
    expect( aResult.cExit ).toBe( 1 );
    expect( aResult.sOut ).toContain( "setup files are ready" );
    expect( aResult.sOut ).toContain( "gate refuses" );
    expect( aResult.sOut ).toContain( "rerun `concord init`" );
    expect( fs.existsSync( path.join( sRoot, "concord.json" ))).toBe( true );
    expect( fs.existsSync( path.join( sRoot, "AGENTS.md" ))).toBe( true );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-ualukl
// @proves s-qfk1yl
// @proves s-jkgs4z
// @proves s-d0kwzd
// @proves s-fb2be8
/* {#it-xw59bo} */ test( "init preserves existing project settings and build commands", () => {
  const sRoot = fsProject( "preserve" );
  try{
    const aConfig = {
      name: "existing project",
      custom_setting: "keep this",
      intent_directories: [ "intent" ],
      guidance_directories: [ "guidance" ]
    };
    const aPackage = { name: "existing project", scripts: {
      test: "node custom-test.js",
      validate: "concord validate",
      "spec-coverage": "concord spec-coverage"
    }};
    fs.writeFileSync( path.join( sRoot, "concord.json" ),
      JSON.stringify( aConfig, null, 2 ) + "\n" );
    fs.writeFileSync( path.join( sRoot, "package.json" ),
      JSON.stringify( aPackage, null, 2 ) + "\n" );
    fs.mkdirSync( path.join( sRoot, "intent", "concord-defaults" ), {
      recursive: true
    });
    fs.copyFileSync(
      path.join( sDirRepo, "intent", "concord-defaults", "modularity.md" ),
      path.join( sRoot, "intent", "concord-defaults", "modularity.md" )
    );
    const sExistingMotive = fs.readFileSync(
      path.join( sRoot, "intent", "concord-defaults", "modularity.md" ), "utf8"
    );

    const aResult = faInit( sRoot, {
      spawnSync: () => ({ status: 0, stdout: "hook installed\n", stderr: "" })
    });
    expect( aResult.cExit ).toBe( 0 );
    expect( JSON.parse( fs.readFileSync(
      path.join( sRoot, "concord.json" ), "utf8"
    ))).toMatchObject( aConfig );
    expect( JSON.parse( fs.readFileSync(
      path.join( sRoot, "package.json" ), "utf8"
    )).scripts ).toMatchObject( aPackage.scripts );
    expect( fs.readFileSync(
      path.join( sRoot, "intent", "concord-defaults", "modularity.md" ), "utf8"
    )).toBe( sExistingMotive );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
