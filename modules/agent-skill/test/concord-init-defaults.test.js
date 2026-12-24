// @------
"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/concord-init.js" );

const sDirRepo = path.join( __dirname, "../../.." );
const fFixture = () => fs.mkdtempSync(
  path.join( sDirRepo, "tmp", "concord-init-defaults-" )
);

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