"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  fsDirTree, fsHashOf, faRun, fsDiagnostics, fvsSection, fsText, fRemoveFixtures
} = require( "../../../test/link-propose-fixture.js" );
const { faModel } = require( "../../project-index/scripts/relationship-index.js" );
const { LinkWriter } = require( "../scripts/link-propose-apply.js" );
const { fvaResolvedCodeReference } = require(
  "../../../test/implementation-reference-test-api.js"
);
const { fsSha1 } = require( "../scripts/spec-coverage-collect.js" );

const sSpecAlpha = [
  "# Alpha", "", "## Sums", "",
  "* {#s-aaaaa1} Alpha adds with `fzSum`.",
  "* {#s-aaaaa2} Alpha doubles.",
  "* {#s-aaaaa3} Alpha halves.", "", "## Terms", "",
  "* {#d-ddddd1} **Sum** — two numbers added.", ""
].join( "\n" );

const sSpecBeta = [
  "# Beta", "", "## Rules", "",
  "* {#s-ccccc1} Beta counts.",
  "* {#s-dupdup} One place.",
  "* {#s-dupdup} Another place.", ""
].join( "\n" );

const fsTestProving = ( sId, sBody ) => [
  "// @proves @@" + sId,
  "test( \"" + sId + "\", () => {",
  "  " + sBody,
  "});", ""
].join( "\n" );

const aasFileBase = {
  "specs/alpha.md": sSpecAlpha,
  "specs/beta.md": sSpecBeta,
  "src/sum.js": "\"use strict\";\nmodule.exports = 1;\n",
  "src/doc.js": [
    "// @implements @@s-aaaaa2",
    "// @tested-by test/two.test.js",
    "\"use strict\";", "module.exports = 2;", ""
  ].join( "\n" ),
  "src/stale.js": "// @implements s-aaaaa3@0000000\nmodule.exports = 4;\n",
  "src/page.css": ".a { color: red; }\n",
  "src/page.html": "<!DOCTYPE html>\n<p>hi</p>\n",
  "src/charset.css": "@charset \"utf-8\";\n.b { color: blue; }\n",
  "src/bang.js": "#!/usr/bin/env node\nmodule.exports = 3;\n",
  "src/beta.js": "// @implements @@s-ccccc1\nmodule.exports = 5;\n",
  "test/one.test.js": fsTestProving(
    "s-aaaaa1", "require( \"../src/sum.js\" );"
  ),
  "test/two.test.js": fsTestProving( "s-aaaaa2", "expect( 2 ).toBe( 2 );" ),
  "test/three.test.js": fsTestProving( "s-aaaaa3", "expect( 3 ).toBe( 3 );" ),
  "test/beta.test.js": fsTestProving( "s-ccccc1", "expect( 4 ).toBe( 4 );" )
};

const fsHash = ( sId ) => fsHashOf( aasFileBase, sId );
const fsLegacyRefFor = ( sId ) => sId + "@" + fsHash( sId );
const fvsBad = ( sDir ) => fvsSection(
  fsDiagnostics( sDir, []), "malformed, unresolved or stale code references"
);

afterAll( fRemoveFixtures );

// @proves s-cba223
// @proves s-7rz4pu
// @proves s-6bjsoh
/* {#ut-hbm18v} */ test( "link-propose — adds a stable test-unit link only to the measured "
  + "implementation group and leaves another region uncovered", () => {
  const sSource = [
    "const nBefore = 1;",
    "// @implements @@s-aaaaa1",
    "function fzCovered(){ return nBefore; }",
    "// @implements @@s-aaaaa1",
    "function fzOther(){ return 9; }",
    ""
  ].join( "\n" );
  const sMeasured = sSource.replace( /@@(s-a{5}1)/g, ( s, sId ) => (
    fsLegacyRefFor( sId )
  ));
  const sTest = [
    "// @proves @@s-aaaaa1",
    '/* {#ut-111111} */ test( "covered", () => { expect( 1 ).toBe( 1 ); });',
    ""
  ].join( "\n" );
  const sDir = fsDirTree({
    ...aasFileBase,
    "src/regions.js": sSource,
    "test/regions.test.js": sTest
  });
  const sPathMeasure = path.join(
    sDir, "tmp", "spec-coverage", "measurement.json"
  );
  fs.mkdirSync( path.dirname( sPathMeasure ), { recursive: true });
  fs.writeFileSync( sPathMeasure, JSON.stringify({
    nSchema: 1,
    sGranularity: "test",
    vaUnit: [
      { sPathTest: "test/regions.test.js", sName: null, vnLineFrame: []},
      { sPathTest: "test/regions.test.js", sName: "covered",
        vnLineFrame: [ 2 ]}
    ],
    aFile: {
      "src/regions.js": { sHash: fsSha1( sMeasured ) }
    },
    vaRegion: [
      { sPath: "src/regions.js", nFirst: 3, nLast: 3, vnUnit: [ 1 ]},
      { sPath: "src/regions.js", nFirst: 5, nLast: 5, vnUnit: []}
    ]
  }));
  const aRun = faRun( sDir, [ "--tested-by" ]);
  expect( aRun.z ).toBe( 0 );
  expect( aRun.sOut.replace( /\n$/, "" ).split( "\n" )).toEqual([
    "src/regions.js:3  + @tested-by #ut-111111",
    "Applied: 0 added, 0 re-stamped, 1 tested-by, 0 skipped, 0 refused"
  ]);
  expect( fsText( sDir, "src/regions.js" )).toBe([
    "const nBefore = 1;",
    "// @implements " + fsLegacyRefFor( "s-aaaaa1" ),
    "// @tested-by #ut-111111",
    "function fzCovered(){ return nBefore; }",
    "// @implements " + fsLegacyRefFor( "s-aaaaa1" ),
    "function fzOther(){ return 9; }", ""
  ].join( "\n" ));
  expect( fvsBad( sDir ).filter(( sLine ) => sLine.includes( "src/regions.js" )))
    .toEqual([]);
  expect( fvsSection(
    fsDiagnostics( sDir, []), "implementation regions without a unit-test link"
  ).some(( sLine ) => sLine.includes( "src/regions.js" ))).toBe( true );
});

// @proves s-gbgn3f
/* {#ut-34bfvg} */ test( "link-propose — a proposal run's output is a well formed confirm "
  + "file", () => {
  const sDir = fsDirTree( aasFileBase );
  const sProposal = faRun( sDir, []).sOut;
  fs.writeFileSync( path.join( sDir, "confirm.txt" ), sProposal );
  const aUnjudged = faRun( sDir, [ "--apply", "confirm.txt" ]);
  expect( aUnjudged.z ).toBe( 0 );
  expect( aUnjudged.sOut )
    .toBe( "Applied: 0 added, 0 re-stamped, 0 tested-by, 0 skipped, 0 refused\n" );
  fs.writeFileSync(
    path.join( sDir, "confirm.txt" ), sProposal.replace( /^\? /m, "y " )
  );
  const aJudged = faRun( sDir, [ "--apply", "confirm.txt" ]);
  expect( aJudged.z ).toBe( 0 );
  expect( aJudged.sOut ).toMatch( /Applied: 1 added/ );
});

// @proves s-d8a5fe
/* {#ut-bx5cbp} */ test( "link-propose — refuses a write whose edited reference does not resolve",
  () => {
    const sDir = fsDirTree( aasFileBase );
    const sSource = fs.readFileSync( path.join( sDir, "src/sum.js" ), "utf8" );
    const aModel = faModel({
      vaSpec: [{ sPath: "specs/alpha.md", sText: fs.readFileSync(
        path.join( sDir, "specs/alpha.md" ), "utf8"
      ) }],
      vaTest: [],
      vaCiter: [{ sPath: "src/sum.js", sText: sSource }]
    });
    const writer = new LinkWriter({
      sDirRoot: sDir,
      aModel,
      asTextForPath: new Map([[ "src/sum.js", sSource ]]),
      asPathImpl: new Set([ "src/sum.js" ]),
      evidence: { fbTouches: () => true },
      fvaCodeReferenceResolved: fvaResolvedCodeReference
    });

    const sCurrentHash = fsHash( "s-aaaaa1" );
    const sEditedHash = sCurrentHash === "0000000" ? "1111111" : "0000000";
    const sEditedTarget = "s-aaaaa1@" + sEditedHash;
    expect( writer.fsReasonForPlan({
      sPath: "src/sum.js",
      sText: sSource,
      vaRef: [],
      vaRestamp: [],
      vsTargetImpl: [],
      vsTargetTest: []
    }, {
      sText: "// @implements " + sEditedTarget + "\n" + sSource,
      vaChange: [{
        nLine: 1,
        sKind: "implements",
        sTarget: sEditedTarget,
        sOut: "+ @implements " + sEditedTarget
      }]
    })).toBe( "would not resolve" );
  }
);
