"use strict";

const assert = require( "assert" );
const { JSDOM } = require( "jsdom" );
const { faTreeData, fsTreePage } = require( "../scripts/tree.js" );
const { faModulesFromAcceptedMap } = require( "../scripts/tree-accepted-map.js" );
const { faMarker, fModel } = require( "../../../test/tree-test-support.js" );

// @proves s-x5ol0d
/* {#ut-tc5pxc} */ test( "tree construction ignores a marker with an empty node key", () => {
  const aModel = fModel();
  aModel.vaMarker.push(faMarker( "s", "", "", "specs/tree.md" ));
  const aData = faTreeData( aModel );
  assert.ok( aData.vaNode.every(( aNode ) => aNode.sKey !== "" ));
});

// @proves s-66q4xz
// @proves s-rhxy5e
// @proves s-v76hlt
// @proves s-1xji25
// @proves s-f6hd06
// @proves s-cvzhmv
// @proves s-b5yw5x
// @proves s-2dq3c4
// @proves s-yy6qyo
// @proves s-bmmmrm
/* {#ut-vsjedi} */ test( "tree data exposes the tagged graph model", () => {
  const aModel = fModel();
  const aCheck = faMarker(
    "i", "i-check01", "**Do:** open it. **Look for:** the tree.",
    "specs/checks.md", 1
  );
  aModel.vaMarker.push( aCheck );
  aModel.vaSpecParsed.push({
    sPath: "specs/checks.md", sText: "* {#i-check01} Check.\n",
    vaMarker: [ aCheck ]
  });

  const aCode = aModel.vaCode[ 0 ];
  aCode.sText = [
    "// @implements s-bbbbbb@0000000",
    "// @tested-by #ut-1234ab",
    "// @follows g-ffffff@0000000",
    "// #im-89abcdef",
    "function tree() {}",
    "",
    "// @implements s-cccccc@0000000",
    "// #im-abcdef12",
    "function treePart() {}",
    ""
  ].join( "\n" );
  aModel.aLines.vaImplements[ 0 ].sImplementationId = "89abcdef";
  aModel.aLines.vaImplements.push({
    sId: "s-cccccc", sPath: "src/tree.js", sImplementationId: "abcdef12",
    nLine: 7, nSourceStartLine: 9, nSourceEndLine: 10,
    bFileWide: false, sText: "// @implements s-cccccc@0000000", sReason: null
  });
  aModel.aLines.vaImplementationGroup = [
    { sPath: "src/tree.js", sId: "89abcdef", nLastLine: 3,
      aMarker: { nLine: 4 } },
    { sPath: "src/tree.js", sId: "abcdef12", nLastLine: 7,
      aMarker: { nLine: 8 } }
  ];
  Object.assign( aModel.aLines.vaTestedBy[ 0 ], {
    nSourceStartLine: 5, nSourceEndLine: 6, bFileWide: false
  });
  const aTest = aModel.vaTestParsed[ 0 ];
  const sLegacy = '/* {#t-legacy1} */ it( "legacy", () => {} );\n';
  const nLegacyStart = aTest.sText.length;
  aTest.sText += sLegacy;
  aTest.vaCall.push({
    sKind: "test", sUnitId: "t-legacy1", sTestKind: "unclassified",
    sName: "legacy", nLine: 6, nFirstLine: 6, nLastLine: 6,
    nStart: nLegacyStart, nEnd: nLegacyStart + sLegacy.trimEnd().length,
    sBody: sLegacy.trim(), vaStmt: [], vaStmtLinked: [], vaStmtGuard: []
  });
  aModel.aLines.vaTestedBy.push({
    sPath: "src/tree.js", sTarget: "test/tree.test.js",
    sTestPath: "test/tree.test.js", sTestUnitId: null,
    bLegacyTestFile: true, nLine: 2,
    nSourceStartLine: 5, nSourceEndLine: 6, bFileWide: false,
    sText: "// @tested-by test/tree.test.js", sReason: null
  });
  aModel.aLines.vaTestedBy.push({
    sPath: "src/tree.js", sTarget: "test/tree.test.js#tu-old",
    sTestPath: "test/tree.test.js", sTestUnitId: "t-legacy1",
    sTestKind: "unclassified", bLegacyTestUnit: true, nLine: 2,
    nSourceStartLine: 5, nSourceEndLine: 6, bFileWide: false,
    sText: "// @tested-by test/tree.test.js#tu-old", sReason: null
  });

  const aData = faTreeData( aModel );
  const aNodeById = new Map( aData.vaNode.map(( aNode ) => [ aNode.id, aNode ]));
  const aEdge = ( sFrom, sTo, sRelation ) => aData.vaEdge.find(( aEntry ) => (
    aEntry.sFrom === sFrom && aEntry.sTo === sTo
      && aEntry.sRelation === sRelation
  ));

  expect( Array.from( new Set( aData.vaNode.map(( aNode ) => aNode.sType )))
    .sort()).toEqual([ "c", "g", "i", "impl", "m", "s", "t", "tu" ]);
  expect( aEdge( "s:s-bbbbbb", "m:m-aaaaaa", "derived from" )).toBeDefined();
  expect( aEdge( "s:s-cccccc", "s:s-bbbbbb", "derived from" )).toBeDefined();
  expect( aEdge( "s:s-cccccc", "s:s-bbbbbb", "includes" )).toBeDefined();
  expect( aEdge( "tu:ut-1234ab", "s:s-bbbbbb", "proves" )).toBeDefined();
  expect( aEdge( "tu:it-5678ef", "s:s-bbbbbb", "proves" )).toBeDefined();
  expect( aEdge( "t:test/tree.test.js", "s:s-bbbbbb", "proves" )).toBeUndefined();
  expect( aEdge( "impl:#im-89abcdef", "s:s-bbbbbb", "implements" ))
    .toBeDefined();
  expect( aEdge( "impl:#im-89abcdef", "tu:ut-1234ab", "tested by" ))
    .toBeDefined();
  expect( aEdge( "c:src/tree.js", "g:g-ffffff", "follows" )).toBeDefined();
  expect( aEdge( "c:src/tree.js:L5-L5", "t:test/tree.test.js", "tested by" ))
    .toBeDefined();
  expect( aEdge( "c:src/tree.js:L5-L5", "tu:t-legacy1", "tested by" ))
    .toBeDefined();
  expect( aNodeById.get( "tu:ut-1234ab" )).toMatchObject({
    sPath: "test/tree.test.js", nLine: 2, sTestKind: "unit"
  });
  expect( aNodeById.get( "tu:t-legacy1" )).toMatchObject({
    sPath: "test/tree.test.js", nLine: 6, sTestKind: "unclassified"
  });
  expect( aNodeById.get( "impl:#im-89abcdef" )).toMatchObject({
    sKey: "#im-89abcdef", sLabel: "#im-89abcdef",
    sContainingFile: "src/tree.js", nLine: null, nEndLine: null,
    sText: "function tree() {}\n\nfunction treePart() {}"
  });
  expect( aNodeById.get( "impl:#im-abcdef12" )).toMatchObject({
    sPath: "src/tree.js", nLine: 9, nEndLine: 9,
    sText: "function treePart() {}"
  });
  const aKindForPath = ( sPath ) => aData.vaSource.find(( aSource ) => (
    aSource.sPath === sPath
  )).vaKind;
  expect( aKindForPath( "specs/tree.md" )).toContain( "s" );
  expect( aKindForPath( "specs/checks.md" )).toContain( "s" );
  expect( aKindForPath( "intent/tree.md" )).toContain( "m" );
  expect( aKindForPath( "guidance/tree.md" )).toContain( "g" );
  expect( aNodeById.get( "g:g-ffffff" )).toMatchObject({
    sPath: "guidance/tree.md"
  });
  expect( aNodeById.get( "g:g-ffffff" ).sText )
    .toContain( "Guidance lives in its own directory." );
  expect( aData.vaSource.find(( aSource ) => (
    aSource.sPath === "guidance/tree.md"
  )).vaTag ).toContainEqual(expect.objectContaining({
    sToken: "{#g-ffffff}",
    sNodeId: "g:g-ffffff"
  }));
  expect( aKindForPath( "test/tree.test.js" )).toContain( "t" );
  expect( aKindForPath( "src/tree.js" )).toContain( "c" );
  const aImTag = aData.vaSource.find(( aSource ) => aSource.sPath === "src/tree.js")
    .vaTag.find(( aTag ) => aTag.sToken === "#im-89abcdef" );
  expect( aImTag ).toBeDefined();
  expect( aImTag.sNodeId ).toBe( "impl:#im-89abcdef" );
  expect( aImTag.nStart ).toBeGreaterThan( aCode.sText.indexOf( "@follows" ));
  expect( aCode.sText.slice( aImTag.nStart - 3, aImTag.nStart )).toBe( "// " );
});

// @proves s-3xlcr2
/* {#ut-87igkv} */ test( "tag snippets keep their full tag line without tags and end before the next group line", () => {
  const sMotive = "Human intent text on the tag line.";
  const aData = faTreeData( fModel( sMotive ));
  const aMotive = aData.vaNode.find(( aNode ) => aNode.id === "m:m-aaaaaa" );
  assert.ok( aMotive );
  assert.strictEqual( aMotive.sText, "> " + sMotive );
  assert.doesNotMatch( aMotive.sText, /#m-aaaaaa|#d-eeeeee|A definition outside/ );
  const aSourceTag = aData.vaSource.find(( aSource ) => (
    aSource.sPath === "intent/tree.md"
  )).vaTag.find(( aTag ) => aTag.sNodeId === "m:m-aaaaaa" );
  assert.strictEqual( aSourceTag.sSnippetText, "> " + sMotive );
  const aDom = new JSDOM( fsTreePage( aData ), { runScripts: "dangerously" });
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-m" ).click();
  aDoc.querySelector( '[data-file-path="intent/tree.md"]' ).click();
  aDoc.querySelector( "#file-tree .tag-button" ).click();
  const eSnippet = aDoc.querySelector( "#source-file blockquote" );
  assert.ok( eSnippet );
  assert.strictEqual( eSnippet.textContent, sMotive );
  assert.doesNotMatch( aDoc.querySelector( "#source-file" ).textContent,
    /#m-aaaaaa/ );
  aDom.window.close();
});

// @proves s-fvq6z2
// @proves s-v96kym
/* {#ut-72stdc} */ test( "tree artifact labels use their primary tag identities", () => {
  const aModel = fModel();
  aModel.vaTestParsed.push({
    sPath: "test/legacy.test.js",
    sText: "/* {#t-legacy1} */ test( 'legacy', () => {} );",
    vaCall: [{ sKind: "test", nLine: 0, nFirstLine: 1, nLastLine: 1,
      sUnitId: "t-legacy1", sTestKind: "unclassified" }]
  });
  const aData = faTreeData( aModel );
  const fsLabel = ( sId ) => aData.vaNode.find(( aNode ) => (
    aNode.id === sId
  ))?.sLabel;

  assert.strictEqual( fsLabel( "m:m-aaaaaa" ), "#m-aaaaaa" );
  assert.strictEqual( fsLabel( "s:s-bbbbbb" ), "#s-bbbbbb" );
  assert.strictEqual( fsLabel( "g:g-ffffff" ), "#g-ffffff" );
  assert.strictEqual( fsLabel( "impl:#im-d2a381db" ), "#im-d2a381db" );
  assert.strictEqual( fsLabel( "tu:ut-1234ab" ), "#ut-1234ab · Unit" );
  assert.strictEqual( fsLabel( "tu:it-5678ef" ), "#it-5678ef · Integration" );
  assert.strictEqual( fsLabel( "tu:t-legacy1" ), "#t-legacy1 · Unclassified" );
});

// @proves s-de4sck
// @proves s-3fqjqa
// @proves s-j6a7zd
// @proves s-mm6mno
// @proves s-3crqik
// @proves s-34hjvj
// @proves s-2j82am
// @proves s-2i2o5e
// @proves s-f9m3q2
// @proves s-g8cw6n
/* {#ut-nj6etv} */ test( "module navigation aggregates spec headings across files", () => {
  const aModel = fModel();
  const vaSource = [{
    sPath: "specs/alpha.md",
    sText: "# Purpose\n* {#s-aaaaaa}Alpha purpose.\n"
      + "## Navigation\n* {#s-aaabbb}Alpha navigation.\n"
      + "# Alpha\n## Details\n* {#s-aaaccc}Alpha details.\n"
  }, {
    sPath: "specs/beta.md",
    sText: "# Purpose\n* {#s-bbbbbb}Beta purpose.\n"
      + "## Navigation\n* {#s-bbbaaa}Beta navigation.\n"
      + "# Beta\n## Details\n* {#s-bbbccc}Beta details.\n"
  }];
  const vaNewSpecMarker = vaSource.flatMap(( aSource ) => {
    const vaMarker = [];
    for( const aMatch of aSource.sText.matchAll( /\{#(s-[a-z]+)\}([^\n]+)/g )){
      vaMarker.push(faMarker( "s", aMatch[ 1 ], aMatch[ 2 ], aSource.sPath,
        aSource.sText.slice( 0, aMatch.index ).split( "\n" ).length,
        aMatch.index ));
    }
    return vaMarker;
  });
  aModel.vaSpecParsed = [ ...aModel.vaSpecParsed.filter(( aSource ) => (
    !aSource.sPath.startsWith( "specs/" )
  )), ...vaSource.map(( aSource ) => ({ ...aSource, vaMarker:
    vaNewSpecMarker.filter(( aMarker ) => aMarker.sPath === aSource.sPath )
  })) ];
  aModel.vaMarker = [ ...aModel.vaMarker.filter(( aMarker ) => aMarker.sType !== "s" ),
    ...vaNewSpecMarker ];
  const aModules = faModulesFromAcceptedMap( aModel, { modules: [{
    id: "module-1234567890abcdef", name: "Tree Browser",
    purpose: "Browse specifications and source.",
    directory: "modules/tree-browser",
    source_files: [ "specs/alpha.md", "specs/beta.md", "test/tree.test.js",
      "src/tree.js", "guidance/tree.md" ], dependencies: []
  }] });
  const aDom = new JSDOM( fsTreePage( faTreeData( aModel,
    { aModules })), { runScripts: "dangerously" });
  const aDoc = aDom.window.document;
  aDoc.querySelector( "#tab-modules" ).click();
  aDoc.querySelector( ".module-button" ).click();

  let eMembers = aDoc.querySelector(
    '.module-artifact-category[data-module-kind="s"] .module-category-list'
  );
  let ePurposeDisclosure = eMembers.querySelector(
    '.module-navigation-heading[data-module-navigation-heading="Purpose"]'
  );
  assert.ok( ePurposeDisclosure );
  let ePurposeToggle = ePurposeDisclosure.querySelector(
    ":scope > .module-disclosure-toggle"
  );
  assert.strictEqual( ePurposeToggle.getAttribute( "aria-expanded" ), "false",
    "module heading groups start collapsed" );
  assert.deepStrictEqual(
    Array.from( eMembers.querySelectorAll(
      ":scope > .navigation-group > .module-navigation-heading > .module-source-link"
    ), ( eButton ) => eButton.textContent ),
    [ "Purpose", "Alpha", "Beta" ]
  );
  assert.strictEqual( eMembers.querySelectorAll(
    '.module-source-link[data-module-heading="Purpose"]'
  ).length, 1, "matching headings from separate files share one group" );
  let eSpecsCategory = eMembers.closest( ".module-artifact-category" );
  eSpecsCategory.querySelector( "summary" ).click();
  assert.strictEqual( eSpecsCategory.open, true,
    "the Specs group is open before heading navigation" );
  ePurposeDisclosure.querySelector( ".module-source-link" ).click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "specs/alpha.md", "clicking a heading opens its source file" );
  eMembers = aDoc.querySelector(
    '.module-artifact-category[data-module-kind="s"] .module-category-list'
  );
  eSpecsCategory = eMembers.closest( ".module-artifact-category" );
  ePurposeDisclosure = eMembers.querySelector(
    '.module-navigation-heading[data-module-navigation-heading="Purpose"]'
  );
  ePurposeToggle = ePurposeDisclosure.querySelector(
    ":scope > .module-disclosure-toggle"
  );
  assert.strictEqual( eSpecsCategory.open, true,
    "heading navigation keeps the Specs category open" );
  assert.strictEqual( ePurposeToggle.getAttribute( "aria-expanded" ), "true",
    "clicking the heading label expands its descendants" );
  assert.strictEqual( ePurposeDisclosure.querySelector(
    ":scope > .module-disclosure-children"
  ).hidden, false, "the heading's nested headings become visible" );
  let ePurpose = Array.from( eMembers.querySelectorAll( ".navigation-group" ))
    .find(( eItem ) => eItem.querySelector(
      ":scope > .module-navigation-heading > .module-source-link"
    )?.textContent === "Purpose" );
  const eAlphaDisclosure = eMembers.querySelector(
    '.module-navigation-heading[data-module-navigation-heading="Alpha"]'
  );
  const eAlphaToggle = eAlphaDisclosure.querySelector(
    ":scope > .module-disclosure-toggle"
  );
  assert.strictEqual( eAlphaToggle.getAttribute( "aria-expanded" ), "false" );
  eAlphaToggle.click();
  assert.strictEqual( eAlphaToggle.getAttribute( "aria-expanded" ), "true" );
  assert.strictEqual( ePurposeToggle.getAttribute( "aria-expanded" ), "false",
    "opening a heading closes its same-level sibling" );
  ePurposeDisclosure = eMembers.querySelector(
    '.module-navigation-heading[data-module-navigation-heading="Purpose"]'
  );
  ePurposeToggle = ePurposeDisclosure.querySelector(
    ":scope > .module-disclosure-toggle"
  );
  ePurposeToggle.click();
  ePurpose = Array.from( eMembers.querySelectorAll( ".navigation-group" ))
    .find(( eItem ) => eItem.querySelector(
      ":scope > .module-navigation-heading > .module-source-link"
    )?.textContent === "Purpose" );
  assert.deepStrictEqual(
    Array.from( ePurpose.querySelectorAll( ".module-tag-chip" ),
      ( eTag ) => eTag.textContent ),
    [ "#s-aaaaaa", "#s-bbbbbb", "#s-aaabbb", "#s-bbbaaa" ]
  );
  assert.strictEqual( eMembers.querySelectorAll(
    '[data-module-heading="Details"]'
  ).length, 2, "same final headings under different parents remain separate" );

  const eNavigation = Array.from( ePurpose.querySelectorAll(
    ".module-source-link"
  )).find(( eHeading ) => eHeading.textContent === "Navigation" );
  const eNavigationDisclosure = eNavigation.parentElement;
  assert.strictEqual( eNavigationDisclosure.tagName, "DIV",
    "a lone heading has no collapse control" );
  assert.ok( eNavigationDisclosure.querySelector( ".module-members" ),
    "a lone heading keeps its descendants visible" );
  assert.strictEqual( eNavigation.getAttribute( "href" ),
    "#file=specs%2Falpha.md&line=3" );
  eNavigation.click();
  assert.strictEqual( aDoc.querySelector( "#source-title" ).textContent,
    "specs/alpha.md", "aggregated headings open their first source location" );
  const eSpecsAfterNavigation = aDoc.querySelector(
    '.module-artifact-category[data-module-kind="s"]'
  );
  assert.strictEqual( eSpecsAfterNavigation.open, true,
    "navigating to a heading keeps the Specs category expanded" );
  assert.strictEqual( eSpecsAfterNavigation.querySelector(
    '[data-module-navigation-heading="Purpose"] > .module-disclosure-toggle'
  ).getAttribute( "aria-expanded" ), "true",
  "the expanded heading ancestor is preserved after navigation" );
  assert.strictEqual( aDom.window.history.state.nAnchorLine, 3 );
  const ePurposeSpec = Array.from(
    eSpecsAfterNavigation.querySelectorAll( ".module-members button" )
  ).find(( eButton ) => eButton.textContent === "#s-aaaaaa" );
  assert.ok( ePurposeSpec );
  ePurposeSpec.click();
  const eSpecsAfterSpecSelection = aDoc.querySelector(
    '.module-artifact-category[data-module-kind="s"]'
  );
  assert.strictEqual( eSpecsAfterSpecSelection.open, true,
    "selecting a spec preserves the expanded Specs category" );
  assert.strictEqual( eSpecsAfterSpecSelection.querySelector(
    '[data-module-navigation-heading="Purpose"] > .module-disclosure-toggle'
  ).getAttribute( "aria-expanded" ), "true",
  "selecting a spec preserves its expanded heading ancestor" );
  aDom.window.close();

  const aFileModel = fModel();
  const aFileModules = faModulesFromAcceptedMap( aFileModel, { modules: [{
    id: "module-1234567890abcdef", name: "Tree Browser",
    purpose: "Browse specifications and source.",
    directory: "modules/tree-browser",
    source_files: [ "specs/tree.md", "test/tree.test.js", "src/tree.js" ],
    dependencies: []
  }] });
  const aFileTreeData = faTreeData( aFileModel, { aModules: aFileModules });
  const aFirstTestNode = aFileTreeData.vaNode.find(( aNode ) => (
    aNode.id === "tu:ut-1234ab"
  ));
  const aSecondTestNode = { ...aFirstTestNode, id: "tu:ut-3456bc",
    sKey: "ut-3456bc", sPath: "test/tree-extra.test.js",
    sSourcePath: "test/tree-extra.test.js", sLabel: "#ut-3456bc · Unit" };
  aFileTreeData.vaNode.push( aSecondTestNode );
  aFileTreeData.vaModule[ 0 ].implementation_groups[ 0 ].test_unit_ids.push(
    "#ut-3456bc"
  );
  const aFileDom = new JSDOM( fsTreePage( aFileTreeData ), {
    runScripts: "dangerously"
  });
  const eFileDoc = aFileDom.window.document;
  eFileDoc.querySelector( "#tab-modules" ).click();
  eFileDoc.querySelector( ".module-button" ).click();
  const vaTestFileDisclosure = eFileDoc.querySelectorAll(
    '.module-artifact-category[data-module-kind="t"] '
      + ".module-artifact-file-disclosure"
  );
  assert.strictEqual( vaTestFileDisclosure.length, 2 );
  const vaTestFileToggles = Array.from( vaTestFileDisclosure, ( eDisclosure ) => (
    eDisclosure.querySelector( ":scope > .module-disclosure-toggle" )
  ));
  assert.ok( vaTestFileToggles.every(( eToggle ) => (
    eToggle.getAttribute( "aria-expanded" ) === "false"
  )), "multiple test files start collapsed" );
  vaTestFileToggles[ 0 ].click();
  assert.strictEqual( vaTestFileToggles[ 0 ].getAttribute( "aria-expanded" ), "true" );
  vaTestFileToggles[ 1 ].click();
  assert.strictEqual( vaTestFileToggles[ 1 ].getAttribute( "aria-expanded" ), "true" );
  assert.strictEqual( vaTestFileToggles[ 0 ].getAttribute( "aria-expanded" ), "false",
    "opening a file closes its same-level sibling" );
  assert.strictEqual( vaTestFileDisclosure[ 1 ].querySelector(
    ".module-artifact-file-content"
  ).hidden, false );
  const eCodeFile = eFileDoc.querySelector(
    '.module-artifact-category[data-module-kind="c"] '
      + ".module-artifact-file-disclosure"
  );
  assert.ok( eCodeFile );
  assert.strictEqual( eCodeFile.tagName, "DIV",
    "a lone implementation file has no collapse control" );
  assert.strictEqual( eCodeFile.querySelector( ".module-source-link" )
    .getAttribute( "href" ), "#file=src%2Ftree.js" );
  assert.ok( vaTestFileDisclosure[ 0 ].querySelector(
    ".module-artifact-tags"
  ));
  assert.match( vaTestFileDisclosure[ 0 ].querySelector(
    ".module-source-link"
  ).getAttribute( "href" ), /^#file=test%2Ftree(?:-extra)?\.test\.js$/ );
  aFileDom.window.close();
});

// @proves s-wtqhwy
// @proves s-1rxs4t
// @proves s-hjhnid
// @proves s-4z6n2a
/* {#ut-z4379b} */ test( "tree output is self-contained and does not execute source text", () => {
  const sEvil = "</script><img id=\"injected\" src=\"x\" onerror=\"window.pwned=true\">";
  const sHtml = fsTreePage( faTreeData( fModel( sEvil )));
  assert.doesNotMatch( sHtml, /<script\\s+src=/i );
  assert.doesNotMatch( sHtml, /<link[^>]+href=[\"']https?:/i );
  assert.ok( sHtml.includes( "<style>" ));
  assert.ok( sHtml.includes(
    '.module-caret::before,.module-disclosure-toggle::before,'
      + '.module-artifact-category-title::before { content:""; display:block; '
      + 'width:0; height:0; border-top:.28rem solid transparent; '
      + 'border-bottom:.28rem solid transparent; '
      + 'border-left:.42rem solid var(--accent); transform-origin:35% 50%; '
      + 'transition:transform .12s ease; }'
  ), "all accordion indicators use one equal-size right-pointing triangle" );
  assert.ok( sHtml.includes(
    '.module-button[aria-expanded="true"] .module-caret::before,'
      + '.module-disclosure-toggle[aria-expanded="true"]::before,'
      + '.module-artifact-category[open] > '
      + '.module-artifact-category-title::before { transform:rotate(90deg); }'
  ), "expanded accordions rotate the same triangle downward" );
  assert.match( sHtml,
    /\.module-caret::before,\.module-disclosure-toggle::before,\.module-artifact-category-title::before/ );
  assert.match( sHtml,
    /\.module-button,\.module-artifact-category-title,\.module-source-link \{ color:var\(--text\); font:600 1rem\/1\.5 system-ui,-apple-system,sans-serif; text-decoration:none; \}/ );
  assert.doesNotMatch( sHtml,
    /\.module-artifact-file-disclosure:not\(details\) > \.module-source-link/ );
  const aDom = new JSDOM( sHtml, { runScripts: "dangerously" });
  assert.strictEqual( aDom.window.document.querySelector( "#injected" ), null );
  assert.notStrictEqual( aDom.window.pwned, true );
  aDom.window.close();
});
