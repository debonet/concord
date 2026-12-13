"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );

const {
  sPathConcord: sPathScript, faCanonicalMapArgs, fzCleanMapCache,
  fWriteConcord
} = require( "./concord-fixture.js" );
const {
  TreeReader, faModel, faContextModel, faAssignTestIdentity, IdMinter,
  fsFingerprintParser, fvaTestIdentityBad, fvaNoUnitCoverage,
  fsCompletenessLine
} = require( "../scripts/spec-map-index.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "spec-map-core-unit-" + process.pid
);

const fWriteFixture = ( sPathRel, sBody ) => {
  const sPath = path.join( sDirFixture, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, sBody );
};

const faRun = ( vsArg, sDirCwd, aOptions = {}) => {
  const sCwd = sDirCwd || sDirFixture;
  fzCleanMapCache( sCwd );
  const vsCommandArg = faCanonicalMapArgs( vsArg );
  const sIntegrityPath = path.join(
    sCwd, ".concord", "specification-hashes.json"
  );
  if( !aOptions.bSkipIntegrityBootstrap
    && vsCommandArg[ 0 ] !== "remap" && !fs.existsSync( sIntegrityPath )){
    const vaSource = [];
    const fSnapshot = ( sDir ) => {
      fs.readdirSync( sDir, { withFileTypes: true }).forEach(( aEntry ) => {
        const sPath = path.join( sDir, aEntry.name );
        if( aEntry.isDirectory() ){
          if( aEntry.name !== ".concord" ){ fSnapshot( sPath ); }
          return;
        }
        const sRel = path.relative( sCwd, sPath );
        if( sRel !== path.join( ".concord", "specification-hashes.json" )){
          vaSource.push([ sRel, fs.readFileSync( sPath ) ]);
        }
      });
    };
    fSnapshot( sCwd );
    spawnSync(
      process.execPath, [ sPathScript, "remap" ],
      { cwd: sCwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
    );
    vaSource.forEach(([ sRel, sContents ]) => {
      const sPath = path.join( sCwd, sRel );
      fs.mkdirSync( path.dirname( sPath ), { recursive: true });
      fs.writeFileSync( sPath, sContents );
    });
    fzCleanMapCache( sCwd );
  }
  const aResult = spawnSync(
    process.execPath,
    [ sPathScript ].concat( vsCommandArg ),
    { cwd: sCwd, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return {
    cExit: aResult.status,
    sOut: aResult.stdout + aResult.stderr,
    sStdout: aResult.stdout
  };
};

beforeEach(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
});

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

const fsHash = ( sText ) => (
  crypto.createHash( "sha1" ).update( sText, "utf8" ).digest( "hex" )
    .slice( 0, 7 )
);

const fsSpecStmt = ( sTitle, vsBody, bComplete ) => [
  "# " + sTitle,
  ""
].concat(
  bComplete ? [ "Statement ids: complete", "" ] : [],
  [ "## API", "" ],
  vsBody,
  [ "" ]
).join( "\n" );

const fsLink = ( sId ) => "// @proves " + sId;

const fsSpecOwner = ( sTitle, vsId ) => [
  "# " + sTitle,
  "",
  "## Required cases",
  ""
].concat(
  vsId.map(( sId ) => "* `" + sId + "` — the case holds." ),
  [ "" ]
).join( "\n" );

const sPathSpecA = path.join( "specs", "a.md" );
const sPathTestOne = path.join( "test", "one.test.js" );

const fsTestLinking = ( sPathOwner, vtLink ) => [ "// @spec " + sPathOwner ]
  .concat( vtLink.flatMap(( t, n ) => [
    fsLink( t[ 0 ], fsHash( t[ 1 ])),
    "test( \"linked " + n + "\", () => {} );"
  ]), [ "" ])
  .join( "\n" );

const fWriteTree = ( asBodyForPath ) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
  const asBody = { ...asBodyForPath };
  const asStatement = new Map();
  Object.entries( asBody ).filter(([ sPath, sText ]) => (
    sPath.startsWith( "specs/" ) && /Statement ids: complete/.test( sText )
  )).forEach(([ sPath, sText ]) => {
    sText.split( "\n" ).forEach(( sLine ) => {
      const vsMarker = sLine.match(
        /^\s*\*\s+\{#(s-[a-z0-9]{6})(?: [^}]*)?\}\s*(.*)$/
      );
      if( vsMarker !== null ){
        asStatement.set( vsMarker[ 1 ], fsHash( vsMarker[ 2 ].trim()));
      }
    });
  });
  const amTestsForStatement = new Map();
  Object.entries( asBody ).filter(([ sPath ]) => (
    /(?:^|\/)test\/.*\.test\.[cm]?js$/.test( sPath )
  )).forEach(([ sPath, sText ]) => {
    Array.from( sText.matchAll(
      /^\s*\/\/ @proves (s-[a-z0-9]{6})\s*$/gm
    ))
      .filter(( vsLink ) => asStatement.has( vsLink[ 1 ]))
      .forEach(( vsLink ) => {
        const vsPath = amTestsForStatement.get( vsLink[ 1 ]) || [];
        amTestsForStatement.set( vsLink[ 1 ], vsPath.concat( sPath ));
      });
  });
  if( amTestsForStatement.size > 0 ){
    const vsCode = Array.from( amTestsForStatement.keys()).map(( sId ) => (
      "// @implements " + sId
    ));
    const vsTests = Array.from( new Set(
      Array.from( amTestsForStatement.values()).flat()
    )).map(( sPath ) => "// @tested-by " + sPath );
    asBody[ "src/spec-map-fixture.js" ] = vsCode.concat( vsTests )
      .concat([ "const fixture = true;", "" ]).join( "\n" );
  }
  Object.entries( asBody ).forEach(( [ sPathRel, sBody ] ) => (
    fWriteFixture( sPathRel, sBody )
  ));
};

const fvsLineInSection = ( sOut, sTitle ) => {
  const vsLine = sOut.split( "\n" );
  const nStart = vsLine.findIndex(( sLine ) => sLine.startsWith( sTitle ));
  if( nStart < 0 ){ return null; }
  const nEnd = vsLine.findIndex(( sLine, n ) => (
    n > nStart && !sLine.startsWith( "  " )
  ));
  return vsLine.slice( nStart + 1, nEnd ).map(( sLine ) => sLine.trim());
};

const sTitleUnresolved = "owner lines that do not resolve";

const sTextForm = "The form rule holds.";
const sPathSpecForm = path.join( "specs", "forms.md" );
const fsLinkForm = () => fsLink( "s-frm001", fsHash( sTextForm ));

const fWriteForm = ( asBodyForPath ) => fWriteTree({
  [ sPathSpecForm ]: fsSpecStmt( "Forms", [
    "* {#s-frm001 probe} " + sTextForm
  ]),
  ...asBodyForPath
});

const fvsNameLinkedForm = () => faRun([ "--sid", "s-frm001" ]).sStdout
  .trim().split( "\n" ).slice( 1 )
  .map(( sLine ) => sLine.split( "  " ));

// @proves s-etnggy
/* {#ut-kw8ndb} */ test(
  "includes the language registry and overlay parser", () => {
  const sBase = fsFingerprintParser({});
  const fsOriginalRead = fs.readFileSync;
  [
    require.resolve( "../scripts/languages" ),
    require.resolve( "../scripts/concord-overlay.js" )
  ].forEach(( sDependency ) => {
    const fsRead = jest.spyOn( fs, "readFileSync" ).mockImplementation(
      ( sPath, ...vaArg ) => path.resolve( String( sPath )) === sDependency
        ? Buffer.from( "changed parser dependency" )
        : fsOriginalRead( sPath, ...vaArg )
    );
    try{
      expect( fsFingerprintParser({})).not.toBe( sBase );
    }
    finally{
      fsRead.mockRestore();
    }
  });
});

// @proves s-zkmk3f
/* {#ut-21tux6} */ test(
  "a child spec directory removed after config validation is reported", () => {
  fWriteConcord( sDirFixture );
  const sChild = path.join( sDirFixture, "packages", "alpha" );
  fWriteConcord( sChild );
  fs.mkdirSync( path.join( sChild, "specs" ), { recursive: true });
  const aReader = new TreeReader( sDirFixture, {
    dirs_specs: [ "specs" ], vsDirIgnored: []
  });
  const fExistsSync = fs.existsSync;
  const fSpy = jest.spyOn( fs, "existsSync" ).mockImplementation(( sPath ) => {
    const sExpected = path.join( sChild, "specs" );
    if( path.resolve( sPath ) === path.resolve( sExpected )
      && ++fSpy.cTargetCheck === 2
    ){
      return false;
    }
    return fExistsSync( sPath );
  });
  fSpy.cTargetCheck = 0;
  try{
    expect( aReader.fvaSpecCollection( "packages/*/specs/" )).toEqual({
      vsPath: [],
      sReason: "matched child project has no specs directory"
    });
  }
  finally {
    fSpy.mockRestore();
  }
});

// @proves s-j8ahje
// @proves s-8s6i8z
/* {#ut-d7inuc} */ test(
  "a child project's spec id does not resolve as a parent test owner", () => {
  fWriteConcord( sDirFixture );
  fWriteFixture( "specs/a.md", "# Parent\n\n## API\n" );
  fWriteConcord( path.join( sDirFixture, "packages", "alpha" ));
  fWriteFixture( "packages/alpha/specs/alpha.md",
    "# Alpha\n\n## API\n\n* {#s-child1} A child-only rule.\n"
  );
  fWriteFixture( "test/child.test.js", [
    "// @spec packages/alpha/specs/alpha.md",
    "test( \"child rule\", () => {} );",
    ""
  ].join( "\n" ));

  const aRun = faRun([]);
  expect( fvsLineInSection( aRun.sOut, sTitleUnresolved )).toEqual([
    "test/child.test.js:1  // @spec packages/alpha/specs/alpha.md  "
      + "(no such spec)"
  ]);
});

// @proves s-yurmkw
/* {#ut-13lrn4} */ test(
  "a missing implementation work file is reported without writing "
    + "a page", () => {
  const aRun = faRun([
    "--worklist", "missing-worklist.html", "--work",
    "missing-implementation.txt"
  ]);
  expect( aRun.cExit ).toBe( 1 );
  expect( aRun.sOut ).toContain( "no file at missing-implementation.txt" );
  expect( fs.existsSync( path.join( sDirFixture, "missing-worklist.html" )))
    .toBe( false );
});

// @proves s-06hocw
/* {#ut-9rlv7h} */ test(
  "supersession metadata does not change the motive text hash", () => {
  const aPlain = faModel({
    vaSpec: [{ sPath: "intent/plain.md", sText: "> {#m-aaaaaa} Blue\n" }],
    vaTest: []
  });
  const aSuperseded = faModel({
    vaSpec: [{ sPath: "intent/superseded.md",
      sText: "> {#m-aaaaaa superseded-by=m-bbbbbb} Blue\n"
        + "> {#m-bbbbbb} Red\n" }],
    vaTest: []
  });
  expect( aSuperseded.vaMarker[ 0 ].sHash ).toBe( aPlain.vaMarker[ 0 ].sHash );
});

// @proves s-uet4sd
// @proves s-2xqt09
// @proves s-g5pdw8
/* {#ut-cascad} */ test(
  "obsolete specs are found through derivation and inclusion ancestry", () => {
  const aModel = faModel({
    vaSpec: [{ sPath: "specs/cascade.md", sText: [
      "> {#m-old001 superseded-by=m-new001} Make it blue.",
      "> {#m-new001} Make it red.",
      "* {#s-dir001 <m-old001} The blue requirement.",
      "* {#s-desc01 <s-dir001} A specification derived from that requirement.",
      "* {#s-live01 <m-new001} The red requirement.",
      "* {#s-inc001 <m-new001} A new statement including {s-dir001}.",
      ""
    ].join( "\n" ) }],
    vaTest: []
  });
  expect( aModel.vaObsoleteSpec.map(( aEntry ) => [
    aEntry.sId, aEntry.vaSupersededMotive
  ])).toEqual([
    [ "s-dir001", [ "m-old001" ] ],
    [ "s-desc01", [ "m-old001" ] ],
    [ "s-inc001", [ "m-old001" ] ]
  ]);
});

// @proves s-dpoj4a
/* {#ut-dfdyhb} */ test(
  "a .each name keeps its placeholders and joined literals are their join, "
    + "PAIRED with a backticked name read as written", () => {
  fWriteForm({
    [ path.join( "test", "forms.test.js" ) ]: [
      "// @spec specs/forms.md",
      fsLinkForm(),
      "test.each([ [ \"a\" ] ])( \"form-level-three-id (%s) — each\", "
        + "() => {} );",
      fsLinkForm(),
      "test( \"form-joined-\" + \"literal-id — joined\", () => {} );",
      fsLinkForm(),
      "test( \"`form-level-two-id` — backticked\", () => {} );",
      ""
    ].join( "\n" )
  });
  expect( fvsNameLinkedForm().map(( vs ) => vs[ 1 ])).toEqual([
    "lines 3-3",
    "lines 5-5",
    "lines 7-7"
  ]);
  const sProbe = faRun([ "--probes" ]).sStdout;
  expect( sProbe ).toContain( "form-level-three-id (%s) — each" );
  expect( sProbe ).toContain( "form-joined-literal-id — joined" );
  expect( sProbe ).toContain( "`form-level-two-id` — backticked" );
});

// @proves s-dpoj4a
/* {#ut-xoqz88} */ test(
  "a name holding an escaped quote and a regex holding a backtick or a quote "
    + "hide no later test's name", () => {
  fWriteForm({
    [ path.join( "test", "escape.test.js" ) ]: [
      "// @spec specs/forms.md",
      "test( \"only `\\\"`, then more\", () => {} );",
      fsLinkForm(),
      "test( \"form-after-escape-id — holds\", () => {} );",
      ""
    ].join( "\n" ),
    [ path.join( "test", "regex.test.js" ) ]: [
      "// @spec specs/forms.md",
      "const n = ( \"a\".match( /`+/g ) || [] ).length / 2;",
      "const re = /[\"'/]/;",
      fsLinkForm(),
      "test( \"form-after-regex-id — holds\", () => {} );",
      ""
    ].join( "\n" )
  });
  expect( fvsNameLinkedForm().map(( vs ) => vs[ 1 ] + "  " + vs[ 3 ]))
    .toEqual([
      "lines 4-4  current",
      "lines 5-5  current"
    ]);
});

// @proves s-dpoj4a
/* {#ut-niujq6} */ test(
  "a tagged-template .each table keeps its placeholders, and a quote or "
    + "escaped backtick in the table hides no later test's name", () => {
  fWriteForm({
    [ path.join( "test", "table.test.js" ) ]: [
      "// @spec specs/forms.md",
      fsLinkForm(),
      "test.each\x60",
      "  s       | z",
      "  ${ \"(\" } | ${ \"\\\x60'\" }",
      "\x60( \"form-tagged-table-id ($s) — holds\", () => {} );",
      fsLinkForm(),
      "test( \"form-after-table-id — holds\", () => {} );",
      ""
    ].join( "\n" )
  });
  expect( fvsNameLinkedForm().map(( vs ) => vs[ 1 ] + "  " + vs[ 3 ]))
    .toEqual([
      "lines 3-6  current",
      "lines 8-8  current"
    ]);
});

// @proves s-eboekv
/* {#ut-hw56ie} */ test(
  "ends the report with the proven and total statement counts", () => {
  const sText = "The summary rule holds.";
  fWriteTree({
    [ sPathSpecA ]: fsSpecStmt( "A", [
      "* {#s-sum001} " + sText
    ], true ),
    [ sPathTestOne ]: fsTestLinking( "specs/a.md", [[ "s-sum001", sText ]])
  });
  const aRun = faRun([]);
  expect( aRun.sOut ).toContain( "1 of 1 statements proved by a test" );
  expect( aRun.sOut ).toContain( "Open modularization recommendations (0)" );
  expect( aRun.cExit ).toBe( 0 );
});

// @proves s-v7zzs5
// @proves s-8efsh0
// @proves s-efynm1
// @proves s-f8d5fw
// @proves s-licdno
// @proves s-6rxsc2
// @proves s-qsqazd
// @proves s-zujel9
// @proves s-ndiby3
// @proves s-xx7u73
// @proves s-3jeh04
// @proves s-28bef2
/* {#ut-3626e8} */ test(
  "unit identity validation requires one implementation region in "
    + "one module", () => {
  const aUnit = {
    sPath: "test/unit.test.js", sPathSidecar: null, sSideProblem: null,
    vaTestIdentity: [{ sId: "ut-unit01", sKind: "unit", bWell: true,
      nLine: 2, nStart: 0, sText: "{#ut-unit01}" }],
    vaCall: [{ sKind: "test", sUnitId: "ut-unit01", sTestKind: "unit",
      vaIdentity: [{ sId: "ut-unit01", sKind: "unit", bWell: true,
        nLine: 2, nStart: 0, sText: "{#ut-unit01}" }],
      nFirstLine: 2, nLine: 1, nIdentityLine: 2, nStart: 0, nEnd: 20 }],
    vaLink: [
      { sReason: null, nRegionStart: 0, nRegionEnd: 20,
        aStmt: { sId: "s-one" } },
      { sReason: null, nRegionStart: 0, nRegionEnd: 20,
        aStmt: { sId: "s-two" } }
    ]
  };
  const aGoodModel = {
    vaTestParsed: [ aUnit ], vaMarker: [],
    aLines: {
      vaImplements: [
        { sReason: null, sId: "s-one", sImplementationId: "im-one",
          sPath: "src/one.js", nSourceStartLine: 2, nSourceEndLine: 5 },
        { sReason: null, sId: "s-two", sImplementationId: "im-one",
          sPath: "src/one.js", nSourceStartLine: 2, nSourceEndLine: 5 },
        { sReason: null, sId: "s-unrelated", sImplementationId: "im-other",
          sPath: "src/one.js", nSourceStartLine: 5, nSourceEndLine: 8 }
      ],
      vaTestedBy: [
        { sReason: null, sTestUnitId: "ut-unit01",
          sTestKind: "unit", sPath: "src/one.js",
          sTestPath: "test/unit.test.js",
          nSourceStartLine: 2, nSourceEndLine: 8 },
        { sReason: null, sTestUnitId: "ut-unit01",
          sTestKind: "unit", sPath: "src/one.js",
          sTestPath: "test/unit.test.js",
          nSourceStartLine: 2, nSourceEndLine: 8 }
      ]
    }, vaCode: []
  };
  assert.deepStrictEqual( fvaTestIdentityBad( aGoodModel ), [] );

  const aNoProofIntersection = {
    ...aGoodModel,
    vaTestParsed: [{ ...aUnit, vaLink: [{ sReason: null,
      nRegionStart: 0, nRegionEnd: 20,
      aStmt: { sId: "s-not-implemented" } }] }]
  };
  assert.ok( fvaTestIdentityBad( aNoProofIntersection ).some(( aEntry ) => (
    aEntry.sProblem === (
      "unit test #ut-unit01 must name exactly one implementation region; "
        + "found 0"
    )
  )));
  const aUnresolvedTestedBy = {
    ...aGoodModel,
    aLines: {
      ...aGoodModel.aLines,
      vaTestedBy: aGoodModel.aLines.vaTestedBy.map(( aRef ) => ({
        ...aRef, sReason: "stale test link"
      }))
    }
  };
  assert.ok( fvaTestIdentityBad( aUnresolvedTestedBy ).some(( aEntry ) => (
    aEntry.sProblem === (
      "unit test #ut-unit01 must name exactly one implementation region; "
        + "found 0"
    )
  )));

  const aTwoRegionModel = {
    ...aGoodModel,
    aLines: {
      vaImplements: [
        aGoodModel.aLines.vaImplements[ 0 ],
        { sReason: null, sId: "s-two", sImplementationId: "im-two",
          sPath: "src/two.js", nSourceStartLine: 2, nSourceEndLine: 5 }
      ],
      vaTestedBy: [
        aGoodModel.aLines.vaTestedBy[ 0 ],
        { ...aGoodModel.aLines.vaTestedBy[ 0 ], sPath: "src/two.js" }
      ]
    }, vaCode: []
  };
  assert.ok( fvaTestIdentityBad( aTwoRegionModel ).some(( aEntry ) => (
    aEntry.sProblem === (
      "unit test #ut-unit01 must name exactly one implementation region; "
        + "found 2"
    )
  )));
  const aRepeatedStatementModel = {
    ...aGoodModel,
    aLines: {
      vaImplements: [
        { ...aGoodModel.aLines.vaImplements[ 0 ],
          sImplementationId: "im-one-b", nSourceStartLine: 5,
          nSourceEndLine: 8 },
        { ...aGoodModel.aLines.vaImplements[ 0 ],
          sImplementationId: "im-one-c", nSourceStartLine: 8,
          nSourceEndLine: 11 }
      ],
      vaTestedBy: [{ ...aGoodModel.aLines.vaTestedBy[ 0 ],
        nSourceStartLine: 2, nSourceEndLine: 11 }]
    }
  };
  assert.ok( fvaTestIdentityBad( aRepeatedStatementModel ).some(( aEntry ) => (
    aEntry.sProblem === (
      "unit test #ut-unit01 must name exactly one implementation region; "
        + "found 2"
    )
  )));
  assert.ok( fvaTestIdentityBad({ ...aGoodModel,
    aLines: { vaImplements: [], vaTestedBy: [] }
  }).some(( aEntry ) => aEntry.sProblem ===
    "unit test #ut-unit01 must name exactly one implementation region; "
      + "found 0" ));

  const fIdentity = ( sId, sKind, bWell = true, nStart = 0 ) => ({
    sId, sKind, bWell, nLine: 2, nStart, sText: `{#${sId}}`
  });
  const fCall = ( vaIdentity, sTestKind, sUnitId ) => ({
    sKind: "test", vaIdentity, sTestKind, sUnitId,
    nFirstLine: 2, nLine: 1, nIdentityLine: 2, nStart: 0, nEnd: 40
  });
  const fTest = ( sPath, vaTestIdentity, vaCall ) => ({
    sPath, sPathSidecar: null, sSideProblem: null,
    vaTestIdentity, vaCall
  });
  const aMalformed = fIdentity( "ut-bad!!", "unit", false );
  const aOrphan = fIdentity( "it-orph01", "integration" );
  const aPairA = fIdentity( "ut-pair01", "unit", true, 0 );
  const aPairB = fIdentity( "ut-pair02", "unit", true, 1 );
  const aDuplicateA = fIdentity( "it-dupe01", "integration" );
  const aDuplicateB = fIdentity( "it-dupe01", "integration" );
  const aLegacy = fIdentity( "t-old001", null );
  const aBad = fvaTestIdentityBad({
    vaMarker: [], vaCode: [],
    aLines: { vaImplements: [], vaTestedBy: [] },
    vaTestParsed: [
      fTest( "test/malformed.test.js", [ aMalformed ], [
        fCall([ aMalformed ], "unit", null )
      ]),
      fTest( "test/orphan.test.js", [ aOrphan ], []),
      fTest( "test/missing.test.js", [], [ fCall([], "unit", null) ]),
      fTest( "test/multiple.test.js", [ aPairA, aPairB ], [
        fCall([ aPairA, aPairB ], "unit", "ut-pair01" )
      ]),
      fTest( "test/duplicate-a.test.js", [ aDuplicateA ], [
        fCall([ aDuplicateA ], "integration", "it-dupe01" )
      ]),
      fTest( "test/duplicate-b.test.js", [ aDuplicateB ], [
        fCall([ aDuplicateB ], "integration", "it-dupe01" )
      ]),
      fTest( "test/legacy.test.js", [ aLegacy ], [
        fCall([ aLegacy ], "unclassified", "t-old001" )
      ])
    ]
  });
  const vsProblem = aBad.map(( aEntry ) => aEntry.sProblem );
  expect( vsProblem ).toContain( "malformed test identity marker {#ut-bad!!}" );
  expect( vsProblem ).toContain(
    "test identity marker is not on a test declaration line"
  );
  expect( vsProblem ).toContain( "test unit has no identity marker" );
  expect( vsProblem ).toContain(
    "test unit must have exactly one valid identity marker"
  );
  expect( vsProblem ).toContain( "duplicate test identity body dupe01" );
  expect( vsProblem ).toContain(
    "legacy test identity #t-old001 requires human kind classification"
  );
});

// @proves s-a6m648
// @proves s-l3t1bu
/* {#ut-84p8og} */ test(
  "integration links do not satisfy unit-test coverage", () => {
  const aImpl = { sPath: "src/a.js", sId: "s-a", nSourceStartLine: 1,
    nSourceEndLine: 4 };
  const aRef = { sPath: "src/a.js", sTestPath: "test/a.test.js",
    sTestUnitId: "it-aaaaaa", nSourceStartLine: 1, nSourceEndLine: 4 };
  const aTest = { sPath: "test/a.test.js", vaCall: [{ sUnitId: "it-aaaaaa",
    sTestKind: "integration", vaStmt: [{ sId: "s-a" }] }] };
  const aModel = { vaTestParsed: [ aTest ] };
  assert.deepStrictEqual( fvaNoUnitCoverage( aModel, {
    vaImplements: [ aImpl ], vaTestedBy: [{ ...aRef, sTestKind: "integration" }]
  }), [ aImpl ] );
  const aUnitModel = { vaTestParsed: [{
    ...aTest, vaCall: [{ ...aTest.vaCall[ 0 ], sTestKind: "unit" }]
  }]};
  assert.deepStrictEqual( fvaNoUnitCoverage( aUnitModel, {
    vaImplements: [ aImpl ], vaTestedBy: [{ ...aRef, sTestKind: "unit" }]
  }), [] );

  const aImplB = { sPath: "src/b.js", sId: "s-b", nSourceStartLine: 1,
    nSourceEndLine: 4 };
  const aRefB = { sPath: "src/b.js", sTestPath: "test/a.test.js",
    sTestUnitId: "it-aaaaaa", sTestKind: "integration",
    nSourceStartLine: 1, nSourceEndLine: 4 };
  const aCrossModule = {
    vaTestParsed: [{ sPath: "test/a.test.js", sSideProblem: null,
      vaTestIdentity: [], vaCall: [{
      sKind: "test", sUnitId: "it-aaaaaa", sTestKind: "integration",
      nFirstLine: 2,
      vaIdentity: [{ sId: "it-aaaaaa", sKind: "integration", bWell: true,
        nLine: 2, nStart: 0, sText: "{#it-aaaaaa}" }],
      vaStmt: [{ sId: "s-a" }, { sId: "s-b" }]
    }] }],
    vaCode: [ { sPath: "src/a.js", sText: "const a = 1;" },
      { sPath: "src/b.js", sText: "const b = 1;" } ],
    vaMarker: [],
    aLines: {
      vaImplements: [ aImpl, aImplB ],
      vaTestedBy: [ { ...aRef, sReason: null }, { ...aRefB, sReason: null } ]
    }
  };
  assert.deepStrictEqual( fvaTestIdentityBad( aCrossModule ), [] );
  assert.deepStrictEqual(
    fvaNoUnitCoverage( aCrossModule, aCrossModule.aLines ),
    [ aImpl, aImplB ]
  );
});

// @proves s-5hx2m3
// @proves s-b1hxck
/* {#ut-p6crb0} */ test(
  "remap assigns either prefix-specific test identity placeholder", () => {
  fWriteFixture( "test/kind.test.js", [
    "/* {#ut-?} */ test( \"works\", () => {} );",
    "/* {#it-?} */ test( \"integrates\", () => {} );",
    ""
  ].join( "\n" ));
  const { reader, aModel } = faContextModel( sDirFixture );
  faAssignTestIdentity( reader, aModel, new IdMinter( new Set()));
  const sUpdated = fs.readFileSync(
    path.join( sDirFixture, "test/kind.test.js" ), "utf8"
  );
  assert.match( sUpdated, /\{#ut-[a-z0-9]{6}\}/ );
  assert.match( sUpdated, /\{#it-[a-z0-9]{6}\}/ );
});

// @proves s-2bfaga
/* {#ut-2plz6g} */ test(
  "completeness summary counts each test kind and cross-module "
    + "integrations", () => {
  const aModel = {
    vaSpecParsed: [{ bComplete: false }],
    vaCallTest: [ { sTestKind: "unit" }, { sTestKind: "integration" },
      { sTestKind: "unclassified" } ],
    vaCode: [
      { sPath: "src/a.js", sText: "export const a = 1;" },
      { sPath: "src/b.js", sText: "export const b = 2;" }
    ],
    vaMarker: [],
    aLines: {
      vaImplements: [
        { sPath: "src/a.js", sId: "s-a", sReason: null,
          nSourceStartLine: 1, nSourceEndLine: 2 },
        { sPath: "src/b.js", sId: "s-b", sReason: null,
          nSourceStartLine: 1, nSourceEndLine: 2 }
      ],
      vaTestedBy: [
        { sPath: "src/a.js", sTestUnitId: "t-cross",
          sTestKind: "integration", sReason: null,
          nSourceStartLine: 1, nSourceEndLine: 2 },
        { sPath: "src/b.js", sTestUnitId: "t-cross",
          sTestKind: "integration", sReason: null,
          nSourceStartLine: 1, nSourceEndLine: 2 }
      ]
    }
  };
  const aMap = { vaPlaceholder: [], vaUnproved: [],
    vaNoImplementation: [], vaNoTestUnit: [] };
  assert.match( fsCompletenessLine( aModel, aMap ), new RegExp(
    "1 unit test; 1 integration test; 1 unclassified legacy test unit; "
      + "1 integration test spanning modules"
  ));
});

// @proves s-2bfaga
/* {#ut-htyt7z} */ test(
  "completeness counts only files under configured specification "
    + "directories", () => {
  const aModel = { vaSpecParsed: [
    { sPath: "specs/unfinished.md", bComplete: false },
    { sPath: "intent/human.md", bComplete: false },
    { sPath: "guidance/agent.md", bComplete: false }
  ], vaCallTest: [], vaCode: [], vaMarker: [] };
  const aMap = {
    vaPlaceholder: [], vaUnproved: [], vaNoImplementation: [], vaNoTestUnit: []
  };
  const reader = {
    aConfig: { dirs_specs: [ "specs" ] },
    fvsDirExpanded: () => [ "specs" ]
  };

  assert.match( fsCompletenessLine( aModel, aMap, reader ),
    /^Completeness: 1 incomplete spec;/ );
});
