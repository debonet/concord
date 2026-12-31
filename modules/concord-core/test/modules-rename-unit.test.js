"use strict";

const assert = require( "assert" );
const childProcess = require( "child_process" );
const fs = require( "fs" );
const path = require( "path" );
const { fzModulesCommand } = require( "../scripts/modules-command.js" );

const sTmp = path.join( process.cwd(), "tmp" );
fs.mkdirSync( sTmp, { recursive: true });

// @proves s-a4x8c2
// @proves s-b7v1p9
// @proves s-c2r5n8
// @proves s-d9k3m1
/* {#ut-mren01} */ test( "module rename changes only the accepted display name and refuses invalid updates atomically", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-module-rename-" ));
  const sMapPath = path.join( sRoot, ".concord/module-map.json" );
  fs.mkdirSync( path.dirname( sMapPath ), { recursive: true });
  const aOriginal = {
    schema_version: 2,
    modules: [
      { id: "module-aaaaaaaaaaaaaaaa", name: "Old Name", purpose: "Parent.",
        directory: "modules/old-name", parent_module_id: null,
        dependencies: [ "module-bbbbbbbbbbbbbbbb" ], extra: { keep: true } },
      { id: "module-bbbbbbbbbbbbbbbb", name: "Other Name", purpose: "Other.",
        directory: "modules/old-name/modules/child", parent_module_id: "module-aaaaaaaaaaaaaaaa",
        dependencies: [] }
    ],
    retired_modules: [{ id: "module-cccccccccccccccc", name: "Retired" }],
    custom_record: { preserved: true }
  };
  const fRun = ( vaArg ) => {
    let sOut = "", sErr = "";
    const nExit = fzModulesCommand( vaArg, sRoot,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; } );
    return { nExit, sOut, sErr };
  };
  try {
    fs.writeFileSync( sMapPath, JSON.stringify( aOriginal, null, 2 ) + "\n" );
    fs.writeFileSync( path.join( sRoot, "artifact.md" ), "unchanged\n" );
    const aBadArguments = fRun([]);
    assert.strictEqual( aBadArguments.nExit, 2 );
    assert.match( aBadArguments.sErr, /usage: concord modules rename/ );

    fs.writeFileSync( sMapPath, JSON.stringify({ schema_version: 1, modules: [] }));
    const sMalformed = fs.readFileSync( sMapPath, "utf8" );
    const aMalformed = fRun([ "rename", "module-aaaaaaaaaaaaaaaa", "New Name" ]);
    assert.strictEqual( aMalformed.nExit, 2 );
    assert.match( aMalformed.sErr, /accepted module map is malformed/ );
    assert.strictEqual( fs.readFileSync( sMapPath, "utf8" ), sMalformed );

    fs.writeFileSync( sMapPath, JSON.stringify( aOriginal, null, 2 ) + "\n" );
    const aRenamed = fRun([ "rename", "module-aaaaaaaaaaaaaaaa", "New Display Name" ]);
    assert.strictEqual( aRenamed.nExit, 0, aRenamed.sErr );
    const aMap = JSON.parse( fs.readFileSync( sMapPath, "utf8" ));
    assert.strictEqual( aMap.modules[ 0 ].name, "New Display Name" );
    assert.strictEqual( aMap.modules[ 0 ].id, aOriginal.modules[ 0 ].id );
    assert.strictEqual( aMap.modules[ 0 ].directory, aOriginal.modules[ 0 ].directory );
    assert.strictEqual( aMap.modules[ 0 ].parent_module_id, aOriginal.modules[ 0 ].parent_module_id );
    assert.deepStrictEqual( aMap.modules[ 0 ].dependencies, aOriginal.modules[ 0 ].dependencies );
    assert.deepStrictEqual( aMap.modules[ 1 ], aOriginal.modules[ 1 ] );
    assert.deepStrictEqual( aMap.retired_modules, aOriginal.retired_modules );
    assert.deepStrictEqual( aMap.custom_record, aOriginal.custom_record );
    assert.strictEqual( fs.readFileSync( path.join( sRoot, "artifact.md" ), "utf8" ), "unchanged\n" );

    const sRenamedText = fs.readFileSync( sMapPath, "utf8" );
    const aAlreadyNamed = fRun([ "rename", "module-aaaaaaaaaaaaaaaa", "New Display Name" ]);
    assert.strictEqual( aAlreadyNamed.nExit, 0 );
    assert.match( aAlreadyNamed.sOut, /already named/ );
    assert.strictEqual( fs.readFileSync( sMapPath, "utf8" ), sRenamedText );
    for( const aBad of [
      [ "rename", "bad-id", "Another Name" ],
      [ "rename", "module-aaaaaaaaaaaaaaaa", "" ],
      [ "rename", "module-aaaaaaaaaaaaaaaa", " New Name" ],
      [ "rename", "module-aaaaaaaaaaaaaaaa", "x".repeat( 121 ) ],
      [ "rename", "module-aaaaaaaaaaaaaaaa", "Other Name" ],
      [ "rename", "module-ffffffffffffffff", "Another Name" ]
    ] ){
      assert.strictEqual( fRun( aBad ).nExit, 2, JSON.stringify( aBad ));
      assert.strictEqual( fs.readFileSync( sMapPath, "utf8" ), sRenamedText,
        "invalid rename leaves the accepted map unchanged" );
    }

    const fRename = fs.renameSync;
    try {
      fs.renameSync = () => { throw new Error( "fixture rename failure" ); };
      const aFailure = fRun([ "rename", "module-aaaaaaaaaaaaaaaa", "Final Name" ]);
      assert.strictEqual( aFailure.nExit, 2 );
      assert.match( aFailure.sErr, /fixture rename failure/ );
      assert.strictEqual( fs.readFileSync( sMapPath, "utf8" ), sRenamedText );
      assert.strictEqual(
        fs.readdirSync( path.dirname( sMapPath ) ).join( "," ), "module-map.json"
      );
    }
    finally { fs.renameSync = fRename; }

    fs.writeFileSync( sMapPath, "{" );
    assert.strictEqual( fRun([ "rename", "module-aaaaaaaaaaaaaaaa", "Valid Name" ]).nExit, 2 );
    assert.strictEqual( fs.readFileSync( sMapPath, "utf8" ), "{" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-e1v6q4
/* {#ut-mren02} */ test( "modules binary runs the rename handler from the requested project root", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-modules-cli-" ));
  const sMapPath = path.join( sRoot, ".concord/module-map.json" );
  fs.mkdirSync( path.dirname( sMapPath ), { recursive: true });
  fs.writeFileSync( sMapPath, JSON.stringify({ schema_version: 2,
    modules: [{ id: "module-aaaaaaaaaaaaaaaa", name: "Old",
      purpose: "Project behavior.", directory: "modules/old", dependencies: [] }],
    retired_modules: [] }) );
  try {
    const aRun = childProcess.spawnSync( process.execPath, [
      path.join( __dirname, "../bin/modules" ), "rename",
      "module-aaaaaaaaaaaaaaaa", "New"
    ], { cwd: sRoot, encoding: "utf8" });
    assert.strictEqual( aRun.status, 0, aRun.stderr );
    assert.match( aRun.stdout, /is now named "New"/ );
    assert.strictEqual( JSON.parse( fs.readFileSync( sMapPath, "utf8" ))
      .modules[ 0 ].name, "New" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-e1v6q4
// @proves s-6c212e
/* {#it-mren03} */ test( "concord dispatches modules rename through the packaged entry point", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-modules-dispatch-" ));
  const sMapPath = path.join( sRoot, ".concord/module-map.json" );
  fs.mkdirSync( path.dirname( sMapPath ), { recursive: true });
  fs.writeFileSync( sMapPath, JSON.stringify({ schema_version: 2,
    modules: [{ id: "module-aaaaaaaaaaaaaaaa", name: "Old",
      purpose: "Project behavior.", directory: "modules/old", dependencies: [] }],
    retired_modules: [] }) );
  try {
    const aRun = childProcess.spawnSync( process.execPath, [
      path.join( __dirname, "../../../bin/concord" ), "modules", "rename",
      "module-aaaaaaaaaaaaaaaa", "New"
    ], { cwd: sRoot, encoding: "utf8" });
    assert.strictEqual( aRun.status, 0, aRun.stderr );
    assert.match( aRun.stdout, /is now named "New"/ );
    assert.strictEqual( JSON.parse( fs.readFileSync( sMapPath, "utf8" ))
      .modules[ 0 ].name, "New" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});
