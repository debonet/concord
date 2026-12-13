"use strict";

const assert = require( "assert" );
const { JSDOM } = require( "jsdom" );
const { fsTreePage } = require( "../scripts/tree.js" );

// @proves s-128xqn
// @proves s-gafito
// @proves s-qt3jkb
/* {#ut-kl9sl6} */ test( "module colors use contrast and equal segments for shared tags", () => {
  const aData = {
    vaNode: [
      { id: "s:s-dark", sType: "s", sKey: "s-dark", sPath: "specs/dark.md" },
      { id: "s:s-light", sType: "s", sKey: "s-light", sPath: "specs/light.md" },
      { id: "s:s-shared", sType: "s", sKey: "s-shared", sPath: "specs/shared.md" },
      { id: "tu:ut-unit01", sType: "tu", sKey: "ut-unit01",
        sTestKind: "unit", sPath: "test/units.test.js" },
      { id: "tu:it-integ01", sType: "tu", sKey: "it-integ01",
        sTestKind: "integration", sPath: "test/units.test.js" }
    ],
    vaEdge: [],
    vaModule: [{
      id: "module-dark", name: "Dark", color: "hsl(0 0% 40%)",
      specification_ids: [ "s-dark", "s-shared" ], files: [],
      implementation_groups: [{ test_unit_ids: [ "ut-unit01" ],
        integration_test_unit_ids: [ "it-integ01" ] }]
    }, {
      id: "module-light", name: "Light", color: "hsl(0 0% 100%)",
      specification_ids: [ "s-light", "s-shared" ], files: [],
      implementation_groups: [{ integration_test_unit_ids: [ "it-integ01" ] }]
    }],
    vsUnassignedSpec: [],
    vaModuleProposal: [],
    bHasModuleReport: true,
    sModuleReportStatus: "",
    vaSource: [{ sPath: "test/units.test.js", sText: "#ut-unit01 #it-integ01",
      vaKind: [ "t" ], vaNavigationGroup: [], vaTag: [
        { sToken: "#ut-unit01", sNodeId: "tu:ut-unit01", nStart: 0 },
        { sToken: "#it-integ01", sNodeId: "tu:it-integ01", nStart: 12 }
      ] }]
  };
  const aDom = new JSDOM( fsTreePage( aData ), { runScripts: "dangerously" });
  const aDoc = aDom.window.document;
  const fOpenModule = ( sId ) => {
    aDoc.querySelector( `.module-button[data-module-id="${sId}"]` ).click();
    return Array.from(aDoc.querySelectorAll(
      `.module-entry[data-module-id="${sId}"] .module-members button`
    ));
  };

  const vaDarkTags = fOpenModule( "module-dark" );
  const eDark = vaDarkTags.find(( eTag ) => eTag.textContent === "#s-dark" );
  const eSharedDark = vaDarkTags.find(( eTag ) => eTag.textContent === "#s-shared" );
  assert.ok( eDark.classList.contains( "module-tag-chip" ));
  assert.strictEqual( eDark.style.getPropertyValue( "--module-tag-background" ),
    "hsl(0 0% 40%)" );
  assert.strictEqual( eDark.style.getPropertyValue( "--module-tag-foreground" ), "#fff" );
  assert.match( eSharedDark.style.getPropertyValue( "--module-tag-background" ),
    /^linear-gradient\(90deg,hsl\(0 0% 40%\) 0% 50%,hsl\(0 0% 100%\) 50% 100%\)$/ );
  assert.strictEqual( eSharedDark.style.getPropertyValue( "--module-tag-foreground" ), "#000" );

  const vaLightTags = fOpenModule( "module-light" );
  const eLight = vaLightTags.find(( eTag ) => eTag.textContent === "#s-light" );
  assert.strictEqual( eLight.style.getPropertyValue( "--module-tag-background" ),
    "hsl(0 0% 100%)" );
  assert.strictEqual( eLight.style.getPropertyValue( "--module-tag-foreground" ), "#000" );

  aDoc.querySelector( '[role="tab"][data-kind="t"]' ).click();
  aDoc.querySelector( ".file-button" ).click();
  const eUnit = Array.from( aDoc.querySelectorAll( ".tag-button" )).find(
    ( eTag ) => eTag.textContent.startsWith( "#ut-unit01" )
  );
  const eIntegration = Array.from( aDoc.querySelectorAll( ".tag-button" )).find(
    ( eTag ) => eTag.textContent.startsWith( "#it-integ01" )
  );
  assert.ok( eUnit, aDoc.querySelector( "#file-tree" ).innerHTML );
  assert.ok( eIntegration, aDoc.querySelector( "#file-tree" ).innerHTML );
  assert.strictEqual( eUnit.style.getPropertyValue( "--module-tag-background" ),
    "hsl(0 0% 40%)" );
  assert.match( eIntegration.style.getPropertyValue( "--module-tag-background" ),
    /^linear-gradient\(90deg,hsl\(0 0% 40%\) 0% 50%,hsl\(0 0% 100%\) 50% 100%\)$/ );
  aDom.window.close();
});
