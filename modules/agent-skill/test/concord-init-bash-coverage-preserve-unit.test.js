"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );

// @spec modules/agent-skill/specs/agent-skill.md
// @proves s-fm77yc
// @proves s-hbihgz
// @proves s-79c54d
/* {#it-69ue98} */ test( "adding inferred Bash coverage preserves existing settings", () => {
  const sRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-init-bash-preserve-" )
  );
  const aExisting = {
    name: "existing-project",
    custom_setting: { keep: true },
    suites: [{ name: "shell", directories: [ "test" ] }],
    languages: [ "bash" ],
    read_directories: [ "." ],
    test_directories: [ "test" ],
    intent_directories: [ "intent" ],
    guidance_directories: [ "guidance" ],
    ignored_directories: [ ".git", "node_modules" ],
    record_file: "test/passes.jsonl"
  };
  try{
    fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    fs.writeFileSync(
      path.join( sRoot, "concord.json" ), JSON.stringify( aExisting, null, 2 )
    );
    fs.writeFileSync( path.join( sRoot, "package.json" ), JSON.stringify({
      name: "existing-project",
      scripts: {
        test: "node test.js",
        validate: "concord validate",
        "spec-coverage": "concord spec-coverage"
      }
    }) + "\n" );
    [ "src/main.sh", "test/run_tests.sh" ].forEach(( sPath ) => {
      fs.writeFileSync(
        path.join( sRoot, sPath ), "#!/bin/sh\ntrue\n", { mode: 0o755 }
      );
    });

    let sOut = "";
    let sErr = "";
    const cExit = fzMain(
      [], sRoot,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
      {
        sPackageRoot: sDirRepo,
        listFiles: () => [
          "concord.json", "package.json", "src/main.sh", "test/run_tests.sh"
        ],
        spawnSync: () => ({ status: 0, stdout: "hook installed\n", stderr: "" })
      }
    );

    assert.strictEqual( cExit, 0, sErr );
    assert.strictEqual( sErr, "" );
    assert.match( sOut, /added Bash coverage declaration to concord\.json/ );
    const aAfter = JSON.parse(
      fs.readFileSync( path.join( sRoot, "concord.json" ), "utf8" )
    );
    const { coverage: aCoverage, ...aPreserved } = aAfter;
    assert.deepStrictEqual( aPreserved, {
      ...aExisting, guidance_directories: [ "guidance" ]
    });
    assert.deepStrictEqual( aCoverage, {
      runs: [{ name: "bash-1", directory: "test", runner: "bash" }],
      commands_before: [],
      source_directories: [ "src" ],
      review_file: "spec-coverage-review.md"
    });
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
