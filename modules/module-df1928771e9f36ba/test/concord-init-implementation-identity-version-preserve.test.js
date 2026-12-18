"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( require("path").resolve(__dirname, "../../../test"), ".." );

// @proves s-4cw7ps
/* {#it-wlccsp} */ test( "init preserves implementation identity version when updating other settings", () => {
  const sRoot = fs.mkdtempSync(
    path.join( sDirRepo, "tmp", "concord-init-identity-version-preserve-" )
  );
  const aExisting = {
    name: "existing-project",
    implementation_identity_version: 1,
    suites: [{ name: "shell", directories: [ "test" ] }],
    languages: [ "bash" ],
    read_directories: [ "." ],
    test_directories: [ "test" ],
    intent_directories: [ "intent" ],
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

    let sErr = "";
    const cExit = fzMain(
      [], sRoot, () => {}, ( s ) => { sErr += s; },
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
    const aAfter = JSON.parse(
      fs.readFileSync( path.join( sRoot, "concord.json" ), "utf8" )
    );
    assert.strictEqual( aAfter.implementation_identity_version, 1 );
    assert.ok( aAfter.coverage );
  } finally {
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
