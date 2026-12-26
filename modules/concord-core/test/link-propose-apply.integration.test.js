"use strict";

const fs = require( "fs" );
const path = require( "path" );
const {
  fsDirTree, fsHashOf, faRun, fsDiagnostics, fvsSection, fsText, faSnapshot,
  fRemoveFixtures
} = require( "../../../test/link-propose-fixture.js" );
const { faModel } = require( "../../project-index/scripts/relationship-index.js" );
const { LinkWriter } = require( "../scripts/link-propose-apply.js" );
const { fvaResolvedCodeReference } = require(
  "../../../test/implementation-reference-test-api.js"
);
const { fsSha1 } = require( "../scripts/spec-coverage-collect.js" );

const sSpecAlpha = [
  "# Alpha",
  "",
  "## Sums",
  "",
  "* {#s-aaaaa1} Alpha adds with `fzSum`.",
  "* {#s-aaaaa2} Alpha doubles.",
  "* {#s-aaaaa3} Alpha halves.",
  "",
  "## Terms",
  "",
  "* {#d-ddddd1} **Sum** — two numbers added.",
  ""
].join( "\n" );

const sSpecBeta = [
  "# Beta",
  "",
  "## Rules",
  "",
  "* {#s-ccccc1} Beta counts.",
  "* {#s-dupdup} One place.",
  "* {#s-dupdup} Another place.",
  ""
].join( "\n" );

const fsTestProving = ( sId, sBody ) => [
  "// @proves @@" + sId,
  "test( \"" + sId + "\", () => {",
  "  " + sBody,
  "});",
  ""
].join( "\n" );

const aasFileBase = {
  "specs/alpha.md": sSpecAlpha,
  "specs/beta.md": sSpecBeta,
  "src/sum.js": "\"use strict\";\nmodule.exports = 1;\n",
  "src/doc.js": [
    "// @implements @@s-aaaaa2",
    "// @tested-by test/two.test.js",
    "\"use strict\";",
    "module.exports = 2;",
    ""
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

const fsRefFor = ( sId ) => sId;
const fsLegacyRefFor = ( sId ) => sId + "@" + fsHash( sId );
const fsConfirmFor = ( sId ) => sId + " hash=" + fsHash( sId );

const fsDirConfirm = ( vsLine, aasExtra ) => {
  const sDir = fsDirTree({ ...aasFileBase, ...( aasExtra || {}) });
  fs.writeFileSync( path.join( sDir, "confirm.txt" ), vsLine.join( "\n" ));
  return sDir;
};

const faApply = ( vsLine, aasExtra ) => {
  const sDir = fsDirConfirm( vsLine, aasExtra );
  return { sDir, ...faRun( sDir, [ "--apply", "confirm.txt" ]) };
};

const fvsOut = ( aRun ) => aRun.sOut.replace( /\n$/, "" ).split( "\n" );

const fvsBad = ( sDir ) => fvsSection(
  fsDiagnostics( sDir, []), "malformed, unresolved or stale code references"
);

const fvsUnlinked = ( sDir ) => fvsSection(
  fsDiagnostics( sDir, []), "statements with no implementation link"
).map(( sLine ) => sLine.split( /\s+/ )[ 1 ]);

afterAll( fRemoveFixtures );

// @proves s-yua8vz
// @proves s-68w9rn
// @proves s-7rz4pu
// @proves s-mk2wj9
/* {#it-s23ouz} */ test( "link-propose — legacy references stay unchanged while additions report post-edit "
  + "lines across insertion points", () => {
  const sSource = [
    "#!/usr/bin/env node",
    "// @implements s-aaaaa1@0000000",
    "const fzFirst = 1;",
    "// @implements s-aaaaa2@0000000",
    "const fzSecond = 2;",
    ""
  ].join( "\n" );
  const sDir = fsDirTree({ ...aasFileBase, "src/mixed.js": sSource });
  const writer = new LinkWriter({
    sDirRoot: sDir,
    aModel: null,
    asTextForPath: new Map(),
    asPathImpl: new Set(),
    evidence: {},
    fvaCodeReferenceResolved: fvaResolvedCodeReference
  });
  jest.spyOn( writer, "fsReasonForPlan" ).mockReturnValue( null );
  expect( writer.fbWritePlan({
    sPath: "src/mixed.js",
    sText: sSource,
    vaRef: [{ bFileWide: true, nLine: 2 }],
    vaRestamp: [
      { nLine: 2, sId: "s-aaaaa1", sHashOld: "0000000", sHashNew: "1111111" },
      { nLine: 4, sId: "s-aaaaa2", sHashOld: "0000000", sHashNew: "2222222" }
    ],
    vsTargetImpl: [ "s-aaaaa3", "s-aaaaa4" ],
    vaTestAdd: [
      { nInsert: 1, sKind: "tested-by", sTarget: "#ut-111111" },
      { nInsert: 4, sKind: "tested-by", sTarget: "#ut-222222" },
      { nInsert: 4, sKind: "tested-by", sTarget: "#ut-333333" }
    ],
    vaTestSkip: [{ nInsert: 5, sTarget: "#ut-444444" }]
  }, () => { throw new Error( "unexpected refusal" ); })).toBe( true );
  expect( fsText( sDir, "src/mixed.js" )).toBe([
    "#!/usr/bin/env node",
    "// @tested-by #ut-111111",
    "// @implements s-aaaaa1@0000000",
    "// @implements s-aaaaa3",
    "// @implements s-aaaaa4",
    "const fzFirst = 1;",
    "// @implements s-aaaaa2@0000000",
    "// @tested-by #ut-222222",
    "// @tested-by #ut-333333",
    "const fzSecond = 2;",
    ""
  ].join( "\n" ));
  expect( fvsOut({ sOut: writer.fsReport() })).toEqual([
    "src/mixed.js:2  + @tested-by #ut-111111",
    "src/mixed.js:4  + @implements s-aaaaa3",
    "src/mixed.js:5  + @implements s-aaaaa4",
    "src/mixed.js:8  + @tested-by #ut-222222",
    "src/mixed.js:9  + @tested-by #ut-333333",
    "src/mixed.js:11  skipped @tested-by #ut-444444  cannot express measured region without widening",
    "Applied: 2 added, 0 re-stamped, 3 tested-by, 1 skipped, 0 refused"
  ]);
});

// @proves s-rzukyl
/* {#it-flx5wt} */ test( "link-propose — a measured test is not due when its proof "
  + "does not include the implementation statement", () => {
  const sSource = [
    "// @implements " + fsLegacyRefFor( "s-aaaaa1" ),
    "function fzCovered(){ return 1; }",
    ""
  ].join( "\n" );
  const sTest = [
    "// @proves " + fsRefFor( "s-aaaaa2" ),
    '/* {#it-111111} */ test( "unrelated proof", () => {',
    "  expect( 1 ).toBe( 1 );",
    "});",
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
      { sPathTest: "test/regions.test.js", sName: "unrelated proof",
        vnLineFrame: [ 3 ]}
    ],
    aFile: { "src/regions.js": { sHash: fsSha1( sSource ) } },
    vaRegion: [{ sPath: "src/regions.js", nFirst: 2, nLast: 2, vnUnit: [ 1 ]}]
  }));
  const aRun = faRun( sDir, [ "--tested-by" ]);
  expect( aRun.z ).toBe( 0 );
  expect( fvsOut( aRun )).toEqual([
    "Applied: 0 added, 0 re-stamped, 0 tested-by, 0 skipped, 0 refused"
  ]);
  expect( fsText( sDir, "src/regions.js" )).toBe( sSource );
});

// @proves s-6ch142
/* {#it-oou1ck} */ test( "link-propose — an existing resolving test-unit link is "
  + "not added again", () => {
  const sSource = [
    "// @implements " + fsLegacyRefFor( "s-aaaaa1" ),
    "// @tested-by #ut-111111",
    "function fzCovered(){ return 1; }",
    ""
  ].join( "\n" );
  const sTest = [
    "// @proves " + fsRefFor( "s-aaaaa1" ),
    '/* {#ut-111111} */ test( "covered", () => {',
    "  expect( 1 ).toBe( 1 );",
    "});",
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
        vnLineFrame: [ 3 ]}
    ],
    aFile: { "src/regions.js": { sHash: fsSha1( sSource ) } },
    vaRegion: [{ sPath: "src/regions.js", nFirst: 3, nLast: 3, vnUnit: [ 1 ]}]
  }));
  const aRun = faRun( sDir, [ "--tested-by" ]);
  expect( aRun.z ).toBe( 0 );
  expect( fvsOut( aRun )).toEqual([
    "Applied: 0 added, 0 re-stamped, 0 tested-by, 0 skipped, 0 refused"
  ]);
  expect( fsText( sDir, "src/regions.js" )).toBe( sSource );
});

// @proves s-b2wi6l
/* {#it-8rmper} */ test( "link-propose — --tested-by refuses a source changed after "
  + "the map was read", () => {
  const sSource = [
    "// @implements " + fsRefFor( "s-aaaaa1" ),
    "function fzCovered(){ return 1; }",
    ""
  ].join( "\n" );
  const sTest = [
    "// @proves " + fsRefFor( "s-aaaaa1" ),
    '/* {#ut-111111} */ test( "covered", () => {',
    "  expect( 1 ).toBe( 1 );",
    "});",
    ""
  ].join( "\n" );
  const sDir = fsDirTree({
    ...aasFileBase,
    "src/regions.js": sSource,
    "test/regions.test.js": sTest
  });
  const aModel = faModel({
    vaSpec: [{ sPath: "specs/alpha.md", sText: sSpecAlpha }],
    vaTest: [{ sPath: "test/regions.test.js", sText: sTest }],
    vaCiter: [{ sPath: "src/regions.js", sText: sSource }]
  });
  const aTestExecution = {
    aMeasurement: {
      vaRegion: [{ sPath: "src/regions.js", nFirst: 2, nLast: 2, vnUnit: [ 1 ]}]
    },
    aasLineForId: new Map([[ "ut-111111", new Map([
      [ "src/regions.js", new Set([ 2 ]) ]
    ]) ]]),
    aasProofForId: new Map([[ "ut-111111", new Set([ "s-aaaaa1" ]) ]])
  };
  const writer = new LinkWriter({
    sDirRoot: sDir,
    aModel,
    asTextForPath: new Map([[ "src/regions.js", sSource ]]),
    asPathImpl: new Set([ "src/regions.js" ]),
    evidence: { aTestExecution },
    fvaCodeReferenceResolved: fvaResolvedCodeReference
  });
  const sChanged = sSource + "// another writer\n";
  fs.writeFileSync( path.join( sDir, "src", "regions.js" ), sChanged );
  writer.fTestedBy([ "src/regions.js" ]);
  expect( writer.vsOut ).toEqual([
    "src/regions.js  refused: changed during run"
  ]);
  expect( writer.acCount.refused ).toBe( 1 );
  expect( fsText( sDir, "src/regions.js" )).toBe( sChanged );
  expect( writer.fsReport()).toContain(
    "Applied: 0 added, 0 re-stamped, 0 tested-by, 0 skipped, 1 refused"
  );
});

// @proves s-5eou7w
// @proves s-ck7s5x
// @proves s-i3n7xx
// @proves s-7rz4pu
// @proves s-3smw7c
// @proves s-68w9rn
/* {#it-67yo0k} */ test( "link-propose — --apply adds a confirmed implementation reference "
  + "at the header and reports the change", () => {
  const aRun = faApply([ "y " + fsConfirmFor( "s-aaaaa1" ) + " src/sum.js" ]);
  expect( aRun.z ).toBe( 0 );
  expect( fvsOut( aRun )).toEqual([
    "src/sum.js:1  + @implements " + fsRefFor( "s-aaaaa1" ),
    "Applied: 1 added, 0 re-stamped, 0 tested-by, 0 skipped, 0 refused"
  ]);
  expect( fsText( aRun.sDir, "src/sum.js" )).toBe( [
    "// @implements " + fsRefFor( "s-aaaaa1" ),
    "\"use strict\";",
    "module.exports = 1;",
    ""
  ].join( "\n" ));
});

// @proves s-6ch142
// @proves s-aok5ze
/* {#it-2boz62} */ test( "link-propose — refuses to claim a discontiguous measured test "
  + "region across an uncovered executable gap", () => {
  const sSource = [
    "// @implements @@s-aaaaa1",
    "const fzFirst = () => 1;",
    "const fzGap = () => 2;",
    "const fzLast = () => 3;",
    ""
  ].join( "\n" );
  const sMeasured = sSource.replace( /@@(s-a{5}1)/g, ( s, sId ) => (
    fsLegacyRefFor( sId )
  ));
  const sTest = [
    "// @proves @@s-aaaaa1",
    '/* {#ut-111111} */ test( "first", () => { expect( 1 ).toBe( 1 ); });',
    "// @proves @@s-aaaaa1",
    '/* {#ut-222222} */ test( "last", () => { expect( 3 ).toBe( 3 ); });',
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
      { sPathTest: "test/regions.test.js", sName: "first",
        vnLineFrame: [ 2 ]},
      { sPathTest: "test/regions.test.js", sName: "last",
        vnLineFrame: [ 4 ]}
    ],
    aFile: {
      "src/regions.js": { sHash: fsSha1( sMeasured ) }
    },
    vaRegion: [
      { sPath: "src/regions.js", nFirst: 2, nLast: 2, vnUnit: [ 1 ]},
      { sPath: "src/regions.js", nFirst: 3, nLast: 3, vnUnit: []},
      { sPath: "src/regions.js", nFirst: 4, nLast: 4, vnUnit: [ 2 ]}
    ]
  }));
  const aRun = faRun( sDir, [ "--tested-by" ]);
  const sAfter = fsText( sDir, "src/regions.js" );
  expect( sAfter ).toBe( sSource.replace( /@@(s-a{5}1)/g, (
    s, sId
  ) => fsLegacyRefFor( sId )));
  expect( fvsOut( aRun )).toEqual([
    "src/regions.js:2  skipped @tested-by #ut-111111  cannot express measured region without widening",
    "src/regions.js:2  skipped @tested-by #ut-222222  cannot express measured region without widening",
    "Applied: 0 added, 0 re-stamped, 0 tested-by, 2 skipped, 0 refused"
  ]);
  expect( sAfter ).not.toContain( "@tested-by" );
  const sMap = fsDiagnostics( sDir, []);
  expect( fvsBad( sDir ).filter(( sLine ) => sLine.includes( "src/regions.js" )))
    .toEqual([]);
  expect( fvsSection(
    sMap, "implementation regions without a unit-test link"
  ).some(( sLine ) => sLine.includes( "src/regions.js" ))).toBe( true );
});

// @proves s-68w9rn
// @proves s-aok5ze
// @proves s-6ch142
/* {#it-oupsqc} */ test( "link-propose — added lines follow the last reference already in the "
  + "header, and no test-unit link is inferred without measurement", () => {
  const aRun = faApply([ "y " + fsConfirmFor( "s-aaaaa1" ) + " src/doc.js" ]);
  expect( fvsOut( aRun )).toEqual([
    "src/doc.js:3  + @implements " + fsRefFor( "s-aaaaa1" ),
    "Applied: 1 added, 0 re-stamped, 0 tested-by, 0 skipped, 0 refused"
  ]);
  expect( fsText( aRun.sDir, "src/doc.js" ).split( "\n" ).slice( 0, 5 ))
    .toEqual([
      "// @implements " + fsLegacyRefFor( "s-aaaaa2" ),
      "// @tested-by test/two.test.js",
      "// @implements " + fsRefFor( "s-aaaaa1" ),
      "\"use strict\";",
      "module.exports = 2;"
    ]);
  const aSum = faApply([ "y " + fsConfirmFor( "s-aaaaa1" ) + " src/sum.js" ]);
  expect( aSum.sOut ).not.toContain( "unverified" );
});

// @proves s-yua8vz
// @proves s-b5n1yc
// @proves s-mk2wj9
/* {#it-c6ncdb} */ test( "link-propose — a legacy stamped reference stays unchanged and adds no duplicate", () => {
  const aRun = faApply([ "y " + fsConfirmFor( "s-aaaaa3" ) + " src/stale.js" ]);
  expect( aRun.z ).toBe( 0 );
  expect( fvsOut( aRun )).toEqual([
    "Applied: 0 added, 0 re-stamped, 0 tested-by, 0 skipped, 0 refused"
  ]);
  expect( fsText( aRun.sDir, "src/stale.js" )).toBe( [
    "// @implements s-aaaaa3@0000000",
    "module.exports = 4;",
    ""
  ].join( "\n" ));
});

// @proves s-7rz4pu
// @proves s-mk2wj9
/* {#it-9fabtn} */ test( "link-propose — reports both post-insertion line locations and preserves "
  + "the file's CRLF bytes", () => {
  const sSource = [
    "#!/usr/bin/env node",
    "const fzValue = 4;",
    ""
  ].join( "\r\n" );
  const sTest = [
    "// @proves @@s-aaaaa1",
    '/* {#ut-111111} */ test( "covered", () => { expect( 1 ).toBe( 1 ); });',
    ""
  ].join( "\n" );
  const sDir = fsDirTree({
    ...aasFileBase,
    "src/stale.js": sSource,
    "test/crlf.test.js": sTest
  });
  const sPathMeasure = path.join(
    sDir, "tmp", "spec-coverage", "measurement.json"
  );
  fs.mkdirSync( path.dirname( sPathMeasure ), { recursive: true });
  fs.writeFileSync( sPathMeasure, JSON.stringify({
    nSchema: 1,
    sGranularity: "test",
    vaUnit: [
      { sPathTest: "test/crlf.test.js", sName: null, vnLineFrame: []},
      { sPathTest: "test/crlf.test.js", sName: "covered", vnLineFrame: [ 2 ]}
    ],
    aFile: { "src/stale.js": { sHash: fsSha1( sSource ) } },
    vaRegion: [{
      sPath: "src/stale.js", nFirst: 2, nLast: 2, vnUnit: [ 1 ]
    }]
  }));
  fs.writeFileSync( path.join( sDir, "confirm.txt" ),
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/stale.js\n"
  );
  const aRun = faRun( sDir, [ "--apply", "confirm.txt" ]);
  expect( fvsOut( aRun )).toEqual([
    "src/stale.js:2  + @implements " + fsRefFor( "s-aaaaa1" ),
    "src/stale.js:3  + @tested-by #ut-111111",
    "Applied: 1 added, 0 re-stamped, 1 tested-by, 0 skipped, 0 refused"
  ]);
  const sExpected = [
    "#!/usr/bin/env node",
    "// @implements " + fsRefFor( "s-aaaaa1" ),
    "// @tested-by #ut-111111",
    "const fzValue = 4;",
    ""
  ].join( "\r\n" );
  expect( Buffer.from( fsText( sDir, "src/stale.js" )))
    .toEqual( Buffer.from( sExpected ));
});

// @proves s-yua8vz
// @proves s-cgc0vb
/* {#it-a2abt2} */ test( "link-propose — a link the file already holds writes nothing, and a "
  + "repeated y line is applied once", () => {
  const aHeld = faApply([ "y " + fsConfirmFor( "s-aaaaa2" ) + " src/doc.js" ]);
  expect( aHeld.z ).toBe( 0 );
  expect( fvsOut( aHeld )).toEqual([
    "Applied: 0 added, 0 re-stamped, 0 tested-by, 0 skipped, 0 refused"
  ]);
  expect( fsText( aHeld.sDir, "src/doc.js" ))
    .toBe( faSnapshot( fsDirTree( aasFileBase ))[ "src/doc.js" ]);
  const sLine = "y " + fsConfirmFor( "s-aaaaa1" ) + " src/sum.js";
  const aTwice = faApply([ sLine, sLine, "y  " + fsConfirmFor( "s-aaaaa1" )
    + "   ./src/sum.js" ]);
  expect( fvsOut( aTwice ).slice( -1 )).toEqual([
    "Applied: 1 added, 0 re-stamped, 0 tested-by, 0 skipped, 0 refused"
  ]);
  expect( fsText( aTwice.sDir, "src/sum.js" ).split( "@implements" ))
    .toHaveLength( 2 );
});

// @proves s-cba223
// @proves s-6901e1
// @proves s-d8a5fe
/* {#it-02tmo6} */ test( "link-propose — each added line is a directive comment of the file's "
  + "language that the local checker reads as a resolving reference", () => {
  const aRun = faApply([
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/page.css",
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/page.html",
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/sum.js",
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/run.sh",
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/app.rs"
  ], {
    "src/run.sh": "#!/usr/bin/env bash\necho ready\n",
    "src/app.rs": "fn main() { println!(\"ready\"); }\n"
  });
  expect( aRun.z ).toBe( 0 );
  expect( fsText( aRun.sDir, "src/page.css" ).split( "\n" )[ 0 ])
    .toBe( "/* @implements " + fsRefFor( "s-aaaaa1" ) + " */" );
  expect( fsText( aRun.sDir, "src/page.html" ).split( "\n" ).slice( 0, 3 ))
    .toEqual([
      "<!-- @implements " + fsRefFor( "s-aaaaa1" ) + " -->",
      "<!DOCTYPE html>",
      "<p>hi</p>"
    ]);
  expect( fsText( aRun.sDir, "src/run.sh" )).toBe(
    "#!/usr/bin/env bash\n# @implements " + fsRefFor( "s-aaaaa1" )
    + "\necho ready\n"
  );
  expect( fsText( aRun.sDir, "src/app.rs" ).split( "\n" )[ 0 ])
    .toBe( "// @implements " + fsRefFor( "s-aaaaa1" ));
  expect( fvsBad( aRun.sDir ).filter(( s ) => (
    /^src\/(?:page|sum|run|app)/.test( s )
  )))
    .toEqual([]);
  expect( fvsBad( aRun.sDir )).toHaveLength( 1 );
  expect( fvsUnlinked( aRun.sDir )).not.toContain( "s-aaaaa1" );
  const vsNoTest = fvsSection(
    fsDiagnostics( aRun.sDir, []), "implementation files with no test link"
  );
  [ "src/page.css", "src/page.html", "src/sum.js", "src/run.sh", "src/app.rs" ]
    .forEach(( sPath ) => (
    expect( vsNoTest ).toContain( sPath )
    ));
});

// @proves s-mfht72
// @proves s-97oh4r
/* {#it-uuiowa} */ test( "link-propose — JavaScript and CSS files accept links after a shebang, "
  + "while a stylesheet opening with @charset has no header place", () => {
  const sBangCss = "#!/usr/bin/env node\n.a { color: red; }\n";
  const aRun = faApply([
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/bang.js",
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/bang.css",
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/charset.css"
  ], { "src/bang.css": sBangCss });
  expect( aRun.z ).toBe( 1 );
  expect( fvsOut( aRun )).toEqual([
    "src/bang.css:2  + @implements " + fsRefFor( "s-aaaaa1" ),
    "src/bang.js:2  + @implements " + fsRefFor( "s-aaaaa1" ),
    "confirm.txt:3  refused: no header place",
    "Applied: 2 added, 0 re-stamped, 0 tested-by, 0 skipped, 1 refused"
  ]);
  expect( fsText( aRun.sDir, "src/bang.css" )).toContain(
    "@implements " + fsRefFor( "s-aaaaa1" )
  );
  expect( fsText( aRun.sDir, "src/bang.js" ).split( "\n" )[ 0 ])
    .toBe( "#!/usr/bin/env node" );
  expect( fsText( aRun.sDir, "src/charset.css" ))
    .toBe( aasFileBase[ "src/charset.css" ]);
});

// @proves s-pzjwup
// @proves s-xhlwiw
// @proves s-l3ebxd
// @proves s-0riyhq
// @proves s-i97tx5
// @proves s-pyr21s
// @proves s-3smw7c
/* {#it-ysshej} */ test( "link-propose — --apply refuses y lines naming no single statement, a "
  + "line of another type, a stale hash or no implementation file, and "
  + "applies the others", () => {
  const aRun = faApply([
    "y s-zzzzz9 hash=1234567 src/sum.js",
    "y " + fsConfirmFor( "s-dupdup" ) + " src/sum.js",
    "y " + fsConfirmFor( "d-ddddd1" ) + " src/sum.js",
    "y s-aaaaa1 hash=0000000 src/sum.js",
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/none.js",
    "y " + fsConfirmFor( "s-aaaaa1" ) + " test/one.test.js",
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/sum.js"
  ]);
  expect( aRun.z ).toBe( 1 );
  expect( fvsOut( aRun )).toEqual([
    "confirm.txt:1  refused: no such statement",
    "confirm.txt:2  refused: marked at 2 places",
    "confirm.txt:3  refused: not a statement",
    "confirm.txt:4  refused: stale proposal",
    "confirm.txt:5  refused: no implementation file",
    "confirm.txt:6  refused: no implementation file",
    "src/sum.js:1  + @implements " + fsRefFor( "s-aaaaa1" ),
    "Applied: 1 added, 0 re-stamped, 0 tested-by, 0 skipped, 6 refused"
  ]);
  expect( fsText( aRun.sDir, "test/one.test.js" ))
    .toBe( faSnapshot( fsDirTree( aasFileBase ))[ "test/one.test.js" ]);
});

// @proves s-q2lggv
// @proves s-ck7s5x
// @proves s-u6bn4k
// @proves s-gj3tfl
// @proves s-0m5r6m
/* {#it-wduoqq} */ test( "link-propose — only a y line writes; blank, # and n or ? lines "
  + "write nothing, trailing text is ignored, and a file no proposal "
  + "named is applied", () => {
  const sDir = fsDirConfirm([
    "# a context line",
    "",
    "n " + fsConfirmFor( "s-aaaaa1" ) + " src/doc.js 0.90 loads=1",
    "? " + fsConfirmFor( "s-aaaaa1" ) + " src/page.css 0.50 names=x",
    "y   " + fsConfirmFor( "s-aaaaa1" ) + "  src/sum.js   0.10 my own pick",
    "   "
  ]);
  const aBefore = faSnapshot( sDir );
  const aRun = faRun( sDir, [ "--apply", "confirm.txt" ]);
  expect( aRun.z ).toBe( 0 );
  const aAfter = faSnapshot( sDir );
  expect( Object.keys( aAfter ).filter(( sPath ) => (
    aAfter[ sPath ] !== aBefore[ sPath ]
  ))).toEqual([ "src/sum.js" ]);
  expect( aAfter[ "src/sum.js" ]).toContain(
    "// @implements " + fsRefFor( "s-aaaaa1" )
  );
});

// @proves s-kx8ajy
/* {#it-sgl0xj} */ test( "link-propose — a confirm file holding a malformed line writes "
  + "nothing, names each such line on stderr and exits 1", () => {
  const sDir = fsDirConfirm([
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/sum.js",
    "maybe " + fsRefFor( "s-aaaaa1" ) + " src/doc.js",
    "y s-aaaaa1 src/doc.js",
    " y " + fsRefFor( "s-aaaaa1" ) + " src/doc.js"
  ]);
  const aBefore = faSnapshot( sDir );
  const aRun = faRun( sDir, [ "--apply", "confirm.txt" ]);
  expect( aRun.z ).toBe( 1 );
  expect( aRun.sOut ).toBe( "" );
  expect( aRun.sErr.split( "\n" ).filter( Boolean ).map(( s ) => (
    s.split( " " )[ 1 ]
  ))).toEqual([ "confirm.txt:2", "confirm.txt:3", "confirm.txt:4" ]);
  expect( faSnapshot( sDir )).toEqual( aBefore );
});

// @proves s-b2wi6l
/* {#it-st232z} */ test( "link-propose — a file another writer changes during the run is left "
  + "as that writer left it and its y lines are refused", () => {
  const sDir = fsDirConfirm([
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/sum.js"
  ]);
  const sPathSum = path.join( sDir, "src", "sum.js" );
  const fxRead = fs.readFileSync;
  let cRead = 0;
  const xSpy = jest.spyOn( fs, "readFileSync" ).mockImplementation((
    sPath, ...vxArg
  ) => {
    if( path.resolve( String( sPath )) === sPathSum && ++cRead === 2 ){
      fs.writeFileSync( sPathSum, "// another writer\n" );
    }
    return fxRead( sPath, ...vxArg );
  });
  const aRun = faRun( sDir, [ "--apply", "confirm.txt" ]);
  xSpy.mockRestore();
  expect( aRun.z ).toBe( 1 );
  expect( fvsOut( aRun )).toEqual([
    "confirm.txt:1  refused: changed during run",
    "Applied: 0 added, 0 re-stamped, 0 tested-by, 0 skipped, 1 refused"
  ]);
  expect( fsText( sDir, "src/sum.js" )).toBe( "// another writer\n" );
});

// @proves s-b2wi6l
/* {#it-tvnv7x} */ test( "link-propose — a file removed during the run is refused without "
  + "recreating it", () => {
  const sDir = fsDirConfirm([
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/sum.js"
  ]);
  const sPathSum = path.join( sDir, "src", "sum.js" );
  const fxTextOnDisk = LinkWriter.prototype.fsTextOnDisk;
  const xSpy = jest.spyOn( LinkWriter.prototype, "fsTextOnDisk" ).mockImplementation(
    function( sPath ){
    if( sPath === "src/sum.js" ){
      fs.unlinkSync( sPathSum );
    }
    return fxTextOnDisk.call( this, sPath );
  });
  const aRun = faRun( sDir, [ "--apply", "confirm.txt" ]);
  xSpy.mockRestore();
  expect( aRun.z ).toBe( 1 );
  expect( fvsOut( aRun )).toEqual([
    "confirm.txt:1  refused: changed during run",
    "Applied: 0 added, 0 re-stamped, 0 tested-by, 0 skipped, 1 refused"
  ]);
  expect( fs.existsSync( sPathSum )).toBe( false );
});

// @proves s-d8a5fe
// @proves s-97oh4r
// @proves s-b2wi6l
/* {#it-y4qzph} */ test( "link writer validates header placement, resolving edits, and disk stability",
  () => {
    const sDir = fsDirTree( aasFileBase );
    const sSource = fsText( sDir, "src/sum.js" );
    const aModel = faModel({
      vaSpec: [{ sPath: "specs/alpha.md", sText: fsText( sDir, "specs/alpha.md" ) }],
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
    const aPlan = {
      sPath: "src/sum.js",
      sText: sSource,
      vaRef: [],
      vaRestamp: [],
      vsTargetImpl: [ "s-aaaaa1" ],
      vsTargetTest: []
    };
    expect( writer.fsReasonForPlan({
      ...aPlan,
      sPath: "src/charset.css",
      sText: aasFileBase[ "src/charset.css" ]
    }, { sText: "", vaChange: [] })).toBe( "no header place" );

    const sCurrentHash = fsHash( "s-aaaaa1" );
    const sBadHash = sCurrentHash === "0000000" ? "1111111" : "0000000";
    const sBadTarget = "s-aaaaa1@" + sBadHash;
    expect( writer.fsReasonForPlan({ ...aPlan, vsTargetImpl: [] }, {
      sText: "// @implements " + sBadTarget + "\n" + sSource,
      vaChange: [{
        nLine: 1, sKind: "implements", sTarget: sBadTarget,
        sOut: "+ @implements " + sBadTarget
      }]
    })).toBe( "would not resolve" );

    const sTarget = fsRefFor( "s-aaaaa1" );
    jest.spyOn( writer, "fsTextOnDisk" ).mockReturnValue( "// another writer\n" );
    expect( writer.fsReasonForPlan( aPlan, {
      sText: "// @implements " + sTarget + "\n" + sSource,
      vaChange: [{
        nLine: 1, sKind: "implements", sTarget,
        sOut: "+ @implements " + sTarget
      }]
    })).toBe( "changed during run" );
  }
);

// @proves s-b5n1yc
// @proves s-mk2wj9
/* {#it-jem19z} */ test( "an existing stamped implementation reference remains unchanged without validation rewrite", () => {
  const sRoot = fs.mkdtempSync(
    path.join( require("path").resolve(__dirname, "../../../test"), "../tmp/link-apply-legacy-reference-" )
  );
  fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
  const sId = "s-aaaaa1";
  const aModel = faModel({
    vaSpec: [{
      sPath: "specs/service.md",
      sText: "# Service\n\n* {#" + sId + "} The service returns its result.\n"
    }],
    vaTest: [],
    vaCiter: []
  });
  const sCurrentHash = aModel.vaMarker.find(( a ) => a.sId === sId ).sHash;
  const sBadHash = sCurrentHash === "0000000" ? "1111111" : "0000000";
  const sPath = "src/service.js";
  const sBefore = "// @implements " + sId + "@" + sBadHash
    + "\nmodule.exports = 1;\n";
  fs.writeFileSync( path.join( sRoot, sPath ), sBefore );
  const writer = new LinkWriter({
    sDirRoot: sRoot,
    aModel,
    asTextForPath: new Map([[ sPath, sBefore ]]),
    asPathImpl: new Set([ sPath ]),
    evidence: {},
    fvaCodeReferenceResolved: fvaResolvedCodeReference
  });
  let sRefusal = null;

  try{
    const bWritten = writer.fbWritePlan({
      sPath,
      sText: sBefore,
      vaRef: [],
      vsTargetImpl: [],
      vaTestAdd: [],
      vaTestSkip: []
    }, ( sReason ) => { sRefusal = sReason; });

    expect( bWritten ).toBe( true );
    expect( sRefusal ).toBe( null );
    expect( fs.readFileSync( path.join( sRoot, sPath ), "utf8" )).toBe(
      sBefore
    );
  } finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-vmwsli
// @proves s-rzukyl
// @proves s-6ch142
// @proves s-ysdk89
/* {#it-porchg} */ test( "link-propose — --tested-by adds stable test-unit links only "
  + "when measured evidence is available", () => {
  const aasExtra = {
    "src/multi.js": "// @implements @@s-aaaaa1\n// @implements @@s-aaaaa3\n"
      + "module.exports = 6;\n",
    "src/scoped.js": "const n = 1;\n\n// @implements @@s-aaaaa1\n"
      + "function fzScoped(){ return n; }\n"
  };
  const sDirSpec = fsDirTree({ ...aasFileBase, ...aasExtra });
  const aSpec = faRun( sDirSpec, [ "--tested-by", "specs/beta.md" ]);
  expect( aSpec.z ).toBe( 0 );
  expect( fvsOut( aSpec )).toEqual([
    "Applied: 0 added, 0 re-stamped, 0 tested-by, 0 skipped, 0 refused"
  ]);
  expect( fsText( sDirSpec, "src/multi.js" ))
    .toBe( aasExtra[ "src/multi.js" ].replace( /@@(s-a{5}\d)/g, (
      s, sId
    ) => fsLegacyRefFor( sId )));
  const sDir = fsDirTree({ ...aasFileBase, ...aasExtra });
  const aAll = faRun( sDir, [ "--tested-by" ]);
  expect( aAll.z ).toBe( 0 );
  expect( fvsOut( aAll )).toEqual([
    "Applied: 0 added, 0 re-stamped, 0 tested-by, 0 skipped, 0 refused"
  ]);
  expect( fvsSection(
    fsDiagnostics( sDir, []), "implementation files with no test link"
  )).toContain( "src/multi.js" );
  expect( fsText( sDir, "src/scoped.js" )).not.toContain( "@tested-by" );
});

// @proves s-ysdk89
// @proves s-6ch142
/* {#it-mrmu4j} */ test( "link-propose — --tested-by does not invent a path-only link "
  + "for a stylesheet without measurement", () => {
  const sDir = fsDirTree({
    ...aasFileBase,
    "src/charset-impl.css": [
      "@charset \"utf-8\";",
      "/* @implements " + fsRefFor( "s-aaaaa1" ) + " */",
      ".a { color: red; }",
      ""
    ].join( "\n" )
  });
  const aRun = faRun( sDir, [ "--tested-by" ]);
  expect( aRun.z ).toBe( 0 );
  expect( fvsOut( aRun ).at( -1 )).toBe(
    "Applied: 0 added, 0 re-stamped, 0 tested-by, 0 skipped, 0 refused"
  );
  expect( fsText( sDir, "src/charset-impl.css" )).toContain(
    "@implements " + fsRefFor( "s-aaaaa1" )
  );
  expect( fsText( sDir, "src/charset-impl.css" )).not.toContain( "@tested-by" );
});

// @proves s-tq6by8
// @proves s-lqs3hw
/* {#it-1ra4rx} */ test( "link-propose — writing runs change only implementation files, never "
  + "remove a line and never touch other directive kinds", () => {
  const sDir = fsDirConfirm([
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/sum.js",
    "y " + fsConfirmFor( "s-aaaaa3" ) + " src/stale.js",
    "y " + fsConfirmFor( "s-aaaaa1" ) + " src/doc.js"
  ], {
    "src/doc.js": aasFileBase[ "src/doc.js" ]
      + "// @follows g-ggggg1@1234567\n// @checks i-iiiii1@1234567\n"
  });
  const aBefore = faSnapshot( sDir );
  faRun( sDir, [ "--apply", "confirm.txt" ]);
  faRun( sDir, [ "--tested-by" ]);
  const aAfter = faSnapshot( sDir );
  const vsChanged = Object.keys( aAfter ).filter(( sPath ) => (
    aAfter[ sPath ] !== aBefore[ sPath ]
  ));
  expect( vsChanged ).toEqual([
    "src/doc.js", "src/sum.js"
  ]);
  const reOther = /@(?:checks|proves|guards|spec|follows)\b/;
  vsChanged.forEach(( sPath ) => {
    const vsOld = aBefore[ sPath ].split( "\n" );
    const vsNew = aAfter[ sPath ].split( "\n" );
    expect( vsNew.filter(( s ) => reOther.test( s )))
      .toEqual( vsOld.filter(( s ) => reOther.test( s )));
    const vsKept = vsNew.filter(( s ) => !vsOld.includes( s ));
    vsKept.forEach(( s ) => (
      expect( s ).toMatch( /^\/\/ @(?:implements|tested-by) / )
    ));
    expect( vsNew.length ).toBeGreaterThanOrEqual( vsOld.length );
    vsOld.filter(( s ) => !/0000000/.test( s )).forEach(( s ) => (
      expect( vsNew ).toContain( s )
    ));
  });
});
