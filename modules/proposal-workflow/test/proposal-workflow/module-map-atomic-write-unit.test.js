"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzWriteModuleMap } = require( "../../scripts/modularization-proposal-store.js" );
const sTmp = path.join( __dirname, "../../../../tmp" );
fs.mkdirSync( sTmp, { recursive: true });

// @proves s-w4p9k2
/* {#ut-w4p9k2} */ test( "accepted module-map replacement preserves the old JSON and removes its temporary file on failure", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-module-map-atomic-" ));
  const sPath = path.join( sRoot, ".concord/module-map.json" );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  const sOriginal = "{\"schema_version\":2,\"modules\":[],\"retired_modules\":[]}\n";
  fs.writeFileSync( sPath, sOriginal );
  const aProposal = { modules: [{ id: "module-1111111111111111",
    name: "Current", purpose: "Current module.", directory: "modules/current",
    source_files: [], dependencies: [] }], reviewed_external_dependencies: [] };
  const aPrevious = { modules: [{ id: "module-2222222222222222",
    name: "Retired", purpose: "Old module.", directory: "modules/retired",
    source_files: [], dependencies: [] }], retired_modules: [] };
  try {
    const fRename = fs.renameSync;
    try {
      fs.renameSync = ( sFrom, sTo ) => {
        if( sTo === sPath ){ throw new Error( "rename denied" ); }
        return fRename.call( fs, sFrom, sTo );
      };
      assert.throws(() => fzWriteModuleMap( sRoot, aProposal, {}, aPrevious ),
        /rename denied/);
    }
    finally { fs.renameSync = fRename; }
    assert.strictEqual( fs.readFileSync( sPath, "utf8" ), sOriginal,
      "failed replacement leaves the previous complete map intact" );
    assert.strictEqual( fs.readdirSync( path.dirname( sPath )).length, 1,
      "failed replacement removes the temporary sibling" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-5rr0e7
/* {#ut-mpr004} */ test( "module-map writes preserve and deduplicate retired module identities", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-module-map-retired-" ));
  const aModule = ( id, name ) => ({ id, name, purpose: "Module purpose.",
    directory: "modules/" + name.toLowerCase(), source_files: [], dependencies: [] });
  try {
    const aMap = fzWriteModuleMap( sRoot,
      { modules: [ aModule( "module-1111111111111111", "Current" ) ] }, {},
      { modules: [ aModule( "module-2222222222222222", "Retired" ) ],
        retired_modules: [ { id: "module-2222222222222222", name: "Retired",
          retired_at: "earlier" } ] });
    assert.deepStrictEqual( aMap.retired_modules.map(( aEntry ) => aEntry.id ),
      [ "module-2222222222222222" ] );
    assert.strictEqual( aMap.retired_modules[ 0 ].name, "Retired" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-509e43
/* {#ut-mpr005} */ test( "module-map writes preserve a nested module's durable parent and root", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-module-map-nested-" ));
  try {
    const aChild = {
      id: "module-2222222222222222", name: "Private Child",
      purpose: "Own child behavior.", directory: "modules/parent/modules/private-child",
      parent_module_id: "module-1111111111111111", source_files: [], dependencies: []
    };
    const aMap = fzWriteModuleMap( sRoot, { modules: [ {
      id: "module-1111111111111111", name: "Parent", purpose: "Own parent behavior.",
      directory: "modules/parent", source_files: [], dependencies: []
    }, aChild ] }, {}, null );
    assert.strictEqual( aMap.modules[ 1 ].id, aChild.id );
    assert.strictEqual( aMap.modules[ 1 ].directory, aChild.directory );
    assert.strictEqual( aMap.modules[ 1 ].parent_module_id, aChild.parent_module_id );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});
