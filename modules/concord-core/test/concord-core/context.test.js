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
  "../../scripts/context.js"
);
const { faContextModel } = require( "../../../project-index/scripts/project-relationship-context.js" );
const { fsHashForText, fsNormal } = require(
  "../../../artifact-model/scripts/artifact-text-identity.js"
);
const { fsDetail } = require( "../../scripts/context/context-pack.js" );
const { fWriteConcord } = require( "../../../../test/concord-fixture.js" );
const sDirRepo = path.join( __dirname, "../../../.." );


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


// @proves s-5rpo9u
// @proves s-hp433f
// @proves s-fhtsx6
// @proves s-rs19jb
// @proves s-6i2eqi
// @proves s-vl9z7f
// @proves s-wof07t
/* {#ut-driqq1} */ test( "context writes the selected pack or its budget error and returns the matching status", () => {
  let sHelpOut = "", sHelpErr = "";
  const cHelpExit = fzContext(
    [ "--help" ], ".", ( s ) => { sHelpOut += s; },
    ( s ) => { sHelpErr += s; }
  );
  assert.strictEqual( cHelpExit, 0 );
  assert.match( sHelpOut, /usage: concord context/ );
  assert.strictEqual( sHelpErr, "" );

  const aMotive = faMarker( "m", "m-abcdef", sDetailedIntent );
  const aStatement = faMarker( "s", "s-aaaaaa", "A supported behavior" );
  const aLargeStatement = faMarker(
    "s", "s-bbbbbb", "Detailed behavior ".repeat( 400 )
  );
  const aModel = {
    vaMarker: [ aMotive, aStatement, aLargeStatement ],
    avaMarkerForId: new Map([[ "m-abcdef", [ aMotive ] ]]),
    aRootRefs: {
      vaList: [{
        aMarker: aStatement, sReason: null,
        vaRef: [{ aTarget: aMotive }]
      }, {
        aMarker: aLargeStatement, sReason: null,
        vaRef: [{ aTarget: aMotive }]
      }],
      vaInclusion: []
    },
    vaTestParsed: [],
    aLines: { vaImplements: [] }, vaCode: [], vaCodeRef: []
  };
  const fRun = (
    nBudget, sRole = "architect",
    faContextModel = () => ({ sProblem: null, aModel }),
    sRoot = "."
  ) => {
    let sOut = "";
    let sErr = "";
    const cExit = fzContext([
      "--for", sRole, "--intent", sDetailedIntent,
      "--budget", String( nBudget )
    ], sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
      faContextModel
    });
    return { cExit, sOut, sErr };
  };
  [ "architect", "fixer" ].forEach(( sRole ) => {
    const aSuccess = fRun( 1000, sRole );
    assert.strictEqual( aSuccess.cExit, 0, aSuccess.sErr );
    assert.match( aSuccess.sOut, /# Concord context pack/ );
    assert.ok( aSuccess.sOut.includes( `Role: ${sRole}` ));
    assert.strictEqual( aSuccess.sErr, "" );
  });
  const sRoot = fs.mkdtempSync( path.join( sDirRepo, "tmp/context-no-write-" ));
  try{
    const sSourcePath = path.join( sRoot, "specs", "sentinel.md" );
    fs.mkdirSync( path.dirname( sSourcePath ), { recursive: true });
    fs.writeFileSync( sSourcePath, "source must stay byte-for-byte unchanged\n" );
    const sSourceBefore = fs.readFileSync( sSourcePath, "utf8" );
    const aResult = fRun( 1000, "architect", undefined, sRoot );
    assert.strictEqual( aResult.cExit, 0, aResult.sErr );
    assert.strictEqual( fs.readFileSync( sSourcePath, "utf8" ), sSourceBefore );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
  const aPointerPack = fRun( 1000 );
  const aDetailPack = fRun( 10000 );
  assert.strictEqual( aPointerPack.cExit, 0, aPointerPack.sErr );
  assert.strictEqual( aDetailPack.cExit, 0, aDetailPack.sErr );
  assert.match( aPointerPack.sOut, /- \[s\] s-bbbbbb/ );
  assert.match( aDetailPack.sOut, /### \[s\] s-bbbbbb/ );
  assert.match( aPointerPack.sOut, /s-aaaaaa/ );
  assert.match( aDetailPack.sOut, /s-aaaaaa/ );
  const aInvalidArguments = fRun( 1000, "unknown" );
  assert.strictEqual( aInvalidArguments.cExit, 2 );
  assert.strictEqual( aInvalidArguments.sOut, "" );
  assert.match( aInvalidArguments.sErr, /usage: concord context/ );
  const aBudgetFailure = fRun( 1 );
  assert.strictEqual( aBudgetFailure.cExit, 1 );
  assert.strictEqual( aBudgetFailure.sOut, "" );
  assert.match( aBudgetFailure.sErr, /pointer manifest/ );
  const aThrownReader = fRun( 1000, "architect", () => {
    throw new Error( "reader failed" );
  });
  assert.strictEqual( aThrownReader.cExit, 1 );
  assert.strictEqual( aThrownReader.sOut, "" );
  assert.match( aThrownReader.sErr, /unable to build context pack: reader failed/ );

  const aNoMatch = fRun( 1000, "architect", () => ({
    sProblem: null,
    aModel: {
      vaMarker: [],
      aRootRefs: { vaList: [], vaInclusion: [] },
      vaTestParsed: [], aLines: { vaImplements: [] },
      vaCode: [], vaCodeRef: []
    }
  }));
  assert.strictEqual( aNoMatch.cExit, 2 );
  assert.strictEqual( aNoMatch.sOut, "" );
  assert.match( aNoMatch.sErr, /no recorded motives matched this intent/ );
});

// @proves s-64jr5f
/* {#ut-efi52t} */ test( "an unrelated detailed intent emits guidance and no context pack", () => {
  const aModel = fModel().aModel;
  let cReads = 0;
  let sOut = "", sErr = "";
  const cExit = fzContext([
    "--for", "architect", "--intent", sUnrelatedDetailedIntent,
    "--budget", "1000"
  ], ".", ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
    faContextModel: () => {
      cReads += 1;
      return { sProblem: null, aModel };
    }
  });

  assert.strictEqual( cExit, 2 );
  assert.strictEqual( sOut, "" );
  assert.strictEqual( cReads, 1 );
  assert.match( sErr, /no recorded motives matched this intent/ );
  assert.match( sErr, /2–3 complete paragraphs/ );
  assert.match( sErr, /underlying capability or domain, affected area, desired outcome/ );
  assert.match( sErr, /do not invent requirements/ );
});

// @proves s-bnd004
/* {#ut-gd1pry} */ test( "context passes its working directory to the Concord reader", () => {
  let sLoadedRoot = null;
  let sOut = "", sErr = "";
  const sRoot = path.join( "tmp", "context-project-root" );
  const cExit = fzContext([
    "--for", "architect", "--intent", sDetailedIntent, "--budget", "1000"
  ], sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
    faContextModel: ( sModelRoot ) => {
      sLoadedRoot = sModelRoot;
      return { sProblem: "invalid project settings" };
    }
  });

  assert.strictEqual( cExit, 2 );
  assert.strictEqual( sLoadedRoot, sRoot );
  assert.strictEqual( sOut, "" );
  assert.match( sErr, /invalid project settings/ );
});

// @proves s-64jr5f
/* {#ut-hl65pk} */ test( "intent guidance preserves the full elaboration instructions", () => {
  assert.strictEqual( fsIntentGuidance(),
    "Please generalize and elaborate it into 2–3 complete paragraphs describing "
    + "the underlying capability or domain, affected area, desired outcome, "
    + "and known constraints. Preserve the user's request, distinguish "
    + "inferences from stated requirements, and do not invent requirements; "
    + "then retry concord context with the fuller description."
  );
});

// @proves s-5rpo9u
/* {#ut-nxrhhz} */ test( "context arguments validate role, text intent and positive budget", () => {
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
