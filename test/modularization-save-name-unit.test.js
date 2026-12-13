"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzSaveModuleName, sModuleNamesPath } = require( "../scripts/modularization.js" );

const sRoot = path.join( __dirname, "..", "tmp", "modularization-save-name-" + process.pid );
const fRead = ( sRelative ) => fs.readFileSync( path.join( sRoot, sRelative ), "utf8" );

beforeEach(() => {
  fs.rmSync( sRoot, { recursive: true, force: true });
  fs.mkdirSync( sRoot, { recursive: true });
});
afterAll(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-d5iq0i
// @proves s-s4jv0j
// @proves s-hwqitc
/* {#ut-yj7amq} */ test( "module-name persistence stores the stable module id and rejects invalid names without side effects", () => {
  const sModuleId = "module-1234567890abcdef";
  const aNames = { "module-fedcba0987654321": "Existing Area" };
  const aLegacyNames = { "composition-deadbeef": "Old Area" };
  const sNamesPath = path.join( sRoot, sModuleNamesPath );

  const vsProtected = [
    [ ".concord/modularization-report.json", "report sentinel\n" ],
    [ ".concord/modularization-decisions/kept.json", "decision sentinel\n" ],
    [ "specs/contract.md", "specification sentinel\n" ],
    [ "src/implementation.js", "implementation sentinel\n" ],
    [ "test/implementation.test.js", "test sentinel\n" ]
  ];
  vsProtected.forEach(([ sRelative, sContents ]) => {
    const sPath = path.join( sRoot, sRelative );
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sPath, sContents );
  });
  const vaProtectedContents = vsProtected.map(([ sRelative ]) => fRead( sRelative ));

  fzSaveModuleName( sRoot, aNames, aLegacyNames, sModuleId, "  Core   Access  " );
  assert.deepStrictEqual( aNames, {
    "module-fedcba0987654321": "Existing Area",
    [ sModuleId ]: "Core Access"
  });
  assert.deepStrictEqual( JSON.parse( fRead( sModuleNamesPath )), {
    version: 4,
    names: {
      "module-fedcba0987654321": "Existing Area",
      [ sModuleId ]: "Core Access"
    },
    legacy_names: aLegacyNames
  });
  vsProtected.forEach(([ sRelative ], n ) => {
    assert.strictEqual( fRead( sRelative ), vaProtectedContents[ n ], sRelative );
  });

  const sSavedNames = fRead( sModuleNamesPath );
  const sSavedNamesObject = JSON.stringify( aNames );
  const vaInvalid = [
    [ "module-invalid", "Valid Name", /invalid module id/ ],
    [ sModuleId, "", /one to four words/ ],
    [ sModuleId, "   ", /one to four words/ ],
    [ sModuleId, "one two three four five", /one to four words/ ]
  ];
  vaInvalid.forEach(([ sInvalidModuleId, sName, aError ]) => {
    assert.throws(() => fzSaveModuleName(
      sRoot, aNames, aLegacyNames, sInvalidModuleId, sName
    ), aError );
    assert.strictEqual( JSON.stringify( aNames ), sSavedNamesObject );
    assert.strictEqual( fRead( sModuleNamesPath ), sSavedNames );
  });
  assert.strictEqual(
    fs.readdirSync( path.dirname( sNamesPath )).some(( sName ) => sName.includes( ".tmp-" )),
    false,
    "invalid names create no temporary replacement file"
  );
});
