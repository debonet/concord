// @spec specs/concord-process.md
"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const {
  fzMain, faDefaultGuidanceUpdate, faBashCoverageForProject
} = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const sDefaultFile = "guidance/concord-defaults/modularity.md";
const fFixture = () => fs.mkdtempSync(
  path.join( sDirRepo, "tmp", "concord-init-defaults-" )
);

// @proves s-770aa4
// @proves s-f82694
// @proves s-41fe18
// @proves s-78d0d7
// @proves s-79c54d
// @proves s-2dc54f
// @proves s-f81o2l
// @proves s-53bba1
/* {#ut-1grj0u} */ test( "installs packaged default guidance verbatim and indexes both directories", () => {
  const sRoot = fFixture();
  const aConfig = {
    intent_directories: [ "project-intent" ],
    guidance_directories: [ "project-guidance" ]
  };
  try{
    const aUpdate = faDefaultGuidanceUpdate(
      sRoot, sDirRepo, aConfig, fs.existsSync, fs.readFileSync
    );
    const sPackaged = fs.readFileSync(
      path.join( sDirRepo, sDefaultFile ), "utf8"
    );
    assert.deepStrictEqual( aUpdate.vaWrite, [[ sDefaultFile, sPackaged ]]);
    assert.deepStrictEqual( aConfig.intent_directories, [ "project-intent", "intent" ]);
    assert.deepStrictEqual( aConfig.guidance_directories, [ "project-guidance", "guidance" ]);
    assert.strictEqual( fs.statSync( path.join( sRoot, "intent" )).isDirectory(), true );
    assert.strictEqual( fs.statSync( path.join( sRoot, "guidance" )).isDirectory(), true );
    assert.strictEqual( aUpdate.bConfigWrite, true );
    assert.strictEqual( aUpdate.vsProblem.length, 0 );
    [
      "{#g-60n1xp <arch for=architect,fixer via=prompt} The objective should not be to maximize",
      "{#g-80j2vt <arch for=architect,fixer via=prompt} A module should be the largest unit",
      "{#g-a0b3ny <arch for=architect,fixer via=prompt} The right size for a module"
    ].forEach(( sGuidance ) => assert.ok( sPackaged.includes( sGuidance )));
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-78d0d7
/* {#ut-ip4w1j} */ test( "leaves an identical packaged default unchanged on repeated updates", () => {
  const sRoot = fFixture();
  const sTarget = path.join( sRoot, sDefaultFile );
  const sPackaged = fs.readFileSync( path.join( sDirRepo, sDefaultFile ), "utf8" );
  fs.mkdirSync( path.dirname( sTarget ), { recursive: true });
  fs.writeFileSync( sTarget, sPackaged );
  const aConfig = { intent_directories: [ "intent" ], guidance_directories: [ "guidance" ] };
  try{
    const aUpdate = faDefaultGuidanceUpdate(
      sRoot, sDirRepo, aConfig, fs.existsSync, fs.readFileSync
    );
    assert.deepStrictEqual( aUpdate.vaWrite, [] );
    assert.deepStrictEqual( aUpdate.vsChange, [] );
    assert.deepStrictEqual( aUpdate.vsProblem, [] );
    assert.strictEqual( aUpdate.bConfigWrite, false );
    assert.strictEqual( fs.readFileSync( sTarget, "utf8" ), sPackaged );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-1c92e8
/* {#ut-rn9trm} */ test( "reports conflicting default guidance without proposing an overwrite", () => {
  const sRoot = fFixture();
  const sTarget = path.join( sRoot, sDefaultFile );
  const sExisting = "project-owned guidance\n";
  fs.mkdirSync( path.dirname( sTarget ), { recursive: true });
  fs.writeFileSync( sTarget, sExisting );
  try{
    const aUpdate = faDefaultGuidanceUpdate(
      sRoot, sDirRepo, { intent_directories: [], guidance_directories: [] },
      fs.existsSync, fs.readFileSync
    );
    assert.deepStrictEqual( aUpdate.vaWrite, [] );
    assert.deepStrictEqual( aUpdate.vsProblem, [
      sDefaultFile + " conflicts with a packaged default guidance file"
    ]);
    assert.strictEqual( fs.readFileSync( sTarget, "utf8" ), sExisting );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-fb2be8
/* {#ut-62e636} */ test( "leaves existing project motives untouched and non-conflicting", () => {
  const sRoot = fFixture();
  const sMotivePath = path.join( sRoot, "intent", "concord-defaults", "modularity.md" );
  const sMotive = "project-owned historical motive\n";
  fs.mkdirSync( path.dirname( sMotivePath ), { recursive: true });
  fs.writeFileSync( sMotivePath, sMotive );
  try{
    const aUpdate = faDefaultGuidanceUpdate(
      sRoot, sDirRepo, { intent_directories: [], guidance_directories: [] },
      fs.existsSync, fs.readFileSync
    );
    assert.strictEqual( aUpdate.vsProblem.length, 0 );
    assert.strictEqual( fs.readFileSync( sMotivePath, "utf8" ), sMotive );
    assert.ok( aUpdate.vaWrite.some(([ sPath ]) => sPath === sDefaultFile ));
    assert.deepStrictEqual( aUpdate.vsChange, [
      "added intent/ to intent_directories",
      "added guidance/ to guidance_directories",
      "installed default guidance: " + sDefaultFile
    ]);
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-79c54d
// @proves s-08fa10
/* {#ut-249fad} */ test( "indexes legacy guidance settings and rejects conflicting aliases", () => {
  const sRoot = fFixture();
  try{
    const aLegacy = { dirs_intents: [ "old-intent" ], dirs_guidance: [ "team-guidance" ] };
    const aUpdate = faDefaultGuidanceUpdate(
      sRoot, sDirRepo, aLegacy, fs.existsSync, fs.readFileSync
    );
    assert.deepStrictEqual( aLegacy.dirs_intents, [ "old-intent", "intent" ]);
    assert.deepStrictEqual( aLegacy.dirs_guidance, [ "team-guidance", "guidance" ]);
    assert.deepStrictEqual( aUpdate.vsProblem, [] );

    const aConflict = faDefaultGuidanceUpdate(
      sRoot, sDirRepo,
      { guidance_directories: [], dirs_guidance: [] },
      fs.existsSync, fs.readFileSync
    );
    assert.deepStrictEqual( aConflict.vsProblem, [
      "concord.json has both guidance_directories and dirs_guidance"
    ]);
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-5hdp8m
/* {#ut-m7y3qk} */ test( "creates intent when init adds its configured directory to an existing project", () => {
  const sRoot = fFixture();
  fs.writeFileSync( path.join( sRoot, "concord.json" ), JSON.stringify({
    name: "existing-project",
    suites: [{ name: "test", directories: [ "test" ] }],
    languages: [ "javascript" ],
    read_directories: [ "." ],
    intent_directories: [ "project-intent" ],
    guidance_directories: [ "guidance" ],
    ignored_directories: [ ".git", "node_modules" ],
    record_file: "test/passes.jsonl"
  }, null, 2 ) + "\n" );
  fs.writeFileSync( path.join( sRoot, "package.json" ), JSON.stringify({
    scripts: { validate: "concord validate", "spec-coverage": "concord spec-coverage" }
  }) + "\n" );
  try{
    let sOut = "";
    let sErr = "";
    const cExit = fzMain(
      [], sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
      {
        sPackageRoot: sDirRepo,
        listFiles: () => [],
        spawnSync: () => ({ status: 0, stdout: "", stderr: "" })
      }
    );
    assert.strictEqual( cExit, 0, sErr );
    assert.strictEqual( fs.statSync( path.join( sRoot, "intent" )).isDirectory(), true );
    assert.deepStrictEqual(
      JSON.parse( fs.readFileSync( path.join( sRoot, "concord.json" ), "utf8" ) )
        .intent_directories,
      [ "project-intent", "intent" ]
    );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-k278ub
// @proves s-cct5nz
/* {#ut-7akgj9} */ test( "infers Bash test runs and source directories from configured suite paths", () => {
  const sRoot = fFixture();
  const vsPathFile = [
    "src/main.sh", "packages/utility/src/helper.sh",
    "test/run_tests.sh", "test/nested/run_tests.sh"
  ];
  try{
    vsPathFile.forEach(( sPath ) => {
      const sAbsolute = path.join( sRoot, sPath );
      fs.mkdirSync( path.dirname( sAbsolute ), { recursive: true });
      fs.writeFileSync( sAbsolute, "#!/bin/sh\necho ready\n" );
    });
    const aCoverage = faBashCoverageForProject(
      sRoot,
      vsPathFile,
      { suites: [
        { name: "root-tests", directories: [ "test" ] },
        { name: "nested-tests", directories: [ "test/nested" ] }
      ] },
      fs.readFileSync
    );
    assert.deepStrictEqual( aCoverage.runs, [
      { name: "bash-1", directory: "test", runner: "bash" },
      { name: "bash-2", directory: "test/nested", runner: "bash" }
    ]);
    assert.deepStrictEqual( aCoverage.source_directories,
      [ "packages/utility/src", "src" ]
    );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
