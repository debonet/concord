"use strict";

const assert = require( "assert" );
const { fRunBrowserScript } = require( "./tree-browser-runner.js" );

// @proves s-128xqn
// @proves s-gafito
// @proves s-qt3jkb
/* {#ut-kl9sl6} */ test( "module colors use contrast and equal segments for shared tags", () => {
  const aData = {
    vaNode: [
      { id: "s:s-dark", sType: "s", sKey: "s-dark", sPath: "specs/dark.md" },
      { id: "s:s-light", sType: "s", sKey: "s-light", sPath: "specs/light.md" },
      { id: "s:s-shared", sType: "s", sKey: "s-shared", sPath: "specs/shared.md" },
      { id: "s:s-invalid", sType: "s", sKey: "s-invalid", sPath: "specs/invalid.md" },
      { id: "s:s-hex-dark", sType: "s", sKey: "s-hex-dark", sPath: "specs/hex-dark.md" },
      { id: "s:s-hex-boundary", sType: "s", sKey: "s-hex-boundary", sPath: "specs/hex-boundary.md" },
      { id: "s:s-hsl-red", sType: "s", sKey: "s-hsl-red", sPath: "specs/hsl-red.md" },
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
    }, {
      id: "module-invalid-color", name: "Invalid color", color: "not-a-color",
      specification_ids: [ "s-invalid" ], files: [], implementation_groups: []
    }, {
      id: "module-hex-dark", name: "Hex dark", color: "#7e7e7e",
      specification_ids: [ "s-hex-dark" ], files: [], implementation_groups: []
    }, {
      id: "module-hex-boundary", name: "Hex boundary", color: "#7f7f7f",
      specification_ids: [ "s-hex-boundary" ], files: [], implementation_groups: []
    }, {
      id: "module-hsl-red", name: "HSL red", color: "hsl(0 100% 50%)",
      specification_ids: [ "s-hsl-red" ], files: [], implementation_groups: []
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
  const { aDom, fClose, fFlushCoverage } = fRunBrowserScript( aData );
  try{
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

    const vaInvalidTags = fOpenModule( "module-invalid-color" );
    const eInvalid = vaInvalidTags.find(( eTag ) => eTag.textContent === "#s-invalid" );
    assert.strictEqual( eInvalid.style.getPropertyValue( "--module-tag-background" ),
      "not-a-color" );
    assert.strictEqual( eInvalid.style.getPropertyValue( "--module-tag-foreground" ),
      "#fff", "unknown colors use the dark fallback for readable contrast" );

    const vaHexDarkTags = fOpenModule( "module-hex-dark" );
    const eHexDark = vaHexDarkTags.find(( eTag ) => eTag.textContent === "#s-hex-dark" );
    assert.strictEqual( eHexDark.style.getPropertyValue( "--module-tag-background" ), "#7e7e7e" );
    assert.strictEqual( eHexDark.style.getPropertyValue( "--module-tag-foreground" ), "#fff" );

    const vaHexBoundaryTags = fOpenModule( "module-hex-boundary" );
    const eHexBoundary = vaHexBoundaryTags.find(
      ( eTag ) => eTag.textContent === "#s-hex-boundary"
    );
    assert.strictEqual( eHexBoundary.style.getPropertyValue( "--module-tag-foreground" ), "#000",
      "RGB sum 381 is on the light-text boundary" );

    const vaHslRedTags = fOpenModule( "module-hsl-red" );
    const eHslRed = vaHslRedTags.find(( eTag ) => eTag.textContent === "#s-hsl-red" );
    assert.strictEqual( eHslRed.style.getPropertyValue( "--module-tag-foreground" ), "#fff",
      "saturated HSL colors use their converted RGB brightness for contrast" );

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
    fFlushCoverage();
    const aBrowserCoverage = Object.entries( globalThis.__coverage__ || {} )
      .find(([ sPath ]) => sPath.endsWith( "/scripts/tree-browser.js" ))?.[ 1 ];
    if( globalThis.__coverage__ ){
      const vsGraphStatement = Object.entries( aBrowserCoverage?.statementMap || {} )
        .find(([, aLocation ]) => aLocation.start.line === 1 );
      assert.ok( vsGraphStatement,
        "dynamic coverage keeps the original first source line" );
      assert.ok( aBrowserCoverage.s[ vsGraphStatement[ 0 ] ] > 0,
        "the first original source line is attributed to this unit test" );
    }
  } finally{
    fClose();
  }
});
