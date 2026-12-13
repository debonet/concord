"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );

const sBrowserScript = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
);

// @proves s-zamzro
// @proves s-qt3jkb
/* {#ut-iogswj} */ test( "module color is assigned to exact test units, not sibling tests in the file", () => {
  const nStart = sBrowserScript.indexOf(
    "( aGraph.vaModule || []).forEach(( aModule ) => {"
  );
  const nEnd = sBrowserScript.indexOf( "\n});", nStart ) + "\n});".length;
  const sRegion = sBrowserScript.slice( nStart, nEnd );
  const maColor = new Map();
  const aGraph = {
    vaModule: [
      {
        color: "red", specification_ids: [], files: [],
        implementation_groups: [{
          test_unit_ids: [ "ut-exact" ], integration_test_unit_ids: [],
          unclassified_test_unit_ids: [], test_paths: [ "test/shared.test.js" ]
        }]
      },
      {
        color: "blue", specification_ids: [], files: [],
        implementation_groups: [{
          test_unit_ids: [], integration_test_unit_ids: [],
          unclassified_test_unit_ids: [], test_paths: [ "test/shared.test.js" ]
        }]
      }
    ],
    vaNode: [
      { id: "unit-exact", sType: "tu", sKey: "#ut-exact", sPath: "test/shared.test.js" },
      { id: "unit-sibling", sType: "tu", sKey: "#ut-sibling", sPath: "test/shared.test.js" },
      { id: "test-file", sType: "t", sKey: "test/shared.test.js", sPath: "test/shared.test.js" }
    ]
  };
  const fAddNodeModuleColor = ( sId, sColor ) => {
    const vaColor = maColor.get( sId ) || [];
    if( !vaColor.includes( sColor )){ vaColor.push( sColor );}
    maColor.set( sId, vaColor );
  };

  expect( nStart ).toBeGreaterThanOrEqual( 0 );
  expect( sRegion.endsWith( "});" )).toBe( true );
  vm.runInNewContext( sRegion, { aGraph, fAddNodeModuleColor });

  expect( maColor.get( "unit-exact" )).toEqual([ "red" ]);
  expect( maColor.has( "unit-sibling" )).toBe( false );
  expect( maColor.get( "test-file" )).toEqual([ "red", "blue" ]);
});
