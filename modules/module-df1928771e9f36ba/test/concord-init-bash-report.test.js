"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );

const { fzMain } = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );
const sDirScratch = path.join( sDirRepo, "tmp",
  "concord-init-bash-report-" + process.pid );

afterAll(() => fs.rmSync( sDirScratch, { recursive: true, force: true }));

// @proves s-hbihgz
/* {#it-0vz1s0} */ test( "init reports the Bash coverage declaration it adds to existing settings", () => {
  fs.rmSync( sDirScratch, { recursive: true, force: true });
  fs.mkdirSync( path.join( sDirScratch, "src" ), { recursive: true });
  fs.mkdirSync( path.join( sDirScratch, "test" ), { recursive: true });
  fs.writeFileSync( path.join( sDirScratch, "package.json" ), JSON.stringify({
    name: "bash-init-fixture",
    scripts: { validate: "concord validate", "spec-coverage": "concord spec-coverage" }
  }) + "\n" );
  fs.writeFileSync( path.join( sDirScratch, "concord.json" ), JSON.stringify({
    name: "bash-init-fixture",
    suites: [{ name: "shell", directories: [ "test" ] }],
    languages: [ "bash" ],
    read_directories: [ "." ],
    ignored_directories: [ ".git", "node_modules" ],
    record_file: "test/passes.jsonl"
  }, null, 2 ) + "\n" );
  fs.writeFileSync( path.join( sDirScratch, "src", "main.sh" ), "echo ready\n",
    { mode: 0o755 });
  fs.writeFileSync( path.join( sDirScratch, "test", "run_tests.sh" ), "true\n",
    { mode: 0o755 });

  let sOut = "";
  let sErr = "";
  const cExit = fzMain( [], sDirScratch,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
      sPackageRoot: sDirRepo,
      listFiles: () => [
        "package.json", "concord.json", "src/main.sh", "test/run_tests.sh"
      ],
      spawnSync: () => ({ status: 0, stdout: "", stderr: "" })
    }
  );

  assert.strictEqual( cExit, 0, sErr );
  assert.strictEqual( sErr, "" );
  assert.match( sOut, /added Bash coverage declaration to concord\.json/ );
  assert.deepStrictEqual(
    JSON.parse( fs.readFileSync( path.join( sDirScratch, "concord.json" ), "utf8" )).coverage,
    {
      runs: [{ name: "bash-1", directory: "test", runner: "bash" }],
      commands_before: [],
      source_directories: [ "src" ],
      review_file: "spec-coverage-review.md"
    }
  );
});
