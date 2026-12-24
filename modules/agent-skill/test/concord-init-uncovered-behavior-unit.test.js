"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const fsProject = ( sLabel ) => fs.mkdtempSync( path.join(
  sDirRepo, "tmp", "concord-init-uncovered-" + sLabel + "-"
));

const faInit = ( sRoot, aDeps = {} ) => {
  let sOut = "";
  let sErr = "";
  const cExit = fzMain(
    [], sRoot,
    ( s ) => { sOut += s; },
    ( s ) => { sErr += s; },
    { sPackageRoot: sDirRepo, listFiles: () => [], ...aDeps }
  );
  return { cExit, sOut, sErr };
};

// @spec modules/agent-skill/specs/agent-skill.md
// @proves s-j1atba
// @proves s-1c92e8
// @proves s-78a219
// @proves s-1a27ed
// @proves s-00de8c
// @proves s-ab7cb4
/* {#ut-czmknp} */ test( "a packaged default conflict refuses before config writes or hook install", () => {
  const sPackageRoot = fsProject( "package" );
  const sDefault = path.join(
    sPackageRoot, "guidance", "concord-defaults", "modularity.md"
  );
  fs.mkdirSync( path.dirname( sDefault ), { recursive: true });
  fs.writeFileSync( path.join( sPackageRoot, "AGENTS.md" ), "# Concord\n" );
  fs.writeFileSync( sDefault, "# Packaged default\n" );

  const vaProject = [ "absent-config", "existing-config" ].map(( sCase ) => {
    const sRoot = fsProject( sCase );
    const sTarget = path.join(
      sRoot, "guidance", "concord-defaults", "modularity.md"
    );
    fs.mkdirSync( path.dirname( sTarget ), { recursive: true });
    const sExistingMotive = "# Project-owned motive\n";
    fs.writeFileSync( sTarget, sExistingMotive );
    fs.writeFileSync( path.join( sRoot, "package.json" ), "{}\n" );
    const sConfig = JSON.stringify({
      name: "existing-project", intent_directories: [ "intent" ]
    }, null, 2 ) + "\n";
    if( sCase === "existing-config" ){
      fs.writeFileSync( path.join( sRoot, "concord.json" ), sConfig );
    }
    let cSpawn = 0;
    const aRun = faInit( sRoot, {
      sPackageRoot,
      spawnSync: () => { cSpawn += 1; return { status: 0 }; }
    });
    return { sRoot, sTarget, sExistingMotive, sConfig, cSpawn, aRun, sCase };
  });

  try{
    vaProject.forEach(({ sRoot, sTarget, sExistingMotive, sConfig, cSpawn, aRun, sCase }) => {
      assert.strictEqual( aRun.cExit, 1 );
      assert.match( aRun.sErr, /conflicts with a packaged default guidance file/ );
      assert.strictEqual( cSpawn, 0, "hook installation must not be invoked" );
      assert.strictEqual( fs.readFileSync( sTarget, "utf8" ), sExistingMotive );
      const sConfigPath = path.join( sRoot, "concord.json" );
      if( sCase === "absent-config" ){
        assert.strictEqual( fs.existsSync( sConfigPath ), false );
      } else {
        assert.strictEqual( fs.readFileSync( sConfigPath, "utf8" ), sConfig );
      }
    });
  } finally{
    vaProject.forEach(({ sRoot }) => fs.rmSync( sRoot, { recursive: true, force: true }));
    fs.rmSync( sPackageRoot, { recursive: true, force: true });
  }
});

// @spec modules/agent-skill/specs/agent-skill.md
// @proves s-agm5l1
/* {#ut-byx88w} */ test( "a hook-install failure is returned as an incomplete init", () => {
  const sRoot = fsProject( "hook-failure" );
  try{
    fs.writeFileSync( path.join( sRoot, "package.json" ), "{}\n" );
    const aRun = faInit( sRoot, {
      spawnSync: ( sCommand, vsArgs ) => vsArgs[ 1 ] === "remap"
        ? { status: 0, stdout: "", stderr: "" }
        : { status: 1, stdout: "gate refuses\n", stderr: "" }
    });

    assert.strictEqual( aRun.cExit, 1 );
    assert.match( aRun.sOut, /setup files are ready/ );
    assert.match( aRun.sOut, /gate refuses/ );
    assert.match( aRun.sOut, /setup is incomplete/ );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @spec modules/agent-skill/specs/agent-skill.md
// @proves s-gss39b
// @proves s-uimvpd
/* {#ut-195ij6} */ test( "init reports its changes and declares Bash coverage", () => {
  const sRoot = fsProject( "bash-coverage" );
  try{
    fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    fs.writeFileSync( path.join( sRoot, "package.json" ), JSON.stringify({
      name: "bash-init-fixture",
      scripts: { test: "bash test/run_tests.sh" }
    }) + "\n" );
    fs.writeFileSync( path.join( sRoot, "src", "main.sh" ), "#!/bin/sh\necho ready\n",
      { mode: 0o755 });
    fs.writeFileSync( path.join( sRoot, "test", "run_tests.sh" ), "#!/bin/sh\ntrue\n",
      { mode: 0o755 });

    const aRun = faInit( sRoot, {
      listFiles: () => [
        "package.json", "src/main.sh", "test/run_tests.sh"
      ],
      spawnSync: () => ({ status: 0, stdout: "hook installed\n", stderr: "" })
    });

    assert.strictEqual( aRun.cExit, 0, aRun.sErr );
    [
      "created concord.json",
      "created intent/",
      "created guidance/",
      "installed default guidance: guidance/concord-defaults/modularity.md",
      "added Bash coverage declaration to concord.json",
      "added npm script validate",
      "added npm script spec-coverage",
      "created AGENTS.md adoption line"
    ].forEach(( sChange ) => assert.ok( aRun.sOut.includes( sChange ), sChange ));

    const aConfig = JSON.parse(
      fs.readFileSync( path.join( sRoot, "concord.json" ), "utf8" )
    );
    assert.deepStrictEqual( aConfig.coverage, {
      runs: [{ name: "bash-1", directory: "test", runner: "bash" }],
      commands_before: [],
      source_directories: [ "src" ],
      review_file: "spec-coverage-review.md"
    });
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
