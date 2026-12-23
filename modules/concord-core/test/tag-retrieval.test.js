"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { spawnSync } = require( "child_process" );
const { fzMain, fzRetrieve } = require( "../scripts/tag-retrieval.js" );
const {
  faParsedRegionNodes, faIndex
} = require( "../scripts/tag-retrieval-index.js" );

// @proves s-20r89c
// @proves s-fby4i7
/* {#ut-v4k8q2} */ test( "the retrieval index derives source regions from parsed model spans", () => {
  const sCode = "header\nconst value = 1;\nnext();\n";
  const sTest = "/* {#ut-123abc} */ test( 'works', () => {} );\n";
  const nTestStart = sTest.indexOf( "/*" );
  const aModel = {
    vaCode: [{ sPath: "src/a.js", sText: sCode }],
    aLines: { vaImplements: [ "s-aaaaaa", "s-bbbbbb" ].map(( sId ) => ({
      sId, sPath: "src/a.js", sPathCode: "src/a.js", sKind: "implements",
      sImplementationId: "12345678", bFileWide: false, sReason: null,
      nSourceStartLine: 2, nSourceEndLine: 4,
    }))},
    vaCodeRef: [{ sPath: "src/a.js", sPathCode: "src/a.js",
      sImplementationId: "12345678", nLine: 1 }],
    vaTestParsed: [{
      sPath: "test/a.test.js", sText: sTest,
      vaTestIdentity: [{ sId: "ut-123abc", nStart: nTestStart, bSide: false }],
      vaCall: [{
        sUnitId: null, nStart: null, nEnd: null,
        nLine: 1, nFirstLine: 1, nLastLine: 1, sBody: "invalid"
      }, {
        sUnitId: "ut-123abc", nStart: sTest.indexOf( "test(" ),
        nEnd: sTest.length, nLine: 1, nFirstLine: 1, nLastLine: 1,
        sBody: "test( 'works', () => {} );"
      }]
    }]
  };

  expect( faParsedRegionNodes( aModel )).toEqual([
    {
      sType: "impl", sKey: "#im-12345678", sPath: "src/a.js",
      nLine: 2, nEndLine: 3, sText: "const value = 1;\nnext();",
      nSnippetStart: sCode.indexOf( "const value" ),
      nSnippetEnd: sCode.length,
    }, {
      sType: "tu", sKey: "ut-123abc", sPath: "test/a.test.js",
      nLine: 1, nEndLine: 1,
      sText: "test( 'works', () => {} );",
      nSnippetStart: sTest.indexOf( "test(" ), nSnippetEnd: sTest.length
    }
  ]);
  const aIndex = faIndex({ aModel, reader: { sDirRoot: "/fixture" } }, {
    sParserFingerprint: "fixture", vaFile: [], vaDirs: [], vaParser: [],
    aSettings: null
  });
  const aTestEntry = new Map( aIndex.vaById ).get( "#ut-123abc" )[ 0 ];
  assert.deepStrictEqual({
    sPath: aTestEntry.sPath, sText: aTestEntry.sText,
    nStartOffset: aTestEntry.nStartOffset,
    nEndOffset: aTestEntry.nEndOffset, bSide: aTestEntry.bSide
  }, {
    sPath: "test/a.test.js", sText: "test( 'works', () => {} );",
    nStartOffset: 0, nEndOffset: sTest.length, bSide: false
  });

  const aSortedIndex = faIndex({
    aModel: {
      vaCode: [
        { sPath: "src/z.js", sText: "first\nsecond\n" },
        { sPath: "src/a.js", sText: "first\nsecond\n" }
      ],
      aLines: { vaImplements: [
        { sId: "s-1", sPath: "src/z.js", sPathCode: "src/z.js",
          sKind: "implements", sImplementationId: "12345678",
          bFileWide: false, sReason: null,
          nSourceStartLine: 1, nSourceEndLine: 2 },
        { sId: "s-2", sPath: "src/a.js", sPathCode: "src/a.js",
          sKind: "implements", sImplementationId: "12345678",
          bFileWide: false, sReason: null,
          nSourceStartLine: 1, nSourceEndLine: 2 }
      ]}
    },
    reader: { sDirRoot: "/fixture" }
  }, {
    sParserFingerprint: "fixture", vaFile: [], vaDirs: [], vaParser: [],
    aSettings: null
  });
  expect( new Map( aSortedIndex.vaById ).get( "#im-12345678" )
    .map(( aEntry ) => aEntry.sPath )).toEqual([ "src/a.js", "src/z.js" ]);
});

const faProject = () => {
  const sTmp = path.join( __dirname, "../../../tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-get-find-" ));
  fs.mkdirSync( path.join( sRoot, ".git" ));
  fs.mkdirSync( path.join( sRoot, "specs" ));
  fs.mkdirSync( path.join( sRoot, "src" ));
  fs.writeFileSync( path.join( sRoot, "concord.json" ), "{}\n" );
  const sPathSpec = path.join( sRoot, "specs", "one.md" );
  const sPathSidecar = sPathSpec + ".concord";
  const sPathCode = path.join( sRoot, "src", "one.js" );
  fs.writeFileSync(
    sPathSpec,
    "first marker content\nsecond line\nmotive text\nguidance text\n"
    + "pointer text\ndefinition text\ninteractive check text\n"
  );
  fs.writeFileSync( sPathCode, "const value = 1;\n" );
  fs.writeFileSync( sPathSidecar, "--- a/specs/one.md\n+++ b/specs/one.md\n" );
  let cModel = 0;
  const fFile = ( sPath, sRel ) => {
    const aStat = fs.statSync( sPath, { bigint: true });
    return {
      sPath: sRel,
      ...( fs.existsSync( sPath + ".concord" )
        ? { sPathSidecar: sRel + ".concord" } : {}),
      nSize: aStat.size.toString(),
      sMtimeNs: aStat.mtimeNs.toString()
    };
  };
  const faModel = () => {
    cModel++;
    const aSpec = fs.existsSync( sPathSpec )
      ? fFile( sPathSpec, "specs/one.md" ) : null;
    const aCode = fFile( sPathCode, "src/one.js" );
    const aReader = {
      sDirRoot: sRoot,
      aConfig: {
        dirs_specs: [ "specs" ], dirs_intents: [], dirs_guidance: [],
        vsDirRead: [ "src" ], vsDirTest: [], vaSuite: []
      },
      fvaSpec: () => aSpec === null ? [] : [ aSpec ],
      fvaTest: () => [],
      faFilesRead: () => ({ vaGuided: [ aCode ] }),
      fvsDirExpanded: ( vaDir ) => vaDir.map(( sDir ) => path.join( sRoot, sDir ))
    };
    return {
      sProblem: null, reader: aReader,
      aModel: { vaMarker: fs.existsSync( sPathSpec ) ? [
        [ "s", "s-abc123", 1, "first marker content\nsecond line" ],
        [ "m", "m-def456", 3, "motive text" ],
        [ "g", "g-ghi789", 4, "guidance text" ],
        [ "p", "p-jkl012", 5, "pointer text" ],
        [ "d", "d-mno345", 6, "definition text" ],
        [ "i", "i-pqr678", 7, "interactive check text" ]
      ].map(([ sType, sId, nLine, sTextRaw ]) => ({
        sType, sId, sPath: "specs/one.md", nLine, sTextRaw,
        bMalformed: false
      })) : [] }
    };
  };
  const fTree = () => ({ vaNode: [
    { sType: "impl", sKey: "#im-12345678", sPath: "src/one.js",
      nLine: 1, nEndLine: 1, sText: "const value = 1;" },
    { sType: "tu", sKey: "ut-123abc", sPath: "test/one.test.js",
      nLine: 1, nEndLine: 1, sText: "test unit source" },
    { sType: "tu", sKey: "it-456def", sPath: "test/integration.test.js",
      nLine: 3, nEndLine: 5, sText: "integration test source" },
    { sType: "tu", sKey: "t-789ghi", sPath: "test/legacy.test.js",
      nLine: 7, nEndLine: 9, sText: "legacy test source" }
  ]});
  return { sRoot, sPathSpec, sPathSidecar, faModel, fTree,
    fnModelCount: () => cModel };
};

const fRun = ( sCommand, vsTag, aProject ) => {
  let sOut = "", sErr = "";
  const cExit = fzRetrieve(
    sCommand, vsTag, aProject.sRoot,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
    { faContextModel: aProject.faModel, faTreeData: aProject.fTree }
  );
  return { cExit, sOut, sErr };
};

// @proves s-j0dluj
// @proves s-esg32h
/* {#ut-bvr22p} */ test( "the retrieval script runs get and find from the project root", () => {
  const sRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/concord-get-find-cli-" )
  );
  try{
    fs.mkdirSync( path.join( sRoot, ".git" ));
    fs.mkdirSync( path.join( sRoot, "specs" ));
    fs.mkdirSync( path.join( sRoot, "intent" ));
    fs.mkdirSync( path.join( sRoot, "guidance" ));
    fs.mkdirSync( path.join( sRoot, "test" ));
    fs.mkdirSync( path.join( sRoot, "src" ));
    fs.writeFileSync( path.join( sRoot, "concord.json" ), JSON.stringify({
      name: "get/find CLI fixture",
      spec_directories: [ "specs" ],
      intent_directories: [ "intent" ],
      guidance_directories: [ "guidance" ],
      languages: [ "javascript" ],
      suites: [{ name: "root", directories: [ "test" ] }],
      read_directories: [ "src" ],
      ignored_directories: [],
      record_file: "tmp/record.json"
    }) + "\n" );
    fs.writeFileSync( path.join( sRoot, "specs", "one.md" ), [
      "# Retrieval fixture", "", "Statement ids: complete", "", "## Content", "",
      "* {#s-abc123} This statement must be returned by get.", ""
    ].join( "\n" ));
    const sScript = path.join( __dirname, "../scripts/tag-retrieval.js" );
    const aGet = spawnSync( process.execPath, [ sScript, "get", "s-abc123" ], {
      cwd: sRoot, encoding: "utf8"
    });
    assert.strictEqual( aGet.status, 0, aGet.stderr );
    assert.match( aGet.stdout, /#s-abc123\n\s+This statement must be returned by get\./ );
    const aFind = spawnSync( process.execPath, [ sScript, "find", "s-abc123" ], {
      cwd: sRoot, encoding: "utf8"
    });
    assert.strictEqual( aFind.status, 0, aFind.stderr );
    assert.match( aFind.stdout, /#s-abc123 specs\/one\.md:L7-L7/ );
    const aUnknown = spawnSync( process.execPath, [ sScript, "unknown" ], {
      cwd: sRoot, encoding: "utf8"
    });
    assert.strictEqual( aUnknown.status, 2 );
    assert.match( aUnknown.stderr, /usage: concord get\|find/ );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-z1scq2
/* {#ut-axtyr6} */ test( "get and find help do not build the tag index", () => {
  let sOut = "", sErr = "";
  const cExit = fzRetrieve(
    "get", [ "--help" ], "/missing/project",
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
    { faContextModel: () => { throw new Error( "index should not load" ); } }
  );
  assert.strictEqual( cExit, 0 );
  assert.strictEqual( sOut, "usage: concord get <tag> [<tag> ...]\n" );
  assert.strictEqual( sErr, "" );
});

// @proves s-c3vnno
// @proves s-o0s1t6
// @proves s-j0dluj
// @proves s-esg32h
/* {#ut-lewqdo} */ test( "get returns tag content and find returns its source range", () => {
  const aProject = faProject();
  try{
    const fRunMain = ( sCommand, vsTag ) => {
      let sOut = "", sErr = "";
      const cExit = fzMain(
        [ sCommand, ...vsTag ], aProject.sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; },
        { faContextModel: aProject.faModel, faTreeData: aProject.fTree }
      );
      return { cExit, sOut, sErr };
    };

    const aGet = fRunMain( "get", [
      "s-abc123", "im-12345678", "ut-123abc", "it-456def", "t-789ghi"
    ]);
    assert.strictEqual( aGet.cExit, 0 );
    assert.match( aGet.sOut, /#s-abc123\nfirst marker content\nsecond line/ );
    assert.match( aGet.sOut, /#im-12345678\nconst value = 1;/ );
    assert.match( aGet.sOut, /#ut-123abc\ntest unit source/ );
    assert.match( aGet.sOut, /#it-456def\nintegration test source/ );
    assert.match( aGet.sOut, /#t-789ghi\nlegacy test source/ );
    assert.strictEqual( aGet.sErr, "" );

    const aFind = fRunMain( "find", [
      "s-abc123", "im-12345678", "ut-123abc", "it-456def", "t-789ghi"
    ]);
    assert.strictEqual( aFind.cExit, 0 );
    assert.strictEqual( aFind.sOut, [
      "#s-abc123 specs/one.md:L1-L2",
      "#im-12345678 src/one.js:L1-L1",
      "#ut-123abc test/one.test.js:L1-L1",
      "#it-456def test/integration.test.js:L3-L5",
      "#t-789ghi test/legacy.test.js:L7-L9",
      ""
    ].join( "\n" ));
    assert.strictEqual( aFind.sErr, "" );
  } finally{
    fs.rmSync( aProject.sRoot, { recursive: true, force: true });
  }
});

// @proves s-ns244i
// @proves s-21k5g0
// @proves s-dbjmdg
// @proves s-u70hpl
// @proves s-fby4i7
// @proves s-s5zllo
// @proves s-ca0ee9
/* {#ut-r3my1z} */ test( "get and find reuse cached entries and refresh after a file changes", () => {
  const aProject = faProject();
  assert.strictEqual( fRun( "get", [ "s-abc123" ], aProject ).cExit, 0 );
  assert.strictEqual( fRun( "find", [ "s-abc123" ], aProject ).cExit, 0 );
  assert.strictEqual( aProject.fnModelCount(), 1 );
  fs.appendFileSync( aProject.sPathSidecar, "+a directive\n" );
  assert.strictEqual( fRun( "find", [ "s-abc123" ], aProject ).cExit, 0 );
  assert.strictEqual( aProject.fnModelCount(), 2 );
  fs.appendFileSync( aProject.sPathSpec, "changed\n" );
  assert.strictEqual( fRun( "get", [ "s-abc123" ], aProject ).cExit, 0 );
  assert.strictEqual( aProject.fnModelCount(), 3 );
  fs.unlinkSync( aProject.sPathSpec );
  const aRemoved = fRun( "get", [ "s-abc123" ], aProject );
  assert.strictEqual( aRemoved.cExit, 1 );
  assert.strictEqual( aProject.fnModelCount(), 4 );
});

// @proves s-iprfr8
// @proves s-93ho05
// @proves s-682lab
// @proves s-vgzlxu
/* {#ut-w43yt4} */ test( "get and find return ordered content and ranges for every indexed tag kind", () => {
  const aProject = faProject();
  const vsTag = [ "s-abc123", "m-def456", "g-ghi789", "p-jkl012",
    "d-mno345", "i-pqr678", "#im-12345678", "ut-123abc",
    "#it-456def" ];
  const aGet = fRun( "get", vsTag, aProject );
  assert.strictEqual( aGet.cExit, 0 );
  assert.strictEqual( aGet.sErr, "" );
  assert.strictEqual( aGet.sOut, [
    [ "#s-abc123", "first marker content\nsecond line" ],
    [ "#m-def456", "motive text" ],
    [ "#g-ghi789", "guidance text" ],
    [ "#p-jkl012", "pointer text" ],
    [ "#d-mno345", "definition text" ],
    [ "#i-pqr678", "interactive check text" ],
    [ "#im-12345678", "const value = 1;" ],
    [ "#ut-123abc", "test unit source" ],
    [ "#it-456def", "integration test source" ]
  ].map(([ sId, sText ]) => sId + "\n" + sText + "\n\n").join( "" ));

  const aFind = fRun( "find", vsTag, aProject );
  assert.strictEqual( aFind.cExit, 0 );
  assert.strictEqual( aFind.sErr, "" );
  assert.strictEqual( aFind.sOut, [
    "#s-abc123 specs/one.md:L1-L2",
    "#m-def456 specs/one.md:L3-L3",
    "#g-ghi789 specs/one.md:L4-L4",
    "#p-jkl012 specs/one.md:L5-L5",
    "#d-mno345 specs/one.md:L6-L6",
    "#i-pqr678 specs/one.md:L7-L7",
    "#im-12345678 src/one.js:L1-L1",
    "#ut-123abc test/one.test.js:L1-L1",
    "#it-456def test/integration.test.js:L3-L5",
    ""
  ].join( "\n" ));
});

// @proves s-cggnr4
// @proves s-eqmhoh
/* {#ut-nhiudl} */ test( "get and find reject invalid batches without partial output", () => {
  const aProject = faProject();
  const aResult = fRun( "get", [ "s-abc123", "s-missing" ], aProject );
  assert.strictEqual( aResult.cExit, 1 );
  assert.strictEqual( aResult.sOut, "" );
  assert.match( aResult.sErr, /s-missing does not resolve/ );
  assert.strictEqual( fRun( "find", [], aProject ).cExit, 2 );

  const sFailureRoot = fs.mkdtempSync(
    path.join( __dirname, "../../../tmp/concord-get-find-failure-" )
  );
  fs.mkdirSync( path.join( sFailureRoot, ".git" ));
  let sError = "";
  try{
    const nExit = fzRetrieve( "get", [ "s-abc123" ], sFailureRoot,
      () => {}, ( sText ) => { sError += sText; }, {
        faContextModel: () => ({ sProblem: "fixture index failure" })
      }
    );
    assert.equal( nExit, 2 );
    assert.match( sError, /fixture index failure/ );
  }
  finally{
    fs.rmSync( sFailureRoot, { recursive: true, force: true });
  }
});
