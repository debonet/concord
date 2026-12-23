"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const {
  faGraph, faLegacyTestNode, faArgs, fnEstimateTokens, faSelectDetails,
  fsPackBody, fzContext,
  fsIntentGuidance,
  fvsIntentTerms, fvaMotiveMatch, fsIntentMatch, fsSourceLabel, fsLocation,
  fsPointer, fsFence
} = require(
  "../scripts/context.js"
);
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fsHashForText, fsNormal } = require(
  "../../artifact-model/scripts/artifact-text-identity.js"
);
const { fsDetail } = require( "../scripts/context/context-pack.js" );
const { fWriteConcord } = require( "../../../test/concord-fixture.js" );
const sDirRepo = path.join( __dirname, "../../.." );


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


// @proves s-l6m7tk
/* {#ut-15d5b3} */ test( "context represents an unmarked relevant test call as a whole-file node", () => {
  const aTest = {
    sPath: "test/legacy.test.js",
    sText: "// legacy test source\nfunction legacyBehavior() {}\n"
  };
  const maNode = new Map([
    [ "s:aaaaaa", { nDistance: 2, sGraphKey: "s:aaaaaa" } ],
    [ "s:bbbbbb", { nDistance: 1, sGraphKey: "s:bbbbbb" } ]
  ]);
  const maTestNode = new Map();
  const asSpec = new Set([ "aaaaaa", "bbbbbb" ]);
  const aFirst = faLegacyTestNode( aTest, {
    sKind: "test", nFirstLine: 12, nLastLine: 14,
    sName: "legacy behavior", vaStmtCounted: [{ sId: "aaaaaa" }]
  }, maTestNode, asSpec, maNode );
  const aSecond = faLegacyTestNode( aTest, {
    sKind: "test", nFirstLine: 20, nLastLine: 22,
    sName: "another legacy behavior", vaStmtCounted: [{ sId: "bbbbbb" }]
  }, maTestNode, asSpec, maNode );

  expect( aFirst ).toBe( aSecond );
  expect( maTestNode.size ).toBe( 1 );
  expect( aFirst ).toMatchObject({
    sType: "t", sKey: "test/legacy.test.js", sPath: "test/legacy.test.js",
    sContent: "// test/legacy.test.js\n"
      + "// legacy test source\nfunction legacyBehavior() {}\n",
    nDistance: 2
  });
  expect( aFirst.asVia ).toEqual(new Set([ "s:aaaaaa", "s:bbbbbb" ]));
  expect( aFirst.vaLocation ).toEqual([
    {
      nLine: 12, nStartLine: 12, nEndLine: 14,
      sName: "legacy behavior", vsStatement: [ "aaaaaa" ]
    },
    {
      nLine: 20, nStartLine: 20, nEndLine: 22,
      sName: "another legacy behavior", vsStatement: [ "bbbbbb" ]
    }
  ]);
  expect( faLegacyTestNode( aTest, {
    sKind: "test", nFirstLine: 30, nLastLine: 31,
    vaStmtCounted: [{ sId: "unreached" }]
  }, maTestNode, asSpec, maNode )).toBeNull();
  expect( faLegacyTestNode( aTest, {
    sKind: "test", sUnitId: "ut-explicit", nFirstLine: 40, nLastLine: 41,
    vaStmtCounted: [{ sId: "aaaaaa" }]
  }, maTestNode, asSpec, maNode )).toBeNull();
  expect( maTestNode.size ).toBe( 1 );
});

// @proves s-uu2ku2
// @proves s-fy8szt
// @proves s-0s1xq0
/* {#ut-1b3ic0} */ test( "context matches motives at the one- or two-token threshold", () => {
  const aModel = { vaMarker: [
    faMarker( "m", "m-strong", "CAFÉ match" ),
    faMarker( "m", "m-partial", "CAFÉ herbarium" ),
    faMarker( "m", "m-none", "garden flowers" )
  ] };
  const aTwoTerms = fvaMotiveMatch(
    aModel, "CAFÉ cafÉ X and Match match"
  );
  assert.deepStrictEqual(
    aTwoTerms.vaMatch.map(( aMatch ) => aMatch.aMarker.sId),
    [ "m-strong" ]
  );
  assert.deepStrictEqual(
    aTwoTerms.vaMatch[ 0 ].vsMatchedTerm,
    [ "café", "match" ]
  );
  const aOneTerm = fvaMotiveMatch( aModel, "CAFÉ" );
  assert.deepStrictEqual(
    aOneTerm.vaMatch.map(( aMatch ) => aMatch.aMarker.sId),
    [ "m-partial", "m-strong" ]
  );
  assert.deepStrictEqual( fvaMotiveMatch( aModel, "the and x" ).vaMatch, [] );

  const aRanked = fvaMotiveMatch({ vaMarker: [
    faMarker( "m", "m-zulu", "alpha beta" ),
    faMarker( "m", "m-high", "alpha beta gamma" ),
    faMarker( "m", "m-alpha", "alpha gamma" ),
    faMarker( "m", "m-near", "alpha" )
  ] }, "alpha beta gamma delta");
  assert.deepStrictEqual(
    aRanked.vaMatch.map(( aMatch ) => aMatch.aMarker.sId),
    [ "m-high", "m-alpha", "m-zulu" ]
  );
  assert.deepStrictEqual(
    aRanked.vaMatch.map(( aMatch ) => aMatch.nMatch), [ 3, 2, 2 ]
  );
});

// @proves s-hxpbqi
/* {#ut-2jiyof} */ test( "context token estimate is deterministic for empty, boundary, and UTF-8 text", () => {
  expect( fnEstimateTokens( "" )).toBe( 0 );
  expect( fnEstimateTokens( "1234" )).toBe( 1 );
  expect( fnEstimateTokens( "12345" )).toBe( 2 );
  expect( fnEstimateTokens( "🍎a" )).toBe( 2 );
  expect( fnEstimateTokens( "🍎a" )).toBe( fnEstimateTokens( "🍎a" ));
});

// @proves s-em1ktd
/* {#ut-8eqbh3} */ test( "context tokenizes, filters and deduplicates Unicode intent words", () => {
  assert.deepStrictEqual(
    fvsIntentTerms( "CAFÉ cafÉ X and Match match" ),
    [ "café", "match" ]
  );
  assert.deepStrictEqual( fvsIntentTerms( "the and x" ), [] );
});

// @proves s-27j72w
// @proves s-q9tdw2
/* {#ut-bhmf3m} */ test( "fixers get an interactive check linked to the same implementation region", () => {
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
  assert.strictEqual(
    aInteractive.sContent, "**Do:** open the page. **Look for:** the feature."
  );
  assert.ok( aInteractive.vsVia.some(( sVia ) => (
    sVia.startsWith( "c:src/feature.js|" )
  )));
});

// @proves s-rq77hv
/* {#ut-c8qa75} */ test( "formats context node source labels and related locations", () => {
  const aNode = {
    sPath: "src/context.js", nLine: 17,
    vaLocation: [{
      sPath: "test/context.test.js", nLine: 42,
      nStartLine: 40, nEndLine: 44, sName: "context output",
      vsStatement: [ "s-aaaaaa", "s-bbbbbb" ],
      sId: "s-cccccc", sRelation: "@tested-by"
    }]
  };
  assert.strictEqual( fsSourceLabel( aNode ), "src/context.js:17" );
  assert.strictEqual(
    fsLocation( aNode ),
    'test/context.test.js:42 lines 40-44 "context output" '
      + "proves/guards s-aaaaaa,s-bbbbbb implements s-cccccc @tested-by"
  );
  assert.strictEqual( fsLocation({ ...aNode, vaLocation: [] }), "" );
});

// @proves s-2mr2du
/* {#ut-cu95an} */ test( "context detail fences exceed embedded backtick runs", () => {
  expect( fsFence( "ordinary content" )).toBe( "```" );
  expect( fsFence( "one ` run" )).toBe( "```" );
  expect( fsFence( "triple ``` run" )).toBe( "````" );
  expect( fsFence( "five ````` run" )).toBe( "``````" );
});

// @proves s-rj5i3n
/* {#ut-djk4jx} */ test( "formats a pointer with its source, distance, paths, and related location", () => {
  const aNode = {
    sType: "s", sKey: "s-aaaaaa", sPath: "specs/a.md", nLine: 12,
    nDistance: 2, vsVia: [ "m:m-abcdef" ], vaLocation: [{
      sPath: "test/a.test.js", nLine: 30, nStartLine: 29, nEndLine: 32,
      sName: "checks behavior", vsStatement: [ "s-aaaaaa" ],
      sRelation: "@proves"
    }]
  };
  expect( fsPointer( aNode )).toBe(
    "- [s] s-aaaaaa — specs/a.md:12 — distance 2 — via m:m-abcdef"
      + ' — test/a.test.js:30 lines 29-32 "checks behavior" '
      + "proves/guards s-aaaaaa @proves"
  );
  expect( fsPointer({
    sType: "c", sKey: "src/a.js", sPath: "src/a.js", nDistance: 0,
    vsVia: [], vaLocation: []
  })).toBe( "- [c] src/a.js — distance 0 — via seed" );
});

// @proves s-qi3gai
// @proves s-yhqoz3
/* {#ut-iou2w8} */ test( "architect context represents reached tests and code as pointers", () => {
  const { aModel } = fModel();
  const aGraph = faGraph( aModel, "Add Bash coverage", "architect" );
  const vaArtifact = aGraph.vaNode.filter(( aNode ) => (
    [ "t", "c" ].includes( aNode.sType )
  ));
  assert.ok( vaArtifact.some(( aNode ) => aNode.sType === "t" ));
  assert.ok( vaArtifact.some(( aNode ) => aNode.sType === "c" ));
  assert.ok( vaArtifact.every(( aNode ) => aNode.sContent === undefined ));
  assert.ok( vaArtifact.every(( aNode ) => aNode.vsVia.length > 0 ));
});

// @proves s-mttcur
/* {#ut-m05r3z} */ test( "context reports shared tokens and their fraction of query terms", () => {
  assert.strictEqual( fsIntentMatch({
    nIntentMatch: 2,
    nIntentTerms: 5,
    vsIntentMatch: [ "context", "intent" ]
  }), "Intent match: 2/5 terms (0.40); context, intent" );
  assert.strictEqual( fsIntentMatch({}), "" );
});

// @proves s-7bh252
// @proves s-hsm1y3
/* {#ut-wc5x3t} */ test( "context detail preserves motive text verbatim", () => {
  const sMotive = "  preserve this motive verbatim\nwith its line break  ";
  const sPack = fsPackBody({
    sRole: "fixer", sIntent: "m-abcdef", nBudget: 500
  }, [{
    sType: "m", sKey: "m-abcdef", sPath: "intent/a.md", nDistance: 0,
    vsVia: [], vaLocation: [], bDetail: true,
    aMarker: faMarker( "m", "abcdef", sMotive )
  }]);

  expect( sPack ).toContain( "```\n" + sMotive + "\n```" );
  const sDetail = fsDetail({
    sType: "s", sKey: "s-abcdef", sPath: "spec/a.md", nLine: 12,
    nDistance: 2, vsVia: [ "m:m-123456" ], vaLocation: [{
      sPath: "test/a.test.js", nLine: 30, nStartLine: 29, nEndLine: 32,
      sName: "checks behavior", vsStatement: [ "s-abcdef" ],
      sRelation: "@proves"
    }],
    aMarker: faMarker( "s", "abcdef", "A complete statement." )
  });
  expect( sDetail ).toContain( "Source: spec/a.md:12" );
  expect( sDetail ).toContain( "Distance: 2; via: m:m-123456" );
  expect( sDetail ).toContain( "Related locations: test/a.test.js:30 lines 29-32" );
});

// @proves s-iww57t
// @proves s-ujpx7b
/* {#ut-ya0m34} */ test( "context tries later detail after an earlier node exceeds the remaining budget", () => {
  const aSelection = faSelectDetails({
    sRole: "fixer", sIntent: "m-abcdef", nBudget: 400
  }, [{
    sType: "m", sKey: "m-abcdef", sPath: "intent/a.md", nDistance: 0,
    vsVia: [], vaLocation: [],
    aMarker: faMarker( "m", "abcdef", "seed" )
  }, {
    sType: "c", sKey: "src/large.js:L1-L2@1", sPath: "src/large.js",
    nDistance: 1, vsVia: [ "s:s-aaaaaa" ], vaLocation: [],
    sContent: "oversized ".repeat( 1000 )
  }, {
    sType: "c", sKey: "src/large.js:L3-L4@3", sPath: "src/large.js", nDistance: 2,
    vsVia: [ "s:s-aaaaaa" ], vaLocation: [],
    sContent: "small later code region detail"
  }]);
  assert.strictEqual( aSelection.sProblem, null );
  const sDetail = aSelection.aPack.sOut.match(
    /## Detailed nodes\n\n([\s\S]*?)\n## Pointers/
  )[ 1 ];
  assert.match( sDetail, /src\/large\.js:L3-L4@3/ );
  assert.match( sDetail, /small later code region detail/ );
  assert.doesNotMatch( sDetail, /oversized/ );
  assert.match( aSelection.aPack.sOut, /- \[c\] src\/large\.js/ );
});

// @proves s-iokfxu
// @proves s-1fnspp
// @proves s-2mr2du
// @proves s-csxk1a
// @proves s-iucepc
/* {#ut-z5rq2l} */ test( "context pack body preserves intent and distinguishes detail from pointers", () => {
  const aArgs = {
    sRole: "fixer", sIntent: "request text\nsecond paragraph", nBudget: 500
  };
  const vaNode = [{
    sType: "m", sKey: "m-abcdef", sPath: "intent/a.md", nDistance: 0,
    vsVia: [], vaLocation: [], bDetail: true,
    aMarker: { sTextRaw: "  verbatim motive text  " }
  }, {
    sType: "c", sKey: "src/a.js", sPath: "src/a.js", nDistance: 1,
    vsVia: [ "s:123456" ], vaLocation: [{ nLine: 9, sId: "s-123456" }],
    bDetail: false, sContent: "implementation source must stay a pointer"
  }];

  const sPack = fsPackBody( aArgs, vaNode );

  expect( sPack ).toContain( "## Metadata\n" );
  expect( sPack ).toContain(
    "Intent:\n```\nrequest text\nsecond paragraph\n```"
  );
  expect( sPack ).toContain( "### [m] m-abcdef" );
  expect( sPack ).toContain( "  verbatim motive text  " );
  expect( sPack ).toContain( "- [c] src/a.js" );
  expect( sPack ).toContain( "src/a.js:9 implements s-123456" );
  expect( sPack ).not.toContain( "implementation source must stay a pointer" );
  expect( sPack ).toContain(
    "Pointers are references, not reviewed content. "
      + "Read the source before relying on it."
  );
});