"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faGraph, faArgs, fnEstimateTokens, faSelectDetails, fzContext } = require(
  "../scripts/context.js"
);
const { faContextModel, fsHashForText, fsNormal } = require(
  "../scripts/spec-map.js"
);
const { fWriteConcord } = require( "./concord-fixture.js" );
const sDirRepo = path.join( __dirname, ".." );
const sDetailedIntent = (
  "Human request: create a focused context pack for the Concord project using "
  + "the incoming task description and the existing intent records.\n\n"
  + "Include the relevant behavior, affected subsystem, expected outcome, and "
  + "constraints so an architect can trace linked specifications before "
  + "deciding how to change the design."
);
const sUnrelatedDetailedIntent = (
  "Create a botanical herbarium catalog for indexing specimens by cultivar, "
  + "foliar morphology, rhizome type, phenology, geographic provenance, "
  + "collection season, and preservation medium. Researchers need filters "
  + "that support taxonomic comparison and field inventory reconciliation.\n\n"
  + "The request concerns herbarium materials and specimen metadata, with "
  + "workflows for search, comparison, and export for field surveys. Preserve "
  + "accession identifiers and treat data schemas, storage, display details, "
  + "and export formats as undecided."
);

const faMarker = ( sType, sId, sText = "text" ) => ({
  sType, sId, sPath: `${sType}/${sId}.md`, nLine: 1,
  sTextRaw: sText, sToken: `{#${sType}-${sId}} `, sTextIncluded: sText
});

const fModel = () => {
  const aSeed = faMarker( "m", "seed01", "Improve Bash coverage" );
  const aSibling = faMarker( "m", "sibling", "Add Bash coverage reporting" );
  const aS1 = faMarker( "s", "aaaaaa", "First statement" );
  const aS2 = faMarker( "s", "bbbbbb", "Second statement" );
  const aS3 = faMarker( "s", "cccccc", "Included statement" );
  const aList = ( aMarker, ...vaRoot ) => ({
    aMarker, sReason: null,
    vaRef: vaRoot.map(( aTarget ) => ({ aTarget }))
  });
  const aTest = {
    sPath: "test/feature.test.js", sText: "test source",
    vaCall: [{
      sKind: "test", nLine: 3, nFirstLine: 4, nLastLine: 4,
      sUnitId: "t-1234ab", sName: "covers both", sBody: "test source",
      vaStmtCounted: [{ sId: "aaaaaa" }, { sId: "bbbbbb" }]
    }, {
      sKind: "test", nLine: 8, nFirstLine: 9, nLastLine: 10,
      sUnitId: "t-654321", sName: "unrelated", sBody: "unrelated test",
      vaStmtCounted: [{ sId: "zzzzzz" }]
    }],
    vaLink: [{ sReason: null, sId: "aaaaaa" }]
  };
  const aCode = { sPath: "src/feature.js", sText: "code source" };
  return {
    aSeed, aSibling, aS1, aS2, aS3, aTest, aCode,
    aModel: {
      vaMarker: [ aSeed, aSibling, aS1, aS2, aS3 ],
      avaMarkerForId: new Map([
        [ "seed01", [ aSeed ] ], [ "sibling", [ aSibling ] ]
      ]),
      aRootRefs: {
        vaList: [
          aList( aS1, aSeed ),
          aList( aS2, aSibling ),
          aList( aS3, aSibling ),
          aList( aS1, aSeed, aSibling, null )
        ],
        vaInclusion: [{
          sReason: null, aTarget: aS2, aMarker: aS3
        }]
      },
      vaTestParsed: [ aTest, {
        sPath: "test/manual.test.js", sText: "manual test file", vaCall: []
      } ],
      aLines: {
        vaImplements: [{
          sId: "aaaaaa", sPath: "src/feature.js", nLine: 1,
          nSourceStartLine: 1, nSourceEndLine: 2
        }],
        vaTestedBy: [{
          sKind: "tested-by", sReason: null,
          sPath: "src/feature.js", sTarget: "test/manual.test.js", nLine: 2,
          sTestPath: "test/manual.test.js"
        }, {
          sKind: "tested-by", sReason: null,
          sPath: "src/feature.js", sTarget: "#t-1234ab",
          sTestPath: "test/feature.test.js", sTestUnitId: "t-1234ab",
          nLine: 3
        }]
      },
      vaCode: [ aCode ],
      vaCodeRef: []
    }
  };
};

// @proves s-5rpo9u@633cf2e
/* {#t-nxrhhz} */ test( "context arguments validate role, text intent and positive budget", () => {
  assert.deepStrictEqual( faArgs([
    "--for", "fixer", "--intent", "Add Bash coverage", "--budget", "1000"
  ]), { sRole: "fixer", sIntent: "Add Bash coverage", nBudget: 1000 });
  assert.deepStrictEqual( faArgs([ "--help" ]), { bHelp: true });
  for( const vaArg of [
    [], [ "--for", "reviewer", "--intent", "Add Bash coverage", "--budget", "10" ],
    [ "--for", "fixer", "--intent", "   ", "--budget", "10" ],
    [ "--for", "fixer", "--intent", "m-abcdef", "--budget", "0" ],
    [ "--for", "fixer", "--intent", "   ", "--budget", "10" ],
    [ "--for", "fixer", "--intent", "m-abcdef", "--budget", "99999999999999999999999" ],
    [ "--bad", "fixer", "--intent", "m-abcdef", "--budget", "10" ],
    [ "--for", "fixer", "--for", "architect", "--budget", "10" ]
  ]){
    assert.strictEqual( faArgs( vaArg ), null );
  }
});

// @proves s-l7o3mk@ff8dad2
// @proves s-e2p7qo@e02b394
// @proves s-lcw0l7@01524c4
// @proves s-ixtkjn@9b9db2e
// @proves s-em1ktd@4384a7c
// @proves s-fy8szt@a15e79e
/* {#t-jn56nh} */ test( "context graph follows motive, statement, sibling motive and inclusion links once", () => {
  const { aModel } = fModel();
  const aGraph = faGraph( aModel, "Add Bash coverage", "architect" );
  assert.strictEqual( aGraph.sProblem, null );
  const vaKeys = aGraph.vaNode.map(( aNode ) => aNode.sKey).sort();
  assert.deepStrictEqual( vaKeys, [
    "sibling", "seed01", "aaaaaa", "bbbbbb", "cccccc",
    "src/feature.js", "src/feature.js:L1-L1@1", "t-1234ab",
    "test/manual.test.js"
  ].sort());
  const aIncluded = aGraph.vaNode.find(( aNode ) => aNode.sKey === "cccccc");
  assert.ok( aIncluded.vsVia.includes( "s:bbbbbb" ));
  assert.strictEqual(
    aGraph.vaNode.filter(( aNode ) => aNode.sKey === "aaaaaa").length, 1
  );
  assert.strictEqual(
    aGraph.vaNode.find(( aNode ) => aNode.sKey === "sibling").nIntentMatch, 3
  );
  assert.strictEqual(
    aGraph.vaNode.find(( aNode ) => aNode.sKey === "seed01").nIntentMatch, 2
  );
  const aSingleTerm = faGraph( aModel, "Bash", "architect" );
  assert.strictEqual(
    aSingleTerm.vaNode.filter(( aNode ) => aNode.nIntentMatch !== undefined).length,
    2
  );
  const aStopWords = faGraph( aModel, "the and is", "architect" );
  assert.deepStrictEqual( aStopWords.vsIntentTerms, [] );
  assert.deepStrictEqual( aStopWords.vaNode, [] );
});

// @proves s-7bh252@2251185
// @proves s-hux5ev@ce910fd
/* {#t-39rpji} */ test( "context details for a diff-sidecar region use original target lines", () => {
  const aMotive = faMarker( "m", "seed01", "Create a sidecar context detail" );
  const aStatement = faMarker( "s", "aaaaaa", "The region implements this rule." );
  const aList = {
    aMarker: aStatement, sReason: null, vaRef: [{ aTarget: aMotive }]
  };
  const aCode = {
    sPath: "src/artifact.json",
    sText: "first\n@implements s-aaaaaa@1234567\nsecond\n",
    sTextTarget: "first\nsecond\n",
    bSide: true,
    vnLineMap: [ 1, null, 2 ]
  };
  const aGraph = faGraph({
    vaMarker: [ aMotive, aStatement ],
    aRootRefs: { vaList: [ aList ], vaInclusion: [] },
    vaTestParsed: [],
    aLines: {
      vaImplements: [{
        sId: "aaaaaa", sPath: "src/artifact.json", nLine: 2,
        nSourceStartLine: 3, nSourceEndLine: 4
      }],
      vaTestedBy: []
    },
    vaCode: [ aCode ],
    vaCodeRef: []
  }, "Create a sidecar context detail", "fixer" );
  const aCodeNode = aGraph.vaNode.find(( aNode ) => (
    aNode.sType === "c" && aNode.sPath === "src/artifact.json"
      && aNode.sContent !== undefined
  ));
  assert.ok( aCodeNode );
  assert.match( aCodeNode.sContent, /2: second/ );
  assert.doesNotMatch( aCodeNode.sContent, /first|@implements/ );

  const aTargetRangeModel = structuredClone({
    vaMarker: [ aMotive, aStatement ],
    aRootRefs: { vaList: [ aList ], vaInclusion: [] },
    vaTestParsed: [],
    aLines: {
      vaImplements: [{
        sId: "aaaaaa", sPath: "src/artifact.json", nLine: 2,
        nSourceStartLine: 1, nSourceEndLine: 2,
        bSourceTargetRange: true
      }],
      vaTestedBy: []
    },
    vaCode: [ aCode ],
    vaCodeRef: []
  });
  const aTargetRangeGraph = faGraph(
    aTargetRangeModel, "Create a sidecar context detail", "fixer"
  );
  const aTargetRangeNode = aTargetRangeGraph.vaNode.find(( aNode ) => (
    aNode.sType === "c" && aNode.sContent !== undefined
  ));
  assert.match( aTargetRangeNode.sContent, /1: first/ );
});

// @proves s-mx8w34@3474c2d
/* {#t-efwmlj} */ test( "context orders matched motives, equal-distance nodes, and node types", () => {
  const aMotive = ( sId, sText ) => faMarker( "m", sId, sText );
  const aHighZ = aMotive(
    "z-high", "Human request create focused context pack Concord project"
  );
  const aHighA = aMotive(
    "a-high", "Human request create focused context pack Concord project"
  );
  const aLow = aMotive( "low", "Human request" );
  const aStatementZ = faMarker( "s", "z-statement", "Later statement" );
  const aStatementA = faMarker( "s", "a-statement", "Earlier statement" );
  const aModel = {
    vaMarker: [ aHighZ, aHighA, aLow, aStatementZ, aStatementA ],
    aRootRefs: {
      vaList: [{
        aMarker: aStatementZ, sReason: null, vaRef: [{ aTarget: aHighZ }]
      }, {
        aMarker: aStatementA, sReason: null, vaRef: [{ aTarget: aHighA }]
      }],
      vaInclusion: []
    },
    vaTestParsed: [{
      sPath: "test/a.test.js", sText: "test source",
      vaCall: [{
        sKind: "test", nLine: 1, nFirstLine: 2, nLastLine: 3,
        sUnitId: "t-order1", sName: "ordered test", sBody: "test source",
        vaStmtCounted: [{ sId: "a-statement" }]
      }]
    }],
    aLines: {
      vaImplements: [{
        sId: "a-statement", sPath: "src/a.js", nLine: 1,
        nSourceStartLine: 1, nSourceEndLine: 2
      }],
      vaTestedBy: []
    },
    vaCode: [{ sPath: "src/a.js", sText: "code source\n" }]
  };
  let sOut = "";
  let sErr = "";
  assert.strictEqual(fzContext([
    "--for", "fixer", "--intent", sDetailedIntent, "--budget", "10000"
  ], ".", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
    faContextModel: () => ({ sProblem: null, aModel })
  }), 0, sErr );
  const sDetail = sOut.match( /## Detailed nodes\n\n([\s\S]*?)\n## Pointers/ )[ 1 ];
  const vsId = Array.from(sDetail.matchAll( /^### \[\w\] ([^\n]+)/gm ),
    ( aMatch ) => aMatch[ 1 ]
  );
  assert.deepStrictEqual( vsId, [
    "a-high", "z-high", "low", "a-statement", "z-statement",
    "t-order1", "src/a.js:L1-L1@1"
  ] );
});

// @proves s-1ig26d@fec8eec
// @proves s-qb1zch@03ac1b1
// @proves s-qi3gai@63b2ad5
// @proves s-prordk@e9ad752
// @proves s-7bh252@2251185
/* {#t-qn06ex} */ test( "fixers get linked tests and implementations while architects get pointers", () => {
  const { aModel } = fModel();
  const aFixer = faGraph( aModel, "Add Bash coverage", "fixer" );
  const vsRootGraphKeys = aFixer.vaNode
    .filter(( aNode ) => [ "m", "s" ].includes( aNode.sType ))
    .map(( aNode ) => aNode.sType + ":" + aNode.sKey)
    .sort();
  assert.deepStrictEqual( vsRootGraphKeys, [
    "m:seed01", "m:sibling", "s:aaaaaa", "s:bbbbbb", "s:cccccc"
  ]);
  const aTest = aFixer.vaNode.find(( aNode ) => (
    aNode.sKey === "t-1234ab"
  ));
  const aManualTest = aFixer.vaNode.find(( aNode ) => (
    aNode.sKey === "test/manual.test.js"
  ));
  const aCode = aFixer.vaNode.find(( aNode ) => (
    aNode.sType === "c" && aNode.sContent !== undefined
  ));
  assert.strictEqual(
    aTest.sContent, "// test/feature.test.js:L4-L4\ntest source"
  );
  assert.ok( !aFixer.vaNode.some(( aNode ) => aNode.sKey === "t-654321" ));
  assert.strictEqual(
    aManualTest.sContent, "// test/manual.test.js\nmanual test file"
  );
  assert.strictEqual(
    aCode.sContent, "1: code source"
  );
  assert.ok( aTest.vaLocation.length >= 1 );
  assert.ok( aTest.vaLocation.some(( aLocation ) => (
    aLocation.sRelation === "@tested-by"
      && aLocation.sUnitId === "t-1234ab"
  )));
  assert.ok( aManualTest.vaLocation.some(( aLocation ) => (
    aLocation.sRelation === "@tested-by"
  )));
  const aArchitect = faGraph( aModel, "Add Bash coverage", "architect" );
  assert.ok( aArchitect.vaNode.some(( aNode ) => aNode.sType === "t"));
  assert.ok( aArchitect.vaNode.some(( aNode ) => (
    aNode.sKey === "t-1234ab"
  )));
  assert.ok( aArchitect.vaNode.some(( aNode ) => aNode.sType === "c"));
  assert.ok( aArchitect.vaNode.some(( aNode ) => (
    aNode.sKey === "test/manual.test.js"
  )));
  assert.strictEqual(
    aArchitect.vaNode.find(( aNode ) => aNode.sType === "t").sContent,
    undefined
  );

  const aMismatchedTestProof = structuredClone( aModel );
  aMismatchedTestProof.aLines.vaTestedBy = [
    aMismatchedTestProof.aLines.vaTestedBy[ 1 ]
  ];
  aMismatchedTestProof.vaTestParsed[ 0 ].vaLink = [
    { sReason: null, sId: "bbbbbb" }
  ];
  const aMismatchGraph = faGraph(
    aMismatchedTestProof, "Add Bash coverage", "fixer"
  );
  const aMismatchTestNode = aMismatchGraph.vaNode.find(( aNode ) => (
    aNode.sKey === "t-1234ab"
  ));
  assert.ok( aMismatchTestNode );
  assert.ok( aMismatchTestNode.vaLocation.some(( aLocation ) => (
    aLocation.sRelation === "@tested-by"
  )));
});

// @proves s-qb1zch@03ac1b1
/* {#t-oehnv5} */ test( "context keeps implementation regions separate under their source file", () => {
  const { aModel } = fModel();
  aModel.vaCode[ 0 ].sText = "first region\nsecond region\n";
  aModel.aLines.vaImplements.push({
    sId: "bbbbbb", sPath: "src/feature.js", nLine: 4,
    nScopeLine: 4, nSourceStartLine: 2, nSourceEndLine: 3,
    nRegionStart: 40, nRegionEnd: 60, bFileWide: false
  });
  const aFixer = faGraph( aModel, "Add Bash coverage", "fixer" );
  const aFile = aFixer.vaNode.find(( aNode ) => (
    aNode.sType === "c" && aNode.sKey === "src/feature.js"
  ));
  const aFirstRegion = aFixer.vaNode.find(( aNode ) => (
    aNode.sType === "c" && aNode.sKey === "src/feature.js:L1-L1@1"
  ));
  const aSecondRegion = aFixer.vaNode.find(( aNode ) => (
    aNode.sType === "c" && aNode.sKey === "src/feature.js:L2-L2@40"
  ));
  assert.ok( aFile );
  assert.strictEqual( aFile.sContent, undefined );
  assert.ok( aFirstRegion );
  assert.ok( aSecondRegion );
  assert.match( aFirstRegion.sContent, /first region/ );
  assert.doesNotMatch( aFirstRegion.sContent, /second region/ );
  assert.match( aSecondRegion.sContent, /second region/ );
  assert.doesNotMatch( aSecondRegion.sContent, /first region/ );
  const aSelected = faSelectDetails({
    sRole: "fixer", sIntent: "m-abcdef", nBudget: 200
  }, [
    { ...aFirstRegion, sContent: "x".repeat( 1000 ) },
    aSecondRegion
  ]);
  assert.strictEqual( aSelected.sProblem, null );
  assert.match( aSelected.aPack.sOut, /second region/ );
  assert.doesNotMatch( aSelected.aPack.sOut, /x{100}/ );

  const { aModel: aWideModel } = fModel();
  aWideModel.aLines.vaImplements[ 0 ].bFileWide = true;
  aWideModel.vaCode[ 0 ].sText = "whole file\nsecond line\n";
  const aWideGraph = faGraph( aWideModel, "Add Bash coverage", "fixer" );
  const aWideFile = aWideGraph.vaNode.find(( aNode ) => (
    aNode.sType === "c" && aNode.sKey === "src/feature.js"
  ));
  assert.match( aWideFile.sContent, /1: whole file\n2: second line/ );
  assert.ok( !aWideGraph.vaNode.some(( aNode ) => (
    aNode.sType === "c" && aNode.sKey.includes( "@" )
  )));
});

// @proves s-1ig26d@fec8eec
/* {#t-bhmf3m} */ test( "fixers get an interactive check linked to the same implementation region", () => {
  const { aModel } = fModel();
  const aCheck = faMarker(
    "i", "check01", "**Do:** open the page. **Look for:** the feature."
  );
  aModel.vaMarker.push( aCheck );
  aModel.aLines.vaImplements[ 0 ].nSourceStartLine = 1;
  aModel.aLines.vaImplements[ 0 ].nSourceEndLine = 5;
  aModel.aLines.vaChecks = [{
    sKind: "checks", sReason: null, sId: aCheck.sId,
    sPath: "src/feature.js", nLine: 3,
    nSourceStartLine: 2, nSourceEndLine: 5
  }];
  const aFixer = faGraph( aModel, "Add Bash coverage", "fixer" );
  const aInteractive = aFixer.vaNode.find(( aNode ) => aNode.sType === "i");
  assert.ok( aInteractive );
  assert.match( aInteractive.sContent, /Look for/ );
  assert.ok( aInteractive.vsVia.some(( sVia ) => (
    sVia.startsWith( "c:src/feature.js|" )
  )));
});

// @proves s-y0zs35@09f15af
/* {#t-l4op7t} */ test( "context help and invalid arguments return documented statuses", () => {
  let sOut = "";
  let sErr = "";
  assert.strictEqual(
    fzContext([ "--help" ], ".", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }),
    0
  );
  assert.match( sOut, /usage: concord context/ );
  assert.strictEqual( sErr, "" );
  assert.strictEqual(
    fzContext([], ".", () => {}, ( s ) => { sErr += s; }), 2
  );
  assert.match( sErr, /usage: concord context/ );
  sErr = "";
  assert.strictEqual(fzContext([
    "--for", "architect", "--intent", sDetailedIntent, "--budget", "20"
  ], ".", () => {}, ( s ) => { sErr += s; }, {
    faContextModel: () => ({ sProblem: "bad project settings" })
  }), 2 );
  assert.match( sErr, /bad project settings/ );
});

// @proves s-y0zs35@09f15af
// @proves s-64jr5f@c78e578
// @proves s-gmkk0o@cb2b2b5
// @proves s-rq77hv@1f9748a
// @proves s-5rpo9u@633cf2e
// @proves s-fy8szt@a15e79e
/* {#t-jtxnfz} */ test( "context emits a Markdown pack and rejects a budget below the pointer minimum", () => {
  const aMotive = faMarker( "m", "m-abcdef", "Human request" );
  const aStatement = faMarker( "s", "s-aaaaaa", "A supported behavior" );
  const aModel = {
    vaMarker: [ aMotive, aStatement ],
    avaMarkerForId: new Map([[ "m-abcdef", [ aMotive ] ]]),
    aRootRefs: {
      vaList: [{
        aMarker: aStatement, sReason: null,
        vaRef: [{ aTarget: aMotive }]
      }],
      vaInclusion: []
    },
    vaTestParsed: [],
    aLines: { vaImplements: [] }, vaCode: [], vaCodeRef: []
  };
  const fRun = ( nBudget ) => {
    let sOut = "";
    let sErr = "";
    const cExit = fzContext([
      "--for", "architect", "--intent", sDetailedIntent,
      "--budget", String( nBudget )
    ], ".", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
      faContextModel: () => ({ sProblem: null, aModel })
    });
    return { cExit, sOut, sErr };
  };
  const aSuccess = fRun( 1000 );
  assert.strictEqual( aSuccess.cExit, 0, aSuccess.sErr );
  assert.match( aSuccess.sOut, /# Concord context pack/ );
  assert.match( aSuccess.sOut, /\[m\] m-abcdef/ );
  assert.match( aSuccess.sOut, /\[s\] s-aaaaaa/ );
  assert.match( aSuccess.sOut, /Intent match: 2\/\d+ terms/ );
  assert.match( aSuccess.sOut,
    /Intent match: 2\/\d+ terms \(0\.\d{2}\); human, request/
  );
  assert.match( aSuccess.sOut, /Source: m\/m-abcdef\.md:1/ );
  assert.match( aSuccess.sOut, /via: m:m-abcdef/ );
  const aTooSmall = fRun( 1 );
  assert.strictEqual( aTooSmall.cExit, 1 );
  assert.strictEqual( aTooSmall.sOut, "" );
  assert.match( aTooSmall.sErr, /pointer manifest/ );
  let sErr = "";
  let sOut = "";
  assert.strictEqual(fzContext([
    "--for", "architect", "--intent",
    "Create an HTML interface for human navigation of the Concord tree",
    "--budget", "1000"
  ], ".", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
    faContextModel: () => { throw new Error( "sparse intent reached map load" ); }
  }), 2 );
  assert.strictEqual( sOut, "" );
  assert.match( sErr, /provided intent is too sparse/ );
  assert.match( sErr, /2–3 complete paragraphs/ );
  const sShortMultiParagraphIntent = "Add common Lisp coverage.\\n\\n"
    + "Ensure tests exercise parsing and report useful failures.";
  sErr = "";
  sOut = "";
  assert.strictEqual(fzContext([
    "--for", "architect", "--intent", sShortMultiParagraphIntent,
    "--budget", "1000"
  ], ".", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
    faContextModel: () => { throw new Error( "short intent reached map load" ); }
  }), 2 );
  assert.strictEqual( sOut, "" );
  assert.match( sErr, /provided intent is too sparse/ );
  assert.match( sErr, /2–3 complete paragraphs/ );
  sErr = "";
  assert.strictEqual(fzContext([
    "--for", "architect", "--intent", sUnrelatedDetailedIntent, "--budget", "1000"
  ], ".", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
    faContextModel: () => ({ sProblem: null, aModel })
  }), 2 );
  assert.strictEqual( sOut, "" );
  assert.match( sErr, /no recorded motives matched this intent/ );
  assert.match( sErr, /2–3 complete paragraphs/ );
  assert.match( sErr, /underlying capability or domain, affected area, desired outcome/ );
  assert.match( sErr, /do not invent requirements/ );
  assert.strictEqual(fzContext([
    "--for", "architect", "--intent", sDetailedIntent, "--budget", "1000"
  ], ".", () => {}, ( s ) => { sErr = s; }, {
    faContextModel: () => { throw new Error( "reader failed" ); }
  }), 1 );
  assert.match( sErr, /reader failed/ );
});

// @proves s-mx8w34@3474c2d
// @proves s-iokfxu@5f70048
// @proves s-7bh252@2251185
// @proves s-rj5i3n@d325e54
// @proves s-1fnspp@7c09551
// @proves s-hxpbqi@bda9cc2
// @proves s-2mr2du@88ac91a
// @proves s-iucepc@5e8c3e9
// @proves s-rq77hv@1f9748a
/* {#t-4t2cyh} */ test( "context packs keep required pointers and spend remaining budget on whole details", () => {
  const aArgs = {
    sRole: "fixer", sIntent: "m-abcdef", nBudget: 170
  };
  const vaNode = [
    {
      sType: "m", sKey: "m-abcdef", sPath: "intent/a.md", nDistance: 0,
      vsVia: [], vaLocation: [], aMarker: faMarker( "m", "abcdef", "seed" )
    },
    {
      sType: "s", sKey: "s-aaaaaa", sPath: "spec/a.md", nDistance: 1,
      vsVia: [ "m:m-abcdef" ], vaLocation: [],
      aMarker: faMarker( "s", "aaaaaa", "statement" )
    },
    {
      sType: "t", sKey: "test/a.test.js", sPath: "test/a.test.js",
      nDistance: 2, vsVia: [ "s:s-aaaaaa" ],
      vaLocation: [{
        nLine: 5, sName: "guards behavior", vsStatement: [ "s-aaaaaa" ],
        sRelation: "@proves"
      }], sContent: "test body"
    },
    {
      sType: "c", sKey: "src/a.js", sPath: "src/a.js", nDistance: 2,
      vsVia: [ "s:s-aaaaaa" ],
      vaLocation: [{ nLine: 9, sId: "s-aaaaaa" }],
      sContent: "x".repeat( 1000 )
    }
  ];
  const aSelection = faSelectDetails( aArgs, vaNode );
  assert.strictEqual( aSelection.sProblem, null );
  assert.ok( aSelection.aPack.nEstimate <= aArgs.nBudget );
  assert.match( aSelection.aPack.sOut, /Estimated output: \d+ tokens/ );
  assert.match( aSelection.aPack.sOut, /\[m\] m-abcdef/ );
  assert.match( aSelection.aPack.sOut, /guards behavior/ );
  assert.match( aSelection.aPack.sOut, /\[c\] src\/a\.js/ );
  assert.match( aSelection.aPack.sOut, /implements s-aaaaaa/ );
  assert.match( aSelection.aPack.sOut, /test\/a\.test\.js:5.*guards behavior/ );
  assert.match( aSelection.aPack.sOut, /src\/a\.js:9 implements s-aaaaaa/ );
  assert.match( aSelection.aPack.sOut, /via s:s-aaaaaa/ );
  assert.match( aSelection.aPack.sOut, /distance 2/ );
  for( const sLabel of [
    "[m] m-abcdef", "[s] s-aaaaaa", "[t] test/a.test.js", "[c] src/a.js"
  ]){
    expect( aSelection.aPack.sOut.split( sLabel ).length - 1 ).toBe( 1 );
  }
  const aArchitectSelection = faSelectDetails(
    { ...aArgs, sRole: "architect" }, vaNode
  );
  assert.strictEqual( aArchitectSelection.sProblem, null );
  assert.ok( aArchitectSelection.aPack.sOut.includes(
    "## Pointers\n\n- [t] test/a.test.js"
  ));
  assert.ok( aArchitectSelection.aPack.sOut.includes(
    "- [c] src/a.js"
  ));
  assert.doesNotMatch( aArchitectSelection.aPack.sOut, /test body/ );
  assert.doesNotMatch( aArchitectSelection.aPack.sOut, /x{1000}/ );
  assert.strictEqual( fnEstimateTokens( "1234" ), 1 );
  assert.strictEqual(
    faSelectDetails({ ...aArgs, nBudget: 1 }, vaNode ).sProblem.startsWith(
      "budget 1 is too small"
    ), true
  );
  const aVerbatimMotive = faSelectDetails({
    sRole: "fixer", sIntent: "m-abcdef", nBudget: 1000
  }, [{
    sType: "m", sKey: "m-literal", sPath: "intent/literal.md",
    nDistance: 0, vsVia: [], vaLocation: [],
    aMarker: { sType: "m", sTextRaw: "  verbatim motive  " }
  }]);
  assert.match( aVerbatimMotive.aPack.sOut, /```\n  verbatim motive  \n```/ );
  const aFenced = faSelectDetails({ ...aArgs, nBudget: 1000 }, [{
    sType: "c", sKey: "src/fenced.js", sPath: "src/fenced.js", nDistance: 1,
    vsVia: [ "s:s-aaaaaa" ], vaLocation: [{ nLine: 1, sId: "s-aaaaaa" }],
    sContent: "const s = `\n```\n`;"
  }]);
  assert.strictEqual( aFenced.sProblem, null );
  assert.match( aFenced.aPack.sOut, /````/ );
  assert.match( aFenced.aPack.sOut, /const s = `/ );
});

/* {#t-ya0m34} */ test( "context tries later detail after an earlier node exceeds the remaining budget", () => {
  const aSelection = faSelectDetails({
    sRole: "fixer", sIntent: "m-abcdef", nBudget: 400
  }, [{
    sType: "m", sKey: "m-abcdef", sPath: "intent/a.md", nDistance: 0,
    vsVia: [], vaLocation: [],
    aMarker: faMarker( "m", "abcdef", "seed" )
  }, {
    sType: "c", sKey: "src/large.js", sPath: "src/large.js",
    nDistance: 1, vsVia: [ "s:s-aaaaaa" ], vaLocation: [],
    sContent: "oversized ".repeat( 1000 )
  }, {
    sType: "i", sKey: "i-small01", sPath: "specs/checks.md", nDistance: 2,
    vsVia: [ "s:s-aaaaaa" ], vaLocation: [],
    sContent: "small manual check detail"
  }]);
  assert.strictEqual( aSelection.sProblem, null );
  const sDetail = aSelection.aPack.sOut.match(
    /## Detailed nodes\n\n([\s\S]*?)\n## Pointers/
  )[ 1 ];
  assert.match( sDetail, /\[i\] i-small01/ );
  assert.match( sDetail, /small manual check detail/ );
  assert.doesNotMatch( sDetail, /oversized/ );
  assert.match( aSelection.aPack.sOut, /- \[c\] src\/large\.js/ );
});

// @proves s-y0zs35@09f15af
// @proves s-7bh252@2251185
// @proves s-5rpo9u@633cf2e
/* {#t-56co0i} */ test( "context builds a pack from a project's configuration and Concord artifacts", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp", "context-fixture-" ));
  try{
    fWriteConcord( sRoot, {
      spec_directories: [ "specs" ],
      intent_directories: [ "intent" ],
      read_directories: [ "specs", "intent", "test" ]
    });
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "intent" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    const sTestSource = 'test( "sample", () => {} );\n';
    fs.writeFileSync( path.join( sRoot, "test", "sample.test.js" ), sTestSource );
    const sMotiveSource = "* {#m-ctx001} "
      + sDetailedIntent.replace( /\s+/g, " " ) + "\n";
    fs.writeFileSync( path.join( sRoot, "intent", "task.md" ), sMotiveSource );
    const aLoaded = faContextModel( sRoot );
    assert.strictEqual( aLoaded.sProblem, null );
    assert.strictEqual( aLoaded.aModel.avaMarkerForId.size, 1 );
    assert.strictEqual(
      aLoaded.aModel.vaTestParsed[ 0 ].sText, sTestSource
    );
    let sOut = "";
    let sErr = "";
    const cExit = fzContext([
      "--for", "architect", "--intent", sDetailedIntent, "--budget", "5000"
    ], sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; });
    assert.strictEqual( cExit, 0, sErr );
    assert.match( sOut, /# Concord context pack/ );
    assert.match( sOut, /m-ctx001/ );
    assert.match( sOut, /Human request: create a focused context pack/ );
    assert.strictEqual(
      fs.readFileSync( path.join( sRoot, "intent", "task.md" ), "utf8" ),
      sMotiveSource
    );
    fs.writeFileSync( path.join( sRoot, "concord.json" ), "not JSON\n" );
    assert.match( faContextModel( sRoot ).sProblem, /concord\.json/ );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-l6m7tk@963a055
/* {#t-15d5b3} */ test( "context represents an unmarked relevant test call as a whole-file node", () => {
  const { aModel } = fModel();
  aModel.vaTestParsed.push({
    sPath: "test/legacy.test.js",
    sText: "// legacy test source\nfunction legacyBehavior() {}\n",
    vaCall: [{
      sKind: "test", nLine: 11, nFirstLine: 12, nLastLine: 14,
      sName: "legacy behavior", sBody: "legacy test body",
      vaStmtCounted: [{ sId: "aaaaaa" }]
    }]
  });

  const aGraph = faGraph( aModel, "Improve Bash coverage", "fixer" );
  const aLegacyTest = aGraph.vaNode.find(( aNode ) => (
    aNode.sType === "t" && aNode.sKey === "test/legacy.test.js"
  ));
  assert.ok( aLegacyTest );
  assert.match( aLegacyTest.sContent, /legacy test source[\s\S]*legacyBehavior/ );
  assert.deepStrictEqual( aLegacyTest.vaLocation, [{
    nLine: 12, nStartLine: 12, nEndLine: 14,
    sName: "legacy behavior", vsStatement: [ "aaaaaa" ]
  }]);
  assert.strictEqual(
    aGraph.vaNode.some(( aNode ) => aNode.sKey === undefined), false
  );
});

// @proves s-1ig26d@fec8eec
/* {#t-ctx001} */ test( "context follows a parsed tested-by link to its specific test unit", () => {
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp", "context-tested-by-" ));
  try{
    fWriteConcord( sRoot, {
      spec_directories: [ "specs" ],
      intent_directories: [ "intent" ],
      read_directories: [ "specs", "intent", "src", "test" ]
    });
    fs.mkdirSync( path.join( sRoot, "specs" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "intent" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "src" ), { recursive: true });
    fs.mkdirSync( path.join( sRoot, "test" ), { recursive: true });
    fs.writeFileSync(
      path.join( sRoot, "intent", "task.md" ),
      "* {#m-ctx001} " + sDetailedIntent.replace( /\s+/g, " " ) + "\n"
    );
    fs.writeFileSync(
      path.join( sRoot, "specs", "feature.md" ),
      "* {#s-aaaaaa <m-ctx001} Implemented behavior.\n"
    );
    const sHashImplementation = fsHashForText( fsNormal(
      "Implemented behavior."
    ));
    fs.writeFileSync(
      path.join( sRoot, "src", "feature.js" ),
      `// @implements s-aaaaaa@${sHashImplementation}\n`
        + "// @tested-by #t-ctx002\n"
        + "function fFeature() {}\n"
    );
    fs.writeFileSync(
      path.join( sRoot, "test", "feature.test.js" ),
      `// @proves s-aaaaaa@${sHashImplementation}\n`
        + "/* {#t-ctx002} */ test( \"implemented behavior\", () => {} );\n"
    );
    const aLoaded = faContextModel( sRoot );
    assert.strictEqual( aLoaded.sProblem, null );
    assert.ok( aLoaded.aModel.vaCode[ 0 ].sText.includes(
      "@tested-by #t-ctx002"
    ));
    assert.ok( aLoaded.aModel.vaTestParsed[ 0 ].vaCall.some(( aCall ) => (
      aCall.sUnitId === "t-ctx002"
        && aLoaded.aModel.vaTestParsed[ 0 ].vaLink.some(( aLink ) => (
          aLink.sId === "s-aaaaaa"
        ))
    )));
    assert.ok( aLoaded.aModel.aRootRefs.vaList.some(( aRoot ) => (
      aRoot.aMarker.sId === "s-aaaaaa"
        && aRoot.vaRef.some(( aRef ) => aRef.aTarget.sId === "m-ctx001" )
    )));
    assert.ok( aLoaded.aModel.aLines.vaImplements.some(( aImpl ) => (
      aImpl.sId === "s-aaaaaa" && aImpl.sPath === "src/feature.js"
    )));
    assert.ok( aLoaded.aModel.aLines.vaTestedBy.some(( aRef ) => (
      aRef.sPath === "src/feature.js"
        && aRef.sTestUnitId === "t-ctx002"
        && aRef.sTestPath === "test/feature.test.js"
    )));
    const aGraph = faGraph( aLoaded.aModel, sDetailedIntent, "fixer" );
    assert.ok( aGraph.vaNode.some(( aNode ) => (
      aNode.sType === "s" && aNode.sKey === "s-aaaaaa"
    )), JSON.stringify( aGraph.vaNode.map(( aNode ) => ({
      sType: aNode.sType, sKey: aNode.sKey, sPath: aNode.sPath
    }))));
    assert.ok( aGraph.vaNode.some(( aNode ) => (
      aNode.sType === "c" && aNode.sPath === "src/feature.js"
    )));
    const aTestNode = aGraph.vaNode.find(( aNode ) => (
      aNode.sKey === "t-ctx002"
    ));
    assert.ok( aTestNode );
    assert.match( aTestNode.sContent, /implemented behavior/ );
    assert.ok( aTestNode.vaLocation.some(( aLocation ) => (
      aLocation.sRelation === "@tested-by"
        && aLocation.sUnitId === "t-ctx002"
    )));
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
