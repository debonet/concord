"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faProposalContext } = require( "../../scripts/modularization-proposal-context.js" );
const { faProposalValidation } = require( "../../scripts/modularization-proposal-validation.js" );
const { faReadModuleMap } = require( "../../scripts/modularization-proposal-store.js" );
const { fzStoreProposal, fzWriteModuleMap } = require(
  "../../scripts/modularization-proposal-store.js"
);
const { faReadProposals } = require(
  "../../scripts/modularization-proposal-store.js"
);
const { fzProposeModules } = require( "../../scripts/propose-modules.js" );
const { faCommandContext, fzWriteProposalPrompt, fzReviewProposalFile,
  fzProposalCommand } = require(
  "../../scripts/propose-modules-command.js"
);

const fModel = ( aOptions = {}) => {
  const vaId = aOptions.vaId || [ "A" ];
  const vaImplements = vaId.map(( sId, n ) => ({
    sPath: "src/" + sId.toLowerCase() + ".js",
    sPathCode: null,
    sReason: null,
    sId: "s-" + sId.toLowerCase(),
    sImplementationId: ( n + 1 ).toString( 16 ).padStart( 8, "0" ),
    nSourceStartLine: 1, nSourceEndLine: 3,
    bFileWide: false
  }));
  const vaTestedBy = vaId.map(( sId, n ) => ({
    sPath: "src/" + sId.toLowerCase() + ".js",
    sPathCode: null,
    sReason: null,
    sTestUnitId: "ut-" + sId.toLowerCase().padStart( 6, "0" ),
    sTestKind: "unit",
    sTestPath: "test/" + sId.toLowerCase() + ".test.js",
    nSourceStartLine: 1, nSourceEndLine: 3
  }));
  const vaCallTest = vaId.map(( sId ) => ({
    sKind: "test",
    sName: "works " + sId,
    sUnitId: "ut-" + sId.toLowerCase().padStart( 6, "0" ),
    sTestKind: "unit",
    sPath: "test/" + sId.toLowerCase() + ".test.js",
    nFirstLine: 1, nLastLine: 5,
    vaStmtLinked: [{ sType: "s", sId: "s-" + sId.toLowerCase() }]
  }));
  const vaCode = vaId.map(( sId ) => ({
    sPath: "src/" + sId.toLowerCase() + ".js",
    sText: aOptions.maCode?.[ sId ] || "export const value = 1;\n"
  }));
  const vaTestParsed = vaCallTest.map(( aCall ) => ({
    sPath: aCall.sPath, sText: "test body\n"
  }));
  const vaSpecParsed = vaId.map(( sId ) => ({
    sPath: "spec/" + sId.toLowerCase() + ".md",
    sText: "{#s-" + sId.toLowerCase() + "} Statement " + sId + ".\n"
  }));
  return {
    vaMarker: vaId.map(( sId ) => ({
      sType: "s", sId: "s-" + sId.toLowerCase(),
      sPath: "spec/" + sId.toLowerCase() + ".md",
      sText: "Statement " + sId + ".", bMalformed: false,
      bPlaceholder: false
    })),
    aRootRefs: { vaList: [] },
    aLines: { vaImplements, vaTestedBy },
    vaCallTest, vaCode, vaTestParsed, vaSpecParsed
  };
};

// @proves s-c09843
/* {#ut-frab8r} */ test( "proposal command dispatches prompt mode without applying module ownership", () => {
  const aModel = fModel();
  const sTmp = path.join( __dirname, "../../../../tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-proposal-dispatch-prompt-" ));
  let sOut = "", sErr = "";
  try {
    const nResult = fzProposalCommand(
      { sMode: "prompt", sModule: null }, sRoot, aModel,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
    );
    assert.strictEqual( nResult, 0, sErr );
    const aOutput = JSON.parse( sOut );
    assert.match( aOutput.prompt, /Propose a semantic module map/u );
    assert.match( aOutput.prompt, /existing.*indexed.*specification file/u );
    assert.match( aOutput.prompt, /destination_reason/u );
    assert.match( aOutput.prompt, /repository_boundary_recommendations/u );
    assert.match( aOutput.prompt, /separate destination decision/u );
    assert.deepStrictEqual( aOutput.context.current_modules, [] );
    assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-c09843
/* {#ut-aa7fkp} */ test( "proposal command dispatches submit mode and records a proposal only", () => {
  const aModel = fModel();
  const sTmp = path.join( __dirname, "../../../../tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-proposal-dispatch-submit-" ));
  let sOut = "", sErr = "";
  try {
    fs.writeFileSync( path.join( sRoot, "proposal.json" ),
      JSON.stringify( fProposal( aModel )));
    const nResult = fzProposalCommand(
      { sMode: "submit", sPath: "proposal.json", sModule: null }, sRoot, aModel,
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
    );
    assert.strictEqual( nResult, 0, sErr );
    const aOutput = JSON.parse( sOut );
    assert.strictEqual( aOutput.stored, true );
    assert.ok( fs.existsSync( path.resolve( sRoot, aOutput.path )));
    assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-v2k9fj
// @proves s-8orqhq
/* {#ut-oy1axy} */ test( "command context resolves the selected accepted module for prompt scope", () => {
  const aModel = fModel();
  const sTmp = path.join( __dirname, "../../../../tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-command-context-" ));
  const sModuleId = "module-1111111111111111";
  const aModule = {
    id: sModuleId, name: "Sample Module", purpose: "Own one contract.",
    directory: "modules/sample", specification_ids: [ "s-a" ],
    implementation_ids: [ "#im-00000001" ], implementation_files: [ "src/a.js" ],
    unit_test_ids: [ "#ut-00000a" ], unit_test_files: [ "test/a.test.js" ],
    dependencies: []
  };
  try {
    fs.mkdirSync( path.join( sRoot, ".concord" ), { recursive: true });
    fs.writeFileSync( path.join( sRoot, ".concord/module-map.json" ), JSON.stringify({
      schema_version: 2, modules: [ aModule ], retired_modules: [],
      reviewed_external_dependencies: []
    }));
    const aResult = faCommandContext({ sModule: sModuleId }, sRoot, aModel );
    assert.strictEqual( aResult.sProblem, undefined );
    assert.deepStrictEqual( aResult.aContext.aContext.scope, {
      kind: "module", module_id: sModuleId
    });
    assert.deepStrictEqual( aResult.aContext.aContext.current_modules.map(( aEntry ) => (
      [ aEntry.id, aEntry.name ]
    )), [[ sModuleId, "Sample Module" ]]);
    assert.match( aResult.aContext.sPrompt, /module-scoped refinement of/u );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-kt4e0l
// @proves s-s4t6bp
/* {#ut-7baljj} */ test( "prompt writer serializes compact context as the final output fields", () => {
  let sOut = "";
  const aPromptContext = {
    schema_version: 2,
    project_fingerprint: "project-fingerprint",
    ownership_fingerprint: "ownership-fingerprint",
    scope: { kind: "project" },
    counts: { specifications: 1 },
    current_modules: []
  };
  const nExit = fzWriteProposalPrompt({
    aMapRead: { bStale: false },
    aContext: {
      sPrompt: "Use concord get and concord find when artifact details are needed.",
      aContext: aPromptContext
    }
  }, ( s ) => { sOut += s; });
  assert.strictEqual( nExit, 0 );
  const aOutput = JSON.parse( sOut );
  assert.deepStrictEqual( Object.keys( aOutput.context ), [
    "schema_version", "project_fingerprint", "ownership_fingerprint",
    "scope", "counts", "current_modules", "module_parent_directories"
  ]);
  assert.deepStrictEqual( aOutput.context.scope, { kind: "project" });
  assert.strictEqual( Object.keys( aOutput ).at( -1 ), "context" );
  assert.strictEqual( aOutput.context.current_modules.length, 0 );
  assert.match( aOutput.prompt, /concord get and concord find/u );
  assert.deepStrictEqual( aOutput.context.module_parent_directories, [ "modules" ]);
  assert.strictEqual( aOutput.proposal_schema_version, 3 );
});
const fProposal = ( aModel, sModuleId = "module-1111111111111111" ) => {
  const aContext = faProposalContext( aModel ).aContext;
  const vaImplementation = aModel.aLines.vaImplements;
  return {
    schema_version: 3,
    project_fingerprint: aContext.project_fingerprint,
    scope: null,
    modules: [{
      id: sModuleId, name: "Sample Module", purpose: "Owns one contract.",
      parent_directory: "modules",
      specification_ids: aModel.vaMarker.map(( aMarker ) => aMarker.sId),
      implementation_ids: vaImplementation.map(( aRef ) => (
        "#im-" + aRef.sImplementationId
      )),
      implementation_files: aModel.vaCode.map(( aFile ) => aFile.sPath),
      unit_test_ids: aModel.vaCallTest.filter(( aCall ) => (
        aCall.sTestKind === "unit"
      )).map(( aCall ) => "#" + aCall.sUnitId),
      unit_test_files: aModel.vaCallTest.filter(( aCall ) => (
        aCall.sTestKind === "unit"
      )).map(( aCall ) => aCall.sPath),
      dependencies: []
    }],
    integration_test_ids: aModel.vaCallTest.filter(( aCall ) => (
      aCall.sTestKind === "integration"
    )).map(( aCall ) => "#" + aCall.sUnitId),
    unclassified_test_ids: aModel.vaCallTest.filter(( aCall ) => (
      aCall.sTestKind === "unclassified"
    )).map(( aCall ) => "#" + aCall.sUnitId),
    unexamined_dependencies: aContext.unexamined_dependencies,
    project_dependencies: aContext.project_dependencies || [],
    repository_boundary_recommendations: [{
      module_id: sModuleId, kind: "directory",
      reason: "remains in the current repository", affected_dependencies: []
    }],
    remediation_tasks: [],
    cycle_resolution_plans: []
  };
};

// @proves s-f2d815
// @proves s-vn2k7f
// @proves s-4j81xk
// @proves s-pz3md8
// @proves s-jx51kn
// @proves s-21eb21
// @proves s-aa3e22
// @proves s-9eb8e4
// @proves s-4c9830
// @proves s-8n7r4q
// @proves s-54ecb4
// @proves s-54ecb5
/* {#ut-5p2z1a} */ test( "specification split destinations must pre-exist in the receiving module index", () => {
  const sTmp = path.join( __dirname, "../../../../tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-spec-split-preflight-" ));
  const sModuleA = "module-1111111111111111", sModuleB = "module-2222222222222222";
  const sDestA = "modules/alpha-module/spec/alpha.md";
  const sDestB = "modules/beta-module/spec/beta.md";
  const sMixed = "spec/mixed.md";
  const fWrite = ( sPath, sText ) => {
    fs.mkdirSync( path.dirname( path.join( sRoot, sPath )), { recursive: true });
    fs.writeFileSync( path.join( sRoot, sPath ), sText );
  };
  try {
    const aModel = fModel({ vaId: [ "A", "B" ] });
    aModel.vaMarker.forEach(( aMarker ) => { aMarker.sPath = sMixed; });
    const sSourceText = "# Mixed\n\nStatement ids: complete\n\n"
      + "* {#s-a <m-aaa111} Alpha.\n\n* {#s-b <m-bbb222} Beta.\n";
    const aSource = { sPath: sMixed, sText: sSourceText,
      vaMarker: aModel.vaMarker.map(( aMarker, n ) => ({ ...aMarker, nBlock: n + 1 })) };
    const aFileA = { sPath: sDestA, sText: "# Alpha contracts\n\n* {#s-anchra <m-aaa111} Existing alpha.\n", vaMarker: [] };
    const aFileB = { sPath: sDestB, sText: "# Beta contracts\n\n* {#s-anchrb <m-bbb222} Existing beta.\n", vaMarker: [] };
    aModel.vaMarker.forEach(( aMarker, n ) => { aMarker.nBlock = n + 1; });
    aModel.vaSpecParsed = [ aSource, aFileA, aFileB ];
    fWrite( sMixed, sSourceText );
    fWrite( sDestA, aFileA.sText );
    fWrite( sDestB, aFileB.sText );
    const aProposal = fProposal( aModel );
    aProposal.modules = [
      { ...aProposal.modules[ 0 ], id: sModuleA, name: "Alpha Module",
        specification_ids: [ "s-a" ], implementation_ids: [ "#im-00000001" ],
        implementation_files: [ "src/a.js" ], unit_test_ids: [ "#ut-00000a" ],
        unit_test_files: [ "test/a.test.js" ] },
      { ...aProposal.modules[ 0 ], id: sModuleB, name: "Beta Module",
        specification_ids: [ "s-b" ], implementation_ids: [ "#im-00000002" ],
        implementation_files: [ "src/b.js" ], unit_test_ids: [ "#ut-00000b" ],
        unit_test_files: [ "test/b.test.js" ] }
    ];
    aProposal.remediation_tasks = [{ id: "split-mixed-spec", kind: "file-split",
      source_path: sMixed, artifact_ids: [ "s-a", "s-b" ],
      description: "Move each immutable contract to its module's existing spec file.",
      intended_result: "Each module owns its statement in an existing indexed file.",
      artifact_groups: [
        { module_id: sModuleA, artifact_ids: [ "s-a" ], target_path: sDestA,
          destination_reason: "The Alpha contracts file already owns the alpha behavior.",
          application: "mechanical" },
        { module_id: sModuleB, artifact_ids: [ "s-b" ], target_path: sDestB,
          destination_reason: "The Beta contracts file already owns the beta behavior.",
          application: "mechanical" }
      ] }];
    const aModuleMap = { modules: [
      { id: sModuleA, directory: "modules/alpha-module" },
      { id: sModuleB, directory: "modules/beta-module" }
    ] };
    const fValidate = ( aCandidate = aProposal, aCurrent = aModel, aMap = aModuleMap ) => {
      const aCurrentProposal = structuredClone( aCandidate );
      if( aMap ){
        aCurrentProposal.modules.forEach(( aModule ) => {
          if(( aMap.modules || []).some(( aOld ) => aOld.id === aModule.id )){
            delete aModule.parent_directory;
            delete aModule.parent_module_id;
          }
        });
      }
      aCurrentProposal.project_fingerprint = faProposalContext( aCurrent, {
        aModuleMap: aMap || undefined
      }).sProjectFingerprint;
      return faProposalValidation( aCurrent, aCurrentProposal, {
        aModuleMap: aMap, sRoot
      });
    };
    const aValid = fValidate();
    assert.strictEqual( aValid.bValid, true, JSON.stringify( aValid.vaIssue ));

    const aMissing = structuredClone( aProposal );
    aMissing.remediation_tasks[ 0 ].artifact_groups[ 1 ].target_path
      = `modules/${sModuleB}/spec/missing.md`;
    const aMissingResult = fValidate( aMissing );
    assert.ok( aMissingResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-destination-not-indexed"
    )), JSON.stringify( aMissingResult.vaIssue ));
    assert.ok( !fs.existsSync( path.join( sRoot,
      `modules/${sModuleB}/spec/missing.md` )), "validation never creates a new destination" );

    const aWrongModule = structuredClone( aProposal );
    aWrongModule.remediation_tasks[ 0 ].artifact_groups[ 0 ].target_path = sDestB;
    const aWrongModuleResult = fValidate( aWrongModule );
    assert.ok( aWrongModuleResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-destination-module"
    )), JSON.stringify( aWrongModuleResult.vaIssue ));

    const aCatchAll = structuredClone( aProposal );
    const sCatchAll = `modules/${sModuleA}/spec/repartitioned.md`;
    fWrite( sCatchAll, "# Repartitioned\n\n" );
    aModel.vaSpecParsed.push({ sPath: sCatchAll, sText: "# Repartitioned\n\n", vaMarker: [] });
    aCatchAll.remediation_tasks[ 0 ].artifact_groups[ 0 ].target_path = sCatchAll;
    const aCatchAllResult = fValidate( aCatchAll );
    assert.ok( aCatchAllResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-generic-destination"
    )), JSON.stringify( aCatchAllResult.vaIssue ));

    const aAmbiguousModel = { ...aModel,
      vaSpecParsed: [ ...aModel.vaSpecParsed, { ...aFileA }] };
    const aAmbiguous = structuredClone( aProposal );
    const aAmbiguousResult = fValidate( aAmbiguous, aAmbiguousModel );
    assert.ok( aAmbiguousResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-destination-ambiguous"
    )), JSON.stringify( aAmbiguousResult.vaIssue ));

    const aNoReason = structuredClone( aProposal );
    delete aNoReason.remediation_tasks[ 0 ].artifact_groups[ 0 ].destination_reason;
    const aNoReasonResult = fValidate( aNoReason );
    assert.ok( aNoReasonResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-destination-reason"
    )), JSON.stringify( aNoReasonResult.vaIssue ));

    const aBadPlanShape = structuredClone( aProposal );
    aBadPlanShape.file_split_plan = "not-an-array";
    const aBadPlanResult = fValidate( aBadPlanShape );
    assert.ok( aBadPlanResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-plan-shape"
    )), JSON.stringify( aBadPlanResult.vaIssue ));

    const aBadPath = structuredClone( aProposal );
    aBadPath.remediation_tasks[ 0 ].artifact_groups[ 0 ].target_path
      = `modules/${sModuleA}/spec/../outside.md`;
    const aBadPathResult = fValidate( aBadPath );
    assert.ok( aBadPathResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-destination-path"
    )), JSON.stringify( aBadPathResult.vaIssue ));

    const sNonMarkdownPath = `modules/${sModuleA}/spec/alpha.json`;
    fWrite( sNonMarkdownPath, "{}\n" );
    aModel.vaSpecParsed.push({ sPath: sNonMarkdownPath, sText: "{}\n", vaMarker: [] });
    const aNonMarkdown = structuredClone( aProposal );
    aNonMarkdown.remediation_tasks[ 0 ].artifact_groups[ 0 ].target_path = sNonMarkdownPath;
    const aNonMarkdownResult = fValidate( aNonMarkdown );
    assert.ok( aNonMarkdownResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-destination-kind"
    )), JSON.stringify( aNonMarkdownResult.vaIssue ));

    const aNoMapResult = fValidate( aProposal, aModel, null );
    assert.strictEqual( aNoMapResult.bValid, true,
      "first-map splits use roots derived from proposal names when indexed destinations exist there"
        + JSON.stringify( aNoMapResult.vaIssue ));
    const aNoRootProposal = structuredClone( aProposal );
    aNoRootProposal.modules.forEach(( aModule ) => { delete aModule.parent_directory; });
    aNoRootProposal.project_fingerprint = faProposalContext( aModel, {
      aModuleMap
    }).sProjectFingerprint;
    const aNoRootResult = faProposalValidation( aModel, aNoRootProposal, {
      aModuleMap
    });
    assert.ok( aNoRootResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-project-root-missing"
    )), JSON.stringify( aNoRootResult.vaIssue ));
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-61bba2
/* {#ut-q7r4m2} */ test( "retains a unit test spanning modules as a remediation task instead of rejecting the proposal", () => {
  const aModel = fModel({ vaId: [ "A", "B" ] });
  const aSharedCall = {
    sKind: "test", sName: "crosses both implementations",
    sUnitId: "ut-shared1", sTestKind: "unit",
    sPath: "test/shared.test.js", nFirstLine: 1, nLastLine: 5,
    vaStmtLinked: [{ sType: "s", sId: "s-a" }, { sType: "s", sId: "s-b" }]
  };
  aModel.vaCallTest = [ aSharedCall ];
  aModel.vaTestParsed = [{ sPath: aSharedCall.sPath, sText: "test body\n" }];
  aModel.aLines.vaTestedBy = aModel.aLines.vaTestedBy.map(( aRef ) => ({
    ...aRef, sTestUnitId: "ut-shared1"
  }));
  const aProposal = fProposal( aModel );
  const aInitial = aProposal.modules[ 0 ];
  aProposal.modules = [
    { ...aInitial, id: "module-1111111111111111",
      specification_ids: [ "s-a" ], implementation_ids: [ "#im-00000001" ],
      implementation_files: [ "src/a.js" ], unit_test_ids: [ "#ut-shared1" ],
      unit_test_files: [ "test/shared.test.js" ] },
    { ...aInitial, id: "module-2222222222222222",
      specification_ids: [ "s-b" ], implementation_ids: [ "#im-00000002" ],
      implementation_files: [ "src/b.js" ], unit_test_ids: [], unit_test_files: [] }
  ];
  aProposal.remediation_tasks = [{
    id: "task-shared-test", kind: "unit-test-refactor",
    artifact_ids: [ "#ut-shared1", "#im-00000001", "#im-00000002" ],
    description: "Split the shared unit test into module-local tests or classify it as integration.",
    intended_result: "The unit-test identity no longer spans implementation modules."
  }];
  const aResult = faProposalValidation( aModel, aProposal );
  assert.strictEqual( aResult.bValid, true, JSON.stringify( aResult.vaIssue ));
  assert.strictEqual( aResult.bComplete, true, JSON.stringify( aResult.vaIssue ));
  assert.ok( aResult.aRecommendation.proposal.remediation_tasks.some(( aTask ) => (
    aTask.id === "task-shared-test"
  )));
});

// @proves s-c29903
/* {#ut-9mx2rc} */ test( "requires a mixed test file split plan to name test identities and destination files", () => {
  const aModel = fModel({ vaId: [ "A", "B" ] });
  const sSource = "test/mixed.test.js";
  const aIntegration = {
    sKind: "test", sName: "integrates A and B", sUnitId: "it-mix123",
    sTestKind: "integration", sPath: sSource, nFirstLine: 9, nLastLine: 13,
    vaStmtLinked: [{ sType: "s", sId: "s-a" }, { sType: "s", sId: "s-b" }]
  };
  aModel.vaCallTest.forEach(( aCall ) => { aCall.sPath = sSource; });
  aModel.vaCallTest.push( aIntegration );
  aModel.vaTestParsed = [{ sPath: sSource, sText: "test body\n" }];
  const aProposal = fProposal( aModel );
  aProposal.modules = [
    { ...aProposal.modules[ 0 ], id: "module-1111111111111111",
      specification_ids: [ "s-a" ], implementation_ids: [ "#im-00000001" ],
      implementation_files: [ "src/a.js" ], unit_test_ids: [ "#ut-00000a" ],
      unit_test_files: [ "test/a.test.js" ] },
    { ...aProposal.modules[ 0 ], id: "module-2222222222222222",
      specification_ids: [ "s-b" ], implementation_ids: [ "#im-00000002" ],
      implementation_files: [ "src/b.js" ], unit_test_ids: [ "#ut-00000b" ],
      unit_test_files: [ "test/b.test.js" ] }
  ];
  aProposal.remediation_tasks = [{
    id: "task-mixed-tests", kind: "file-split", source_path: sSource,
    artifact_ids: [ "#ut-00000a", "#ut-00000b", "#it-mix123" ],
    description: "Separate module unit tests and the cross-module integration test.",
    intended_result: "Each unit test is in its module file and integration stays unassigned.",
    artifact_groups: [
      { module_id: "module-1111111111111111", artifact_ids: [ "#ut-00000a" ],
        target_path: "test/a.test.js", application: "manual" },
      { module_id: "module-2222222222222222", artifact_ids: [ "#ut-00000b" ],
        target_path: "test/b.test.js", application: "manual" },
      { module_id: null, artifact_ids: [ "#it-mix123" ],
        target_path: "test/integration.test.js", application: "manual" }
    ]
  }];
  const aResult = faProposalValidation( aModel, aProposal );
  assert.strictEqual( aResult.bValid, true, JSON.stringify( aResult.vaIssue ));
  assert.strictEqual( aResult.bComplete, true, JSON.stringify( aResult.vaIssue ));
  assert.strictEqual( JSON.stringify(
    aResult.aRecommendation.proposal.remediation_tasks[ 0 ].artifact_groups.map(( aGroup ) => (
      [ aGroup.module_id || null, aGroup.artifact_ids, aGroup.target_path ]
    ))), JSON.stringify([
    [ "module-1111111111111111", [ "#ut-00000a" ], "test/a.test.js" ],
    [ "module-2222222222222222", [ "#ut-00000b" ], "test/b.test.js" ],
    [ null, [ "#it-mix123" ], "test/integration.test.js" ]
  ]));
});


  // @proves s-kt4e0l
  // @proves s-v96rar
  // @proves s-bak9pr
  // @proves s-mbjt9c
  /* {#ut-1jhwqg} */ test( "canonical prompt command prints context without creating project state", () => {
    const aModel = fModel();
    const sTmp = path.join( __dirname, "../../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-proposal-prompt-command-" ));
    let sOut = "", sErr = "";
    try {
      const nResult = fzProposeModules([ "--prompt" ], sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
          faContextModel: () => ({ aModel, sProblem: null })
        });
      assert.strictEqual( nResult, 0, sErr );
      const aOut = JSON.parse( sOut );
      assert.ok( aOut.prompt.includes( "Propose a semantic module map" ));
      assert.ok( aOut.prompt.includes( "Reuse a current module id and name" ));
      assert.ok( aOut.prompt.includes( "Use `concord get <tag> [<tag> ...]`" ));
      assert.ok( aOut.prompt.includes( "Return only JSON" ));
      assert.deepStrictEqual( Object.keys( aOut.context ), [
        "schema_version", "project_fingerprint", "ownership_fingerprint",
        "scope", "counts", "current_modules", "module_parent_directories"
      ]);
      assert.deepStrictEqual( aOut.context.module_parent_directories, [ "modules" ]);
      assert.deepStrictEqual( aOut.context.current_modules, [] );
      for( const sKey of [ "specifications", "implementation_groups", "tests",
        "dependencies", "unexamined_dependencies", "open_remediation" ] ){
        assert.strictEqual( Object.hasOwn( aOut.context, sKey ), false, sKey );
      }
      assert.strictEqual( Object.keys( aOut ).at( -1 ), "context" );
      assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord" )), false );
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

// @proves s-453d53
// @proves s-bfe849
// @proves s-85ba05
// @proves s-316756
/* {#ut-pmod01} */ test( "proposal validation accepts nested private modules and rejects unrelated access", () => {
  const aModel = fModel();
  const aProposal = fProposal( aModel );
  const sParentId = aProposal.modules[ 0 ].id;
  const sChildId = "module-bbbbbbbbbbbbbbbb";
  const sPeerId = "module-cccccccccccccccc";
  aProposal.modules.push({ id: sChildId, name: "Private Child",
    purpose: "Owns a private implementation.", parent_module_id: sParentId,
    specification_ids: [], implementation_ids: [], implementation_files: [],
    unit_test_ids: [], unit_test_files: [], dependencies: [] }, {
    id: sPeerId, name: "Independent Peer", purpose: "Owns peer behavior.",
    parent_directory: "modules", specification_ids: [], implementation_ids: [],
    implementation_files: [], unit_test_ids: [], unit_test_files: [], dependencies: []
  });
  aProposal.repository_boundary_recommendations.push({ module_id: sChildId,
    kind: "directory", reason: "Private child of the sample module.",
    affected_dependencies: [] }, { module_id: sPeerId, kind: "directory",
    reason: "Independent module.", affected_dependencies: [] });
  const aValid = faProposalValidation( aModel, aProposal );
  assert.strictEqual( aValid.bValid, true, JSON.stringify( aValid.vaIssue, null, 2 ));
  assert.strictEqual( aValid.aRecommendation.proposal.modules.find(( aModule ) => (
    aModule.id === sChildId
  )).parent_module_id, sParentId );

  const aPrivateAccess = structuredClone( aProposal );
  aPrivateAccess.modules.find(( aModule ) => aModule.id === sPeerId )
    .dependencies = [ sChildId ];
  const aInvalid = faProposalValidation( aModel, aPrivateAccess );
  assert.ok( aInvalid.vaIssue.some(( aIssue ) => (
    aIssue.code === "private-module-visibility"
  )), JSON.stringify( aInvalid.vaIssue, null, 2 ));

  const aNoParent = structuredClone( aProposal );
  delete aNoParent.modules[ 1 ].parent_module_id;
  const aNoParentResult = faProposalValidation( aModel, aNoParent );
  assert.ok( aNoParentResult.vaIssue.some(( aIssue ) => (
    aIssue.code === "module-parent-shape"
  )), JSON.stringify( aNoParentResult.vaIssue, null, 2 ));
});

// @proves s-6g7x57
// @proves s-6g7x58
// @proves s-6g7x59
// @proves s-6g7x5a
// @proves s-6g7x5f
// @proves s-6g7x5g
// @proves s-6g7x5q
// @proves s-6g7x5o
// @proves s-6g7x5r
/* {#ut-mp0100} */ test( "validates explicit module repository choices and keeps Git candidates advisory", () => {
  const aModel = fModel();
  const aProposal = fProposal( aModel );
  aProposal.repository_boundary_recommendations = [{
    module_id: aProposal.modules[ 0 ].id,
    kind: "git-subproject-candidate",
    reason: "Independent versioning is useful for this stable interface.",
    affected_dependencies: [ "src/a.js:1 -> child/module" ]
  }];
  const aValid = faProposalValidation( aModel, aProposal );
  assert.ok( !aValid.vaIssue.some(( aIssue ) => (
    aIssue.code.startsWith( "repository-boundary" )
  )), JSON.stringify( aValid.vaIssue ));
  aProposal.project_dependencies.push({ path: "src/a.js", project_id: "project-0123456789abcdef",
    target_module_id: "module-0123456789abcdef" });
  const aDependencyInvalid = faProposalValidation( aModel, aProposal );
  assert.ok( aDependencyInvalid.vaIssue.some(( aIssue ) => (
    aIssue.code === "project-dependency-evidence"
  )));
  aProposal.repository_boundary_recommendations[ 0 ].reason = " ";
  aProposal.repository_boundary_recommendations[ 0 ].affected_dependencies = [];
  const aInvalid = faProposalValidation( aModel, aProposal );
  assert.ok( aInvalid.vaIssue.some(( aIssue ) => (
    aIssue.code === "repository-boundary-rationale"
  )));
});

// @proves s-6g7x5o
// @proves s-6g7x5r
/* {#ut-gpr012} */ test( "preserves an existing child-backed module in proposal validation", () => {
  const aModel = fModel();
  const sProjectId = "project-0123456789abcdef";
  const sModuleId = "module-1111111111111111";
  const sChildPath = "vendor/child";
  const aChild = { project_id: sProjectId, module_id: sModuleId,
    path: sChildPath, kind: "git-subproject", required: true };
  aModel.aFiles = { sDirRoot: process.cwd(),
    aConfig: { child_projects: [ aChild ] } };
  const aModuleMap = { schema_version: 2, modules: [{ id: sModuleId,
    name: "Sample Module", purpose: "Owns one contract.", directory: sChildPath,
    source_files: [], dependencies: [] }], retired_modules: [] };
  const aProposal = fProposal( aModel, sModuleId );
  delete aProposal.modules[ 0 ].parent_directory;
  aProposal.repository_boundary_recommendations = [{ module_id: sModuleId,
    kind: "git-subproject", reason: "Already registered child project.",
    affected_dependencies: [], project_id: sProjectId, path: sChildPath }];
  const aValid = faProposalValidation( aModel, aProposal, { aModuleMap });
  assert.ok( !aValid.vaIssue.some(( aIssue ) => (
    aIssue.code === "repository-boundary-child"
  )), JSON.stringify( aValid.vaIssue ));

  const aWrongBoundary = structuredClone( aProposal );
  aWrongBoundary.repository_boundary_recommendations[ 0 ].path = "other/child";
  const aWrong = faProposalValidation( aModel, aWrongBoundary, { aModuleMap });
  assert.ok( aWrong.vaIssue.some(( aIssue ) => (
    aIssue.code === "repository-boundary-child"
  )), JSON.stringify( aWrong.vaIssue ));

  const aBadShape = structuredClone( aProposal );
  aBadShape.repository_boundary_recommendations = [ {} ];
  assert.ok( faProposalValidation( aModel, aBadShape, { aModuleMap }).vaIssue.some(( aIssue ) => (
    aIssue.code === "repository-boundary-shape"
  )));

  const aBadField = structuredClone( aProposal );
  aBadField.repository_boundary_recommendations = "not-an-array";
  assert.ok( faProposalValidation( aModel, aBadField, { aModuleMap }).vaIssue.some(( aIssue ) => (
    aIssue.code === "field-shape"
  )));

  const aDuplicateBoundary = structuredClone( aProposal );
  aDuplicateBoundary.repository_boundary_recommendations.push(
    structuredClone( aDuplicateBoundary.repository_boundary_recommendations[ 0 ])
  );
  assert.ok( faProposalValidation( aModel, aDuplicateBoundary, { aModuleMap }).vaIssue.some(( aIssue ) => (
    aIssue.code === "repository-boundary-duplicate"
  )));

  const aNotRegistered = fProposal( fModel() );
  aNotRegistered.repository_boundary_recommendations[ 0 ] = {
    module_id: aNotRegistered.modules[ 0 ].id, kind: "git-subproject",
    reason: "Invented child.", affected_dependencies: [],
    project_id: sProjectId, path: sChildPath
  };
  assert.ok( faProposalValidation( fModel(), aNotRegistered ).vaIssue.some(( aIssue ) => (
    aIssue.code === "repository-boundary-child"
  )));

  const aOmitted = structuredClone( aProposal );
  aOmitted.modules = [];
  aOmitted.repository_boundary_recommendations = [];
  assert.ok( faProposalValidation( aModel, aOmitted, { aModuleMap }).vaIssue.some(( aIssue ) => (
    aIssue.code === "repository-boundary-child"
  )));

  const aChangedName = { ...aModuleMap, modules: [{
    ...aModuleMap.modules[ 0 ], name: "Previous Name"
  }] };
  assert.ok( faProposalValidation( aModel, aProposal, { aModuleMap: aChangedName }).vaIssue.some(( aIssue ) => (
    aIssue.code === "repository-boundary-child"
  )));

  const aCandidate = structuredClone( aProposal );
  aCandidate.repository_boundary_recommendations[ 0 ].kind = "git-subproject-candidate";
  assert.ok( faProposalValidation( aModel, aCandidate, { aModuleMap }).vaIssue.some(( aIssue ) => (
    aIssue.code === "repository-boundary-child"
  )));
});

// @proves s-6g7x57
// @proves s-6g7x58
// @proves s-6g7x59
// @proves s-6g7x5a
// @proves s-6g7x5f
// @proves s-6g7x5g
// @proves s-6g7x5o
// @proves s-6g7x5r
// @proves s-6g7x5t
// @proves s-6g7x5z
/* {#ut-gpr013} */ test( "child boundary changes invalidate the proposal fingerprint", () => {
  const sTmp = path.join( __dirname, "../../../../tmp" );
  fs.mkdirSync( sTmp, { recursive: true });
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-proposal-child-fingerprint-" ));
  const aChild = ( sPath, sProjectId, sModuleId ) => {
    const sChildRoot = path.join( sRoot, sPath );
    fs.mkdirSync( path.join( sChildRoot, ".concord", "..", "src" ), { recursive: true });
    fs.mkdirSync( path.join( sChildRoot, ".concord" ), { recursive: true });
    fs.writeFileSync( path.join( sChildRoot, "concord.json" ), JSON.stringify({
      read_directories: [ "src" ], ignored_directories: [ ".git", "node_modules", "tmp" ]
    }));
    fs.writeFileSync( path.join( sChildRoot, ".concord", "module-map.json" ), JSON.stringify({
      schema_version: 2, modules: [{ id: sModuleId, name: "Child", directory: "src" }]
    }));
    fs.writeFileSync( path.join( sChildRoot, "src", "index.js" ), "export const value = true;\n" );
    return { project_id: sProjectId, module_id: sModuleId,
      path: sPath, kind: "git-subproject", required: true };
  };
  try{
    const vaChild = [
      aChild( "vendor/child", "project-0123456789abcdef", "module-1111111111111111" ),
      aChild( "vendor/child-two", "project-1123456789abcdef", "module-2222222222222222" )
    ];
    const aModel = fModel();
    aModel.aFiles = { sDirRoot: sRoot,
      aConfig: { project_id: "project-fedcba9876543210", child_projects: vaChild,
        vsDirRead: [ "src" ], vaSuite: [] },
      fvsPathFile: () => [ "src/a.js" ] };
    aModel.vaCode[ 0 ].sText = [
      'import "../vendor/child/src/index.js";',
      'import "../vendor/child-two/src/index.js";'
    ].join( "\n" ) + "\n";
    const aModuleMap = { schema_version: 2, modules: [{
      id: "module-1111111111111111", name: "Child", purpose: "Child module.",
      directory: "vendor/child", dependencies: []
    }], retired_modules: [] };
    const aBefore = faProposalContext( aModel, { aModuleMap });
    expect( aBefore.aContext.project_dependencies.map(( aEdge ) => aEdge.project_id ).sort())
      .toEqual([ "project-0123456789abcdef", "project-1123456789abcdef" ]);
    expect( aBefore.aContext.project_dependencies ).toContainEqual(expect.objectContaining({
      path: "src/a.js", target_path: "vendor/child/src/index.js",
      project_id: "project-0123456789abcdef",
      target_module_id: "module-1111111111111111", kind: "ImportDeclaration"
    }));
    expect( aBefore.aContext.current_modules[ 0 ]).toMatchObject({
      id: "module-1111111111111111", name: "Child", directory: "vendor/child"
    });
    expect( aBefore.sPrompt ).toContain( "git-subproject-candidate` only when you give a concrete rationale" );
    expect( aBefore.sPrompt ).toContain( "Do not assign, move, rename, split, or include child-owned artifacts" );
    expect( aBefore.sPrompt ).toContain( "Represent every static dependency into a child using the child `project_id` and child-local `module_id`" );
    expect( aBefore.sPrompt ).toContain( "applying a module proposal never creates a repository or converts a module" );
    expect( aBefore.sPrompt ).toContain( "Copy `project_dependencies` exactly from the supplied evidence" );
    expect( aBefore.sPrompt ).toContain( "Preserve the existing id, semantic name, and boundary" );
    expect( aBefore.sPrompt ).toContain( "existing `git-subproject` also copies its exact `project_id` and `path`" );
    expect( aBefore.sPrompt ).toContain( "each Git subproject as independently correct from its own repository, specifications, tests, configuration, and declared external dependencies" );
    expect( aBefore.sPrompt ).toContain( "Consumer-specific integration checks belong to the consumer project" );
    aModel.aFiles.aConfig.child_projects[ 0 ].path = "vendor/renamed-child";
    const aAfter = faProposalContext( aModel, { aModuleMap });
    expect( aAfter.sProjectFingerprint ).not.toBe( aBefore.sProjectFingerprint );
  }
  finally{ fs.rmSync( sRoot, { recursive: true, force: true }); }
});

  // @proves s-12f93c
  // @proves s-1881f3
  /* {#ut-32su9x} */ test( "preview helper reports validated proposal details without writing state", () => {
    const aModel = fModel();
    const sTmp = path.join( __dirname, "../../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-preview-helper-" ));
    const aProposal = fProposal( aModel );
    fs.writeFileSync( path.join( sRoot, "proposal.json" ), JSON.stringify( aProposal ));
    let sOut = "", sErr = "";
    try {
      const nResult = fzReviewProposalFile(
        { sMode: "preview", sPath: "proposal.json", sModule: null }, sRoot,
        aModel, { aMap: null, bStale: false },
        { sProjectFingerprint: "project-fingerprint" },
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
      );
      assert.strictEqual( nResult, 0, sErr );
      const aOut = JSON.parse( sOut );
      assert.strictEqual( aOut.valid, true );
      assert.strictEqual( aOut.complete, true );
      assert.deepStrictEqual( aOut.proposal, { ...aProposal, modules: aProposal.modules.map(( aModule ) => ({
        ...aModule, directory: "modules/sample-module"
      })) });
      assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord" )), false );
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

  // @proves s-9bc47b
  // @proves s-fec634
  /* {#ut-tyc8be} */ test( "submit helper validates and stores proposal remediation without applying it", () => {
    const aModel = fModel();
    const sTmp = path.join( __dirname, "../../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-submit-helper-" ));
    const aProposal = fProposal( aModel );
    aProposal.remediation_tasks = [{
      id: "task-review", kind: "file-split", source_path: "src/a.js",
      artifact_ids: [ "#im-00000001" ],
      description: "Review the required file split.",
      intended_result: "The module owns a separate source file.",
      artifact_groups: [{ module_id: "module-1111111111111111",
        artifact_ids: [ "#im-00000001" ], target_path: "src/a.js",
        application: "manual" }]
    }];
    fs.writeFileSync( path.join( sRoot, "proposal.json" ), JSON.stringify( aProposal ));
    let sOut = "", sErr = "";
    try {
      const nResult = fzReviewProposalFile(
        { sMode: "submit", sPath: "proposal.json", sModule: null }, sRoot,
        aModel, { aMap: null, bStale: false },
        { sProjectFingerprint: "project-fingerprint" },
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
      );
      assert.strictEqual( nResult, 0, sErr );
      const aOut = JSON.parse( sOut );
      assert.strictEqual( aOut.stored, true );
      assert.ok( fs.existsSync( path.resolve( sRoot, aOut.path )));
      assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

  // @proves s-fec634
  /* {#ut-fpjzy1} */ test( "proposal-file helper rejects unreadable and malformed input without state", () => {
    const aModel = fModel();
    const sTmp = path.join( __dirname, "../../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-proposal-read-error-" ));
    let sOut = "", sErr = "";
    const fRun = ( sPath ) => fzReviewProposalFile(
      { sMode: "submit", sPath, sModule: null }, sRoot, aModel,
      { aMap: null, bStale: false }, { sProjectFingerprint: "fingerprint" },
      ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
    );
    try {
      assert.strictEqual( fRun( "missing.json" ), 2 );
      assert.match( sErr, /cannot read proposal/u );
      fs.writeFileSync( path.join( sRoot, "invalid.json" ), "{broken" );
      sErr = "";
      assert.strictEqual( fRun( "invalid.json" ), 2 );
      assert.match( sErr, /cannot read proposal/u );
      assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord" )), false );
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

  // @proves s-9bc47b
  /* {#ut-storf1} */ test( "proposal submit reports storage failure without replacing corrupt state or accepting a map", () => {
    const aModel = fModel();
    const aProposal = fProposal( aModel );
    const aValidation = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aValidation.bValid, true, JSON.stringify( aValidation.vaIssue ));
    const sTmp = path.join( __dirname, "../../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-proposal-store-error-" ));
    const sStoredDir = path.join( sRoot, ".concord/modularization-proposals" );
    const sStoredPath = path.join( sStoredDir,
      aValidation.aRecommendation.id + ".json" );
    fs.mkdirSync( sStoredDir, { recursive: true });
    fs.writeFileSync( sStoredPath, "{existing corrupt record" );
    fs.writeFileSync( path.join( sRoot, "proposal.json" ), JSON.stringify( aProposal ));
    let sOut = "", sErr = "";
    try {
      const nResult = fzReviewProposalFile(
        { sMode: "submit", sPath: "proposal.json", sModule: null },
        sRoot, aModel, { aMap: null, bStale: false },
        { sProjectFingerprint: aValidation.aRecommendation.project_fingerprint },
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
      );
      assert.strictEqual( nResult, 2 );
      assert.strictEqual( sOut, "" );
      assert.match( sErr, /could not store proposal/u );
      assert.match( sErr, /Unexpected token|JSON/u );
      assert.strictEqual( fs.readFileSync( sStoredPath, "utf8" ), "{existing corrupt record" );
      assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

  // @proves s-4d13b9
  // @proves s-9b43e7
  /* {#ut-4q3j2r} */ test( "accepts a one-way cross-module dependency without merging ownership", () => {
    const aModel = fModel({ vaId: [ "A", "B" ], maCode: {
      A: 'import { value } from "./b.js"; export const a = value;\n'
    }});
    aModel.vaCode[ 0 ].sText = 'import { value } from "./b.js"; export const a = value;\n';
    const aProposal = fProposal( aModel );
    const aOriginal = aProposal.modules[ 0 ];
    aProposal.modules = [
      { ...aOriginal, id: "module-1111111111111111",
        specification_ids: [ "s-a" ], implementation_ids: [ "#im-00000001" ],
        implementation_files: [ "src/a.js" ], unit_test_ids: [ "#ut-00000a" ],
        unit_test_files: [ "test/a.test.js" ],
        dependencies: [ "module-2222222222222222" ] },
      { ...aOriginal, id: "module-2222222222222222",
        specification_ids: [ "s-b" ], implementation_ids: [ "#im-00000002" ],
        implementation_files: [ "src/b.js" ], unit_test_ids: [ "#ut-00000b" ],
        unit_test_files: [ "test/b.test.js" ], dependencies: [] }
    ];
    const aResult = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aResult.bValid, true, JSON.stringify( aResult.vaIssue ));
    assert.strictEqual( JSON.stringify( aResult.aRecommendation.proposal.modules.map(( aModule ) => (
      [ aModule.id, aModule.dependencies ]
    ))), JSON.stringify([
      [ "module-1111111111111111", [ "module-2222222222222222" ] ],
      [ "module-2222222222222222", [] ]
    ]));

    const aUnknownDependency = structuredClone( aProposal );
    aUnknownDependency.modules[ 0 ].dependencies = [ "module-9999999999999999" ];
    const aUnknownDependencyResult = faProposalValidation( aModel, aUnknownDependency );
    assert.strictEqual( aUnknownDependencyResult.bValid, false );
    assert.ok( aUnknownDependencyResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "unknown-dependency-module"
        && aIssue.dependency_id === "module-9999999999999999"
    )), JSON.stringify( aUnknownDependencyResult.vaIssue ));
  });

  // @proves s-8a998f
  // @proves s-7j7fsr
  // @proves s-p3m8yz
  /* {#ut-8g4n2c} */ test( "rejects an integration test assigned as a unit test", () => {
    const aModel = fModel();
    aModel.vaCallTest.push({
      sKind: "test", sUnitId: "it-abc123", sTestKind: "integration",
      sPath: "test/integration.test.js", nFirstLine: 4, nLastLine: 8,
      vaStmtLinked: []
    });
    aModel.vaTestParsed.push({ sPath: "test/integration.test.js", sText: "test\n" });
    const aProposal = fProposal( aModel );
    aProposal.integration_test_ids = [];
    aProposal.modules[ 0 ].unit_test_ids.push( "#it-abc123" );
    aProposal.modules[ 0 ].unit_test_files.push( "test/integration.test.js" );
    const aResult = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aResult.bValid, false );
    assert.ok( aResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "integration-test-evidence"
    )));
  });

  // @proves s-12f93c
  // @proves s-1881f3
  /* {#ut-9sblnf} */ test( "canonical preview command reports a proposal without storing it", () => {
    const aModel = fModel();
    const sTmp = path.join( __dirname, "../../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-proposal-preview-command-" ));
    let sOut = "", sErr = "";
    try {
      fs.writeFileSync( path.join( sRoot, "proposal.json" ), JSON.stringify( fProposal( aModel )));
      const nResult = fzProposeModules([ "--preview", "proposal.json" ], sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
          faContextModel: () => ({ aModel, sProblem: null })
        });
      assert.strictEqual( nResult, 0, sErr );
      const aOut = JSON.parse( sOut );
      assert.strictEqual( aOut.valid, true );
      assert.strictEqual( aOut.completeness, "complete" );
      assert.ok( Array.isArray( aOut.proposal.modules ));
      assert.strictEqual( aOut.proposal.modules[ 0 ].directory, "modules/sample-module" );
      assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord" )), false );
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

  // @proves s-fxy4ba
  // @proves s-5rr0e7
  // @proves s-xc16s7
  // @proves s-gy3324
  // @proves s-rsopgh
  // @proves s-c5b8qd
  // @proves s-h4j8qp
  // @proves s-y3c7mn
  /* {#ut-fxy4ba} */ test( "module-map writes keep names and ids when ownership composition changes", () => {
    const sTmp = path.join( __dirname, "../../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-module-map-write-" ));
    try {
      const aPrevious = { modules: [{
        id: "module-1111111111111111", name: "Stable Name",
        purpose: "Stable module purpose.",
        directory: "modules/module-1111111111111111",
        specification_ids: [ "s-old" ]
      }], retired_modules: [] };
      const aProposal = { modules: [{
        id: "module-1111111111111111", name: "Stable Name",
        purpose: "Stable module purpose.",
        directory: "modules/module-1111111111111111",
        specification_ids: [ "s-new" ]
      }], integration_test_ids: [ "#it-abc123" ],
      unexamined_dependencies: [{ path: "src/dynamic.js", reason: "dynamic import" }] };
      const aMap = fzWriteModuleMap( sRoot, aProposal, {
        ownership_fingerprint: "b".repeat( 64 ), project_fingerprint: "c".repeat( 64 )
      }, aPrevious );
      assert.deepStrictEqual(
        [ aMap.modules[ 0 ].id, aMap.modules[ 0 ].name,
          aMap.modules[ 0 ].directory ],
        [ "module-1111111111111111", "Stable Name",
          "modules/module-1111111111111111" ]
      );
      assert.deepStrictEqual( aMap.retired_modules, [] );
      assert.strictEqual( aMap.schema_version, 2 );
      assert.deepStrictEqual( aMap.modules[ 0 ].dependencies, [] );
      assert.deepStrictEqual( JSON.parse( fs.readFileSync(
        path.join( sRoot, ".concord/module-map.json" ), "utf8"
      )).modules, aMap.modules );
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

  // @proves s-af135d
  // @proves s-f6q2ra
  /* {#ut-g4z2mp} */ test( "requires an ordered cycle path and concrete edge-removal plan", () => {
    const aModel = fModel({ vaId: [ "A", "B" ] });
    aModel.vaCode[ 0 ].sText = 'import "./b.js";\n';
    aModel.vaCode[ 1 ].sText = 'import "./a.js";\n';
    const aProposal = fProposal( aModel );
    const aOriginal = aProposal.modules[ 0 ];
    aProposal.modules = [
      { ...aOriginal, id: "module-1111111111111111",
        specification_ids: [ "s-a" ], implementation_ids: [ "#im-00000001" ],
        implementation_files: [ "src/a.js" ], unit_test_ids: [ "#ut-00000a" ],
        unit_test_files: [ "test/a.test.js" ],
        dependencies: [ "module-2222222222222222" ] },
      { ...aOriginal, id: "module-2222222222222222",
        specification_ids: [ "s-b" ], implementation_ids: [ "#im-00000002" ],
        implementation_files: [ "src/b.js" ], unit_test_ids: [ "#ut-00000b" ],
        unit_test_files: [ "test/b.test.js" ],
        dependencies: [ "module-1111111111111111" ] }
    ];
    const aResult = faProposalValidation( aModel, aProposal );
    const aCycle = aResult.vaIssue.find(( aIssue ) => aIssue.code === "cycle-plan-missing" );
    assert.strictEqual( aResult.bValid, true );
    assert.strictEqual( aResult.bComplete, false );
    assert.ok( aCycle );
    assert.deepStrictEqual( aCycle.cycle, [
      "module-1111111111111111", "module-2222222222222222",
      "module-1111111111111111"
    ]);
  });

  // @proves s-6ccnwp
  // @proves s-vj5r0x
  // @proves s-gc0k3u
  /* {#ut-idvl91} */ test( "rejects malformed and duplicate module ids and invalid module names", () => {
    const aModel = fModel({ vaId: [ "A", "B" ] });
    const aProposal = fProposal( aModel );
    aProposal.modules[ 0 ].id = "module-short";
    aProposal.modules[ 0 ].name = "An Invalid Five Word Name";
    const aResult = faProposalValidation( aModel, aProposal );
    assert.ok( aResult.vaIssue.some(( aIssue ) => aIssue.code === "module-id" ));
    const aBadName = fProposal( aModel );
    aBadName.modules[ 0 ].name = "An Invalid Five Word Name";
    assert.ok( faProposalValidation( aModel, aBadName ).vaIssue.some(( aIssue ) => (
      aIssue.code === "module-name"
    )));

    const aDuplicate = fProposal( aModel );
    aDuplicate.modules[ 0 ].specification_ids = [ "s-a" ];
    aDuplicate.modules[ 0 ].implementation_ids = [ "#im-00000001" ];
    aDuplicate.modules[ 0 ].implementation_files = [ "src/a.js" ];
    aDuplicate.modules[ 0 ].unit_test_ids = [ "#ut-00000a" ];
    aDuplicate.modules[ 0 ].unit_test_files = [ "test/a.test.js" ];
    aDuplicate.modules.push({ ...aDuplicate.modules[ 0 ],
      specification_ids: [ "s-b" ], implementation_ids: [ "#im-00000002" ],
      implementation_files: [ "src/b.js" ], unit_test_ids: [ "#ut-00000b" ],
      unit_test_files: [ "test/b.test.js" ] });
    const aDuplicateResult = faProposalValidation( aModel, aDuplicate );
    assert.ok( aDuplicateResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "duplicate-module-id"
    )), JSON.stringify( aDuplicateResult.vaIssue ));

    const aRetired = fProposal( aModel );
    aRetired.modules[ 0 ].id = "module-3333333333333333";
    const aRetiredResult = faProposalValidation( aModel, aRetired, {
      aModuleMap: { modules: [], retired_modules: [{ id: "module-3333333333333333" }] }
    });
    assert.ok( aRetiredResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "retired-module-id"
    )), JSON.stringify( aRetiredResult.vaIssue ));
  });

  // @proves s-33563b
  // @proves s-xc16s7
  // @proves s-x7c3m5
  /* {#ut-k7d3vp} */ test( "a stale accepted map remains available while a replacement proposal is prepared", () => {
    const sTmp = path.join( __dirname, "../../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-stale-module-map-" ));
    try {
      const aModel = fModel();
      const aProposal = fProposal( aModel );
      const aMap = {
        schema_version: 2,
        modules: aProposal.modules.map(( aModule ) => ({ ...aModule,
          directory: "modules/" + aModule.id,
          dependencies: aModule.dependencies || []
        })),
        reviewed_external_dependencies: [], retired_modules: []
      };
      fs.mkdirSync( path.join( sRoot, ".concord" ), { recursive: true });
      fs.writeFileSync( path.join( sRoot, ".concord/module-map.json" ),
        JSON.stringify( aMap ));
      aModel.vaMarker.push({ sType: "s", sId: "s-new123", sPath: "spec/new.md",
        bMalformed: false, bPlaceholder: false });
      const aRead = faReadModuleMap( sRoot, aModel );
      assert.strictEqual( aRead.sProblem, null );
      assert.strictEqual( aRead.bStale, false );
      assert.strictEqual( aRead.aMap.modules[ 0 ].id, aMap.modules[ 0 ].id );
      assert.strictEqual( aRead.aMap.modules[ 0 ].name, aMap.modules[ 0 ].name );
      assert.strictEqual( aRead.aMap.schema_version, 2 );
      assert.deepStrictEqual( aRead.aMap.reviewed_external_dependencies, [] );
      assert.deepStrictEqual( aRead.aMap.retired_modules, [] );
      assert.strictEqual( aRead.vaIssue, undefined,
        "reading the map does not run module-validity checks" );
      const aContext = faProposalContext( aModel, {
        bAcceptedMapStale: aRead.bStale, aModuleMap: aRead.aMap
      });
      assert.ok( aContext.aContext.current_modules.length > 0 );
      assert.ok( aContext.aContext.specifications.some(( aSpec ) => (
        aSpec.id === "s-new123"
      )));
      assert.strictEqual( aContext.aContext.current_modules[ 0 ].id, aMap.modules[ 0 ].id );
      assert.strictEqual( aContext.aContext.current_modules[ 0 ].name, aMap.modules[ 0 ].name );

      const aInvalidMaps = [
        { ...aMap, schema_version: 1 },
        { ...aMap, modules: null },
        { ...aMap, modules: [ aMap.modules[ 0 ], aMap.modules[ 0 ]] },
        { ...aMap, modules: [{ ...aMap.modules[ 0 ], directory: "../escape" }] },
        { ...aMap, modules: [{ ...aMap.modules[ 0 ], name: " " }] },
        { ...aMap, modules: [{ ...aMap.modules[ 0 ], source_files: [ 42 ] }] },
        { ...aMap, modules: [ aMap.modules[ 0 ], {
          id: "module-2222222222222222", name: "Child",
          purpose: "Own child behavior.",
          directory: "modules/not-a-child", parent_module_id: aMap.modules[ 0 ].id,
          dependencies: []
        } ] }
      ];
      for( const aInvalid of aInvalidMaps ){
        fs.writeFileSync( path.join( sRoot, ".concord/module-map.json" ),
          JSON.stringify( aInvalid ));
        const aRejected = faReadModuleMap( sRoot, aModel );
        assert.strictEqual( aRejected.aMap, null );
        assert.match( aRejected.sProblem, /module-map\.json/ );
      }
      fs.writeFileSync( path.join( sRoot, ".concord/module-map.json" ), "{" );
      const aMalformed = faReadModuleMap( sRoot, aModel );
      assert.strictEqual( aMalformed.aMap, null );
      assert.match( aMalformed.sProblem, /module-map\.json/ );
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

  // @proves s-3fd4a2
  // @proves s-7j7fsr
  /* {#ut-kxr6p0} */ test( "reports an implementation group split across ownership as remediation", () => {
    const aModel = fModel({ vaId: [ "A", "B" ] });
    aModel.aLines.vaImplements[ 1 ].sPath = aModel.aLines.vaImplements[ 0 ].sPath;
    aModel.aLines.vaImplements[ 1 ].nSourceStartLine = 1;
    aModel.aLines.vaImplements[ 1 ].nSourceEndLine = 3;
    aModel.aLines.vaTestedBy[ 1 ].sPath = aModel.aLines.vaTestedBy[ 0 ].sPath;
    aModel.aLines.vaTestedBy[ 1 ].nSourceStartLine = 1;
    aModel.aLines.vaTestedBy[ 1 ].nSourceEndLine = 3;
    const aProposal = fProposal( aModel );
    const aOriginal = aProposal.modules[ 0 ];
    aProposal.modules = [
      { ...aOriginal, id: "module-1111111111111111",
        specification_ids: [ "s-a" ], implementation_ids: [ "#im-00000001" ],
        implementation_files: [ "src/a.js" ], unit_test_ids: [ "#ut-00000a" ],
        unit_test_files: [ "test/a.test.js" ] },
      { ...aOriginal, id: "module-2222222222222222",
        specification_ids: [ "s-b" ], implementation_ids: [],
        implementation_files: [], unit_test_ids: [ "#ut-00000b" ],
        unit_test_files: [ "test/b.test.js" ] }
    ];
    const aResult = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aResult.bValid, true, JSON.stringify( aResult.vaIssue ));
    assert.strictEqual( aResult.bComplete, false );
    assert.ok( aResult.vaIssue.some(( aIssue ) => aIssue.code === "remediation-missing" ));
  });

  // @proves s-1c1f4c
  // @proves s-7j7fsr
  // @proves s-ec1e2c
  // @proves s-kpsul4
  // @proves s-9b43e7
  // @proves s-4d7n2f
  // @proves s-8dd373
  // @proves s-a7d2e5
  // @proves s-640095
  /* {#ut-n6q4bw} */ test( "requires actionable remediation for a mixed implementation file", () => {
    const aModel = fModel({ vaId: [ "A", "B" ] });
    aModel.aLines.vaImplements[ 1 ].sPath = "src/a.js";
    aModel.aLines.vaImplements[ 1 ].nSourceStartLine = 4;
    aModel.aLines.vaImplements[ 1 ].nSourceEndLine = 6;
    aModel.aLines.vaTestedBy[ 1 ].sPath = "src/a.js";
    aModel.aLines.vaTestedBy[ 1 ].nSourceStartLine = 4;
    aModel.aLines.vaTestedBy[ 1 ].nSourceEndLine = 6;
    aModel.vaCode = [{ sPath: "src/a.js", sText: "export const a = 1;\n\nexport const b = 2;\n" }];
    const aProposal = fProposal( aModel );
    const aOriginal = aProposal.modules[ 0 ];
    aProposal.modules = [
      { ...aOriginal, id: "module-1111111111111111",
        specification_ids: [ "s-a" ], implementation_ids: [ "#im-00000001" ],
        implementation_files: [ "src/a.js" ], unit_test_ids: [ "#ut-00000a" ],
        unit_test_files: [ "test/a.test.js" ], dependencies: [] },
      { ...aOriginal, id: "module-2222222222222222",
        specification_ids: [ "s-b" ], implementation_ids: [ "#im-00000002" ],
        implementation_files: [ "src/b.js" ], unit_test_ids: [ "#ut-00000b" ],
        unit_test_files: [ "test/b.test.js" ], dependencies: [] }
    ];
    const aMissing = faProposalValidation( aModel, aProposal );
    assert.ok( aMissing.vaIssue.some(( aIssue ) => aIssue.code === "remediation-missing" ),
      JSON.stringify( aMissing.vaIssue ));
    aProposal.remediation_tasks = [{ id: "split-src-a", kind: "file-split",
      artifact_ids: [ "#im-00000001", "#im-00000002" ],
      source_path: "src/a.js", description: "Split the two module regions.",
      intended_result: "Each module implementation has its own file.",
      artifact_groups: [
        { module_id: "module-1111111111111111",
          artifact_ids: [ "#im-00000001" ], target_path: "src/a.js",
          application: "manual" },
        { module_id: "module-2222222222222222",
          artifact_ids: [ "#im-00000002" ], target_path: "src/b.js",
          application: "manual" }
      ] }];
    aProposal.remediation_tasks[ 0 ].artifact_groups[ 1 ].target_path = "../outside/b.js";
    const aUnsafeTarget = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aUnsafeTarget.bValid, false );
    assert.ok( aUnsafeTarget.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-target"
    )), JSON.stringify( aUnsafeTarget.vaIssue ));

    aProposal.remediation_tasks[ 0 ].artifact_groups[ 1 ].target_path = "src/b.js";
    const aComplete = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aComplete.bValid, true );
    assert.strictEqual( aComplete.bComplete, true, JSON.stringify( aComplete.vaIssue ));
    assert.strictEqual(
      JSON.stringify( aComplete.aRecommendation.proposal.remediation_tasks[ 0 ]),
      JSON.stringify( aProposal.remediation_tasks[ 0 ])
    );

    const vaInvalidTasks = [
      [ "remediation-task-shape", ( aCandidate ) => {
        aCandidate.remediation_tasks[ 0 ].description = "  ";
      } ],
      [ "file-split-task-shape", ( aCandidate ) => {
        delete aCandidate.remediation_tasks[ 0 ].artifact_groups;
      } ],
      [ "file-split-group-shape", ( aCandidate ) => {
        aCandidate.remediation_tasks[ 0 ].artifact_groups[ 1 ].application = "guess";
      } ],
      [ "unknown-artifact", ( aCandidate ) => {
        aCandidate.remediation_tasks[ 0 ].artifact_ids[ 1 ] = "#im-not-indexed";
        aCandidate.remediation_tasks[ 0 ].artifact_groups[ 1 ].artifact_ids[ 0 ]
          = "#im-not-indexed";
      } ],
      [ "file-split-owner", ( aCandidate ) => {
        aCandidate.remediation_tasks[ 0 ].artifact_groups[ 1 ].module_id
          = "module-1111111111111111";
      } ],
      [ "file-split-task-artifacts", ( aCandidate ) => {
        aCandidate.remediation_tasks[ 0 ].artifact_ids.pop();
      } ],
      [ "duplicate-remediation-task", ( aCandidate ) => {
        aCandidate.remediation_tasks.push(
          structuredClone( aCandidate.remediation_tasks[ 0 ])
        );
      } ]
    ];
    vaInvalidTasks.forEach(([ sCode, fMutate ]) => {
      const aCandidate = structuredClone( aProposal );
      fMutate( aCandidate );
      const aInvalid = faProposalValidation( aModel, aCandidate );
      assert.ok( aInvalid.vaIssue.some(( aIssue ) => aIssue.code === sCode ),
        sCode + ": " + JSON.stringify( aInvalid.vaIssue ));
    });

    const aMalformedPlan = structuredClone( aProposal );
    aMalformedPlan.file_split_plan = [ null ];
    const aMalformedPlanResult = faProposalValidation( aModel, aMalformedPlan );
    assert.ok( aMalformedPlanResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-plan-entry-shape"
    )), JSON.stringify( aMalformedPlanResult.vaIssue ));

    const aDuplicatePlan = structuredClone( aProposal );
    aDuplicatePlan.file_split_plan = [{ source_path: "spec/a.md", artifact_groups: [
      { module_id: "module-1111111111111111", artifact_ids: [ "s-a" ],
        target_path: "spec/a.md", destination_reason: "Existing module spec.",
        application: "manual" },
      { module_id: "module-1111111111111111", artifact_ids: [ "s-a" ],
        target_path: "spec/a.md", destination_reason: "Existing module spec.",
        application: "manual" }
    ] }];
    const aDuplicatePlanResult = faProposalValidation( aModel, aDuplicatePlan );
    assert.ok( aDuplicatePlanResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-statement-destinations"
    )), JSON.stringify( aDuplicatePlanResult.vaIssue ));

    const aWrongTaskOwner = structuredClone( aProposal );
    aWrongTaskOwner.remediation_tasks = [{ id: "wrong-owner", kind: "file-split",
      source_path: "spec/a.md", artifact_ids: [ "s-a" ],
      description: "Move the statement.", intended_result: "Keep ownership exclusive.",
      artifact_groups: [{ module_id: "module-9999999999999999",
        artifact_ids: [ "s-a" ], target_path: "spec/a.md", application: "manual" }]
    }];
    const aWrongTaskOwnerResult = faProposalValidation( aModel, aWrongTaskOwner );
    assert.ok( aWrongTaskOwnerResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-owner"
    )), JSON.stringify( aWrongTaskOwnerResult.vaIssue ));

    const aMissingTaskDestination = structuredClone( aProposal );
    aMissingTaskDestination.remediation_tasks = [{ id: "missing-destination",
      kind: "file-split", source_path: "spec/a.md", artifact_ids: [ "s-a" ],
      description: "Move the statement.", intended_result: "Keep ownership exclusive.",
      artifact_groups: [{ module_id: "module-1111111111111111",
        artifact_ids: [], target_path: "spec/a.md", application: "manual" }]
    }];
    const aMissingTaskDestinationResult = faProposalValidation( aModel,
      aMissingTaskDestination );
    assert.ok( aMissingTaskDestinationResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "file-split-statement-destinations"
    )), JSON.stringify( aMissingTaskDestinationResult.vaIssue ));
  });

  // @proves s-p8bdvu
  // @proves s-75i09t
  // @proves s-c6536b
  // @proves s-bak9pr
  // @proves s-v2k9fj
  // @proves s-b33d9c
  // @proves s-cb2e28
  // @proves s-mbjt9c
  // @proves s-57e597
  // @proves s-33563b
  // @proves s-0ac975
  // @proves s-b222c7
  // @proves s-gc0k3u
  // @proves s-xc16s7
  // @proves s-xc16s7
  // @proves s-0b19fe
  // @proves s-346df6
  // @proves s-37102a
  // @proves s-c2a1d4
  // @proves s-c29903
  // @proves s-9eb8e4
  // @proves s-6g7x5g
  /* {#ut-p7x2k9} */ test( "builds a fingerprinted inventory and model prompt without editing", () => {
    const aModel = fModel();
    aModel.vaCode[ 0 ].sText = "const loaded = import(moduleName);\n";
    const aContext = faProposalContext( aModel );
    assert.match( aContext.sProjectFingerprint, /^[a-f0-9]{64}$/ );
    assert.ok( aContext.sPrompt.includes( "concord get" ));
    assert.ok( aContext.sPrompt.includes( "concord find" ));
    assert.ok( aContext.sPrompt.includes( "concord query" ));
    assert.ok( aContext.sPrompt.includes( "propose-modules --preview" ));
    assert.match( aContext.sPrompt,
      /Each group has `module_id` \(or null for integration tests\).*concrete `target_path`/s );
    assert.deepStrictEqual( aContext.aContext.unexamined_dependencies.map(( aDependency ) => (
      [ aDependency.path, aDependency.line, aDependency.specifier, aDependency.reason ]
    )), [[ "src/a.js", 1, null, aContext.aContext.unexamined_dependencies[ 0 ]?.reason ]]);
    assert.ok( aContext.aContext.unexamined_dependencies[ 0 ]?.reason );
    assert.doesNotMatch( aContext.sPrompt,
      /(?:read|inspect|open|cat)\s+(?:the\s+)?(?:Concord\s+)?(?:cache|proposal-state|\.concord\b)/i,
      "the model prompt must not direct the model to inspect Concord state files" );
    assert.match( aContext.sPrompt,
      /Reuse a current module id and name when the same semantic module continues/ );
    assert.match( aContext.sPrompt,
      /choose a unique random `module-` plus 16 lowercase hex id/ );
    assert.ok( aContext.sPrompt.includes(
      "Minimize change impact: “The objective should not be to maximize the number of independently deployable components. It should be to minimize the amount of the system that must be understood and revalidated when any individual component changes.”"
    ));
    assert.ok( aContext.sPrompt.includes(
      "Define a module: “A module should be the largest unit of functionality whose correctness can be established independently of its consumers, and the smallest unit whose further decomposition would expose internal complexity rather than conceal it.”"
    ));
    assert.ok( aContext.sPrompt.includes(
      "Choose module size: “The right size for a module is the size that minimizes the expected lifetime cost of safely changing the system in which it participates.”"
    ));
    assert.ok( aContext.sPrompt.includes(
      "Use these principles as the module-boundary criteria; optimize for reduced change impact and expected lifetime safe-change cost, not for the largest possible number of modules."
    ));
    assert.ok( aContext.aContext.specifications.some(( aSpec ) => (
      aSpec.id === "s-a"
    )));
    assert.ok( aContext.aContext.implementation_groups.some(( aGroup ) => (
      aGroup.id && aGroup.path && Array.isArray( aGroup.lines )
        && aGroup.specification_ids.includes( "s-a" )
    )));
    assert.ok( aContext.aContext.tests.some(( aTest ) => (
      aTest.id && aTest.path && Array.isArray( aTest.lines )
        && aTest.proves.includes( "s-a" )
    )));
    assert.deepStrictEqual( aContext.aContext.current_modules, [] );
    assert.ok( Array.isArray( aContext.aContext.dependencies ));
    assert.ok( Array.isArray( aContext.aContext.unexamined_dependencies ));
    assert.deepStrictEqual( aContext.aContext.open_remediation, [] );
    assert.ok( aContext.sPrompt.includes(
      "Reuse a current module id and name when the same semantic module continues"
    ));
    const sModuleId = "module-1111111111111111";
    const aStale = faProposalContext( fModel(), {
      bAcceptedMapStale: true,
      aModuleMap: { modules: [{ id: sModuleId, name: "Existing Name",
        purpose: "Own A.", directory: "modules/alpha",
        specification_ids: [ "s-a" ], implementation_ids: [ "#im-00000001" ],
        implementation_files: [ "src/a.js" ], unit_test_ids: [ "#ut-00000a" ],
        unit_test_files: [ "test/a.test.js" ], dependencies: [] }] }
    });
    assert.ok( aStale.sPrompt.includes( "The previous accepted module map is stale" ));
    assert.strictEqual( aStale.aContext.current_modules[ 0 ].id, sModuleId );
    assert.strictEqual( aStale.aContext.current_modules[ 0 ].name, "Existing Name" );

    const vaPending = [{ id: "split-a", kind: "file-split" }];
    const aPendingContext = faProposalContext( fModel(), {
      aModuleMap: {
        modules: aStale.aContext.current_modules,
        pending_remediation: vaPending
      }
    });
    assert.deepStrictEqual( aPendingContext.aContext.open_remediation, vaPending );

    const aScopedModel = fModel({ vaId: [ "A", "B" ] });
    aScopedModel.vaCode[ 0 ].sText = 'import "./b.js";\n';
    aScopedModel.vaCallTest.push({ sKind: "test", sUnitId: "it-ab1234",
      sTestKind: "integration", sPath: "test/integration.test.js",
      nFirstLine: 3, nLastLine: 5,
      vaStmtLinked: [ aScopedModel.vaMarker[ 0 ], aScopedModel.vaMarker[ 1 ] ]
    });
    const aScopedMap = { modules: [
      { id: "module-1111111111111111", name: "Alpha", purpose: "Own A.",
        directory: "modules/alpha", specification_ids: [ "s-a" ],
        implementation_ids: [ "#im-00000001" ], implementation_files: [ "src/a.js" ],
        unit_test_ids: [ "#ut-00000a" ], unit_test_files: [ "test/a.test.js" ],
        dependencies: [ "module-2222222222222222" ] },
      { id: "module-2222222222222222", name: "Beta", purpose: "Own B.",
        directory: "modules/beta", specification_ids: [ "s-b" ],
        implementation_ids: [ "#im-00000002" ], implementation_files: [ "src/b.js" ],
        unit_test_ids: [ "#ut-00000b" ], unit_test_files: [ "test/b.test.js" ],
        dependencies: [] }
    ] };
    const aBase = faProposalContext( aScopedModel, { aModuleMap: aScopedMap }).aContext;
    const sScopedId = aBase.current_modules.find(( aModule ) => (
      aModule.specification_ids.includes( "s-a" )
    )).id;
    const aScoped = faProposalContext( aScopedModel, {
      sModule: sScopedId, aModuleMap: aScopedMap
    });
    assert.deepStrictEqual( aScoped.aContext.scoped_module.dependencies,
      aBase.current_modules.find(( aModule ) => aModule.id === sScopedId).dependencies );
    assert.ok( aScoped.aContext.tests.some(( aTest ) => (
      aTest.id === "#it-ab1234" && aTest.proves.includes( "s-a" )
        && aTest.proves.includes( "s-b" )
    )));
    assert.ok( aScoped.sPrompt.includes( "This is a module-scoped refinement" ));
    assert.ok( aScoped.sPrompt.includes(
      "Preserve every other module's id, artifact ownership, files, and dependencies exactly"
    ));
  });

  // @proves s-89eb82
  // @proves s-76a4aa
  // @proves s-19q3kw
  // @proves s-9bc47b
  // @proves s-p8m4cz
  /* {#it-papp1y} */ test( "accepted application leaves manual tagged relocations for fixer work", () => {
    const sTmp = path.join( __dirname, "../../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-propose-apply-pending-" ));
    try {
      const aModel = fModel();
      const aProposal = fProposal( aModel );
      aProposal.remediation_tasks = [{
        id: "task-manual-split", kind: "file-split", source_path: "src/a.js",
        artifact_ids: [ "#im-00000001" ],
        description: "Move the implementation into its module directory.",
        intended_result: "The module owns a distinct implementation file.",
        artifact_groups: [{ module_id: "module-1111111111111111",
          artifact_ids: [ "#im-00000001" ], target_path: "src/module-a/a.js",
          application: "manual" }]
      }];
      aProposal.modules[ 0 ].implementation_files = [ "src/module-a/a.js" ];
      fs.writeFileSync( path.join( sRoot, "proposal.json" ), JSON.stringify( aProposal ));
      let sOut = "", sErr = "";
      const fContext = () => ({ aModel, sProblem: null });
      assert.strictEqual( fzProposeModules([ "--submit", "proposal.json" ],
        sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
          faContextModel: fContext
        }), 0, sErr );
      const aStored = JSON.parse( sOut );
      assert.strictEqual( aStored.stored, true );
      const aRecommendation = faProposalValidation( aModel, aProposal ).aRecommendation;
      const aState = { vaOpen: [ aRecommendation ], maRecord: new Map([[ aStored.recommendation_id, {
        disposition: "acted-upon", evidence_fingerprint: aStored.evidence_fingerprint,
        intent_id: "m-human1"
      }]]) };
      sOut = "";
      let vaMoveArg = null;
      assert.strictEqual( fzProposeModules([ "--apply", aStored.recommendation_id ],
        sRoot, ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
          aState, faContextModel: fContext,
          faState: () => aState,
          faReadModuleNames: () => ({ aNames: {}, sProblem: null }),
          fzMove: ( vsArg ) => { vaMoveArg = vsArg; return 0; }
        }), 0, sErr );
      assert.strictEqual( vaMoveArg, null );
      assert.strictEqual( JSON.parse( sOut ).applied, true );
      const aMap = JSON.parse( fs.readFileSync(
        path.join( sRoot, ".concord/module-map.json" ), "utf8"
      ));
      assert.strictEqual( aMap.modules[ 0 ].id, "module-1111111111111111" );
      assert.ok( aMap.pending_remediation.some(( aTask ) => aTask.id === "task-manual-split" ));
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

  // @proves s-af135d
  // @proves s-b8e94b
  // @proves s-720784
  // @proves s-9b43e7
  /* {#ut-pcyc1a} */ test( "a cyclic proposal without a concrete breaking plan stays reviewable but incomplete", () => {
    const aModel = fModel({ vaId: [ "A", "B" ] });
    aModel.vaCode[ 0 ].sText = 'import "./b.js";\n';
    aModel.vaCode[ 1 ].sText = 'import "./a.js";\n';
    const aProposal = fProposal( aModel );
    const aOne = aProposal.modules[ 0 ];
    aProposal.modules = [
      { ...aOne, id: "module-1111111111111111", specification_ids: [ "s-a" ],
        implementation_ids: [ "#im-00000001" ], implementation_files: [ "src/a.js" ],
        unit_test_ids: [ "#ut-00000a" ], unit_test_files: [ "test/a.test.js" ],
        dependencies: [ "module-2222222222222222" ] },
      { ...aOne, id: "module-2222222222222222", specification_ids: [ "s-b" ],
        implementation_ids: [ "#im-00000002" ], implementation_files: [ "src/b.js" ],
        unit_test_ids: [ "#ut-00000b" ], unit_test_files: [ "test/b.test.js" ],
        dependencies: [ "module-1111111111111111" ] }
    ];
    aProposal.remediation_tasks = [{
      id: "task-break-cycle", kind: "dependency-refactor",
      artifact_ids: [ "#im-00000001" ],
      description: "Refactor the dependency edge to remove the cycle.",
      intended_result: "The proposed module dependency graph is acyclic."
    }];
    const aResult = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aResult.bValid, true, JSON.stringify( aResult.vaIssue ));
    assert.strictEqual( aResult.bComplete, false );
    assert.ok( aResult.vaIssue.some(( aIssue ) => aIssue.code === "cycle-plan-missing" ));
  });

  // @proves s-af135d
  // @proves s-b8e94b
  /* {#ut-pcyc2a} */ test( "accepts a cycle plan that removes an edge and leaves a DAG", () => {
    const aModel = fModel({ vaId: [ "A", "B" ] });
    const aProposal = fProposal( aModel );
    const aOne = aProposal.modules[ 0 ];
    aProposal.modules = [
      { ...aOne, id: "module-1111111111111111", specification_ids: [ "s-a" ],
        implementation_ids: [ "#im-00000001" ], implementation_files: [ "src/a.js" ],
        unit_test_ids: [ "#ut-00000a" ], unit_test_files: [ "test/a.test.js" ],
        dependencies: [ "module-2222222222222222" ] },
      { ...aOne, id: "module-2222222222222222", specification_ids: [ "s-b" ],
        implementation_ids: [ "#im-00000002" ], implementation_files: [ "src/b.js" ],
        unit_test_ids: [ "#ut-00000b" ], unit_test_files: [ "test/b.test.js" ],
        dependencies: [ "module-1111111111111111" ] }
    ];
    aProposal.cycle_resolution_plans = [{
      cycle: [ "module-1111111111111111", "module-2222222222222222",
        "module-1111111111111111" ],
      dependency_changes: [{ from: "module-2222222222222222",
        to: "module-1111111111111111", action: "remove",
        reason: "Move the shared type contract so the dependency points only from A to B." }]
    }];
    const aResult = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aResult.bValid, true, JSON.stringify( aResult.vaIssue ));
    assert.strictEqual( aResult.bComplete, true, JSON.stringify( aResult.vaIssue ));

    const vaInvalidPlans = [
      [ "cycle-plan-shape", ( aCandidate ) => {
        aCandidate.cycle_resolution_plans[ 0 ].cycle = [ "module-1111111111111111" ];
      } ],
      [ "cycle-plan-path", ( aCandidate ) => {
        aCandidate.cycle_resolution_plans[ 0 ].cycle = [
          "module-1111111111111111", "module-1111111111111111",
          "module-1111111111111111"
        ];
      } ],
      [ "cycle-plan-change", ( aCandidate ) => {
        aCandidate.cycle_resolution_plans[ 0 ].dependency_changes[ 0 ].reason = "  ";
      } ]
    ];
    vaInvalidPlans.forEach(([ sCode, fMutate ]) => {
      const aCandidate = structuredClone( aProposal );
      fMutate( aCandidate );
      const aInvalid = faProposalValidation( aModel, aCandidate );
      assert.strictEqual( aInvalid.bValid, true, JSON.stringify( aInvalid.vaIssue ));
      assert.strictEqual( aInvalid.bComplete, false, sCode );
      assert.ok( aInvalid.vaIssue.some(( aIssue ) => aIssue.code === sCode ),
        sCode + ": " + JSON.stringify( aInvalid.vaIssue ));
    });
  });

  // @proves s-978af2
  // @proves s-3vt8p9
  // @proves s-3vt8p9
  /* {#ut-pview1} */ test( "proposal view returns remediation evidence without changing proposal state", () => {
    const sTmp = path.join( __dirname, "../../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-proposal-view-" ));
    const aModel = fModel();
    const aProposal = fProposal( aModel );
    aProposal.remediation_tasks = [{
      id: "task-review-a", kind: "manual-refactor", artifact_ids: [ "s-a" ],
      description: "Review the module boundary.",
      intended_result: "The implementation has a clear module boundary."
    }];
    fs.writeFileSync( path.join( sRoot, "proposal.json" ), JSON.stringify( aProposal ));
    const fRun = ( vsArg ) => {
      let sOut = "", sErr = "";
      const nExit = fzProposeModules( vsArg, sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
          faContextModel: () => ({ aModel, sProblem: null })
        });
      assert.strictEqual( nExit, 0, sErr );
      return JSON.parse( sOut );
    };
    try {
      const aSubmitted = fRun([ "--submit", "proposal.json" ]);
      assert.strictEqual( aSubmitted.stored, true );
      const sStoredPath = path.join( sRoot, ".concord/modularization-proposals",
        aSubmitted.recommendation_id + ".json" );
      const sBefore = fs.readFileSync( sStoredPath, "utf8" );
      const aViewed = fRun([ "--view", aSubmitted.recommendation_id ]);
      assert.strictEqual( aViewed.recommendation_id, aSubmitted.recommendation_id );
      assert.strictEqual( aViewed.view_only, true );
      assert.deepStrictEqual( aViewed.proposal.remediation_tasks,
        aProposal.remediation_tasks );
      assert.strictEqual( fs.readFileSync( sStoredPath, "utf8" ), sBefore );
      assert.strictEqual( fs.existsSync( path.join( sRoot, ".concord/module-map.json" )), false );
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

  // @proves s-743ad6
  /* {#it-pqueu1} */ test( "submitted incomplete proposal remains in the review queue", () => {
    const sTmp = path.join( __dirname, "../../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-proposal-queue-" ));
    const aModel = fModel({ vaId: [ "A", "B" ] });
    aModel.vaCode[ 0 ].sText = 'import "./b.js";\n';
    aModel.vaCode[ 1 ].sText = 'import "./a.js";\n';
    const aProposal = fProposal( aModel );
    const aOne = aProposal.modules[ 0 ];
    aProposal.modules = [
      { ...aOne, id: "module-1111111111111111", specification_ids: [ "s-a" ],
        implementation_ids: [ "#im-00000001" ], implementation_files: [ "src/a.js" ],
        unit_test_ids: [ "#ut-00000a" ], unit_test_files: [ "test/a.test.js" ],
        dependencies: [ "module-2222222222222222" ] },
      { ...aOne, id: "module-2222222222222222", specification_ids: [ "s-b" ],
        implementation_ids: [ "#im-00000002" ], implementation_files: [ "src/b.js" ],
        unit_test_ids: [ "#ut-00000b" ], unit_test_files: [ "test/b.test.js" ],
        dependencies: [ "module-1111111111111111" ] }
    ];
    aProposal.remediation_tasks = [{
      id: "task-break-cycle", kind: "dependency-refactor",
      artifact_ids: [ "#im-00000001" ],
      description: "Refactor the dependency edge to remove the cycle.",
      intended_result: "The proposed module dependency graph is acyclic."
    }];
    fs.writeFileSync( path.join( sRoot, "proposal.json" ), JSON.stringify( aProposal ));
    const fRun = ( vsArg ) => {
      let sOut = "", sErr = "";
      const nExit = fzProposeModules( vsArg, sRoot,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, {
          faContextModel: () => ({ aModel, sProblem: null })
        });
      assert.strictEqual( nExit, 0, sErr );
      return JSON.parse( sOut );
    };
    try {
      const aValidated = faProposalValidation( aModel, aProposal );
      assert.strictEqual( aValidated.bValid, true, JSON.stringify( aValidated.vaIssue ));
      assert.strictEqual( aValidated.bComplete, false );
      const aSubmitted = fRun([ "--submit", "proposal.json" ]);
      assert.strictEqual( aSubmitted.stored, true );
      assert.strictEqual( aSubmitted.completeness, "incomplete" );
      const aNext = fRun([ "--next" ]);
      assert.strictEqual( aNext.remaining_count, 1 );
      assert.strictEqual( aNext.candidate.id, aSubmitted.recommendation_id );
      assert.strictEqual( aNext.candidate.proposal_completeness, "incomplete" );
      assert.deepStrictEqual( aNext.candidate.proposal.remediation_tasks,
        aProposal.remediation_tasks );
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

  // @proves s-640095
  // @proves s-789134
  /* {#ut-pmiss1} */ test( "requires a remediation task for every artifact omitted from target ownership", () => {
    const aModel = fModel({ vaId: [ "A", "B" ] });
    const aProposal = fProposal( aModel );
    aProposal.modules[ 0 ].specification_ids = [ "s-a" ];
    aProposal.modules[ 0 ].implementation_ids = [ "#im-00000001" ];
    aProposal.modules[ 0 ].implementation_files = [ "src/a.js" ];
    aProposal.modules[ 0 ].unit_test_ids = [ "#ut-00000a" ];
    aProposal.modules[ 0 ].unit_test_files = [ "test/a.test.js" ];
    const aMissing = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aMissing.bValid, true );
    assert.strictEqual( aMissing.bComplete, false );
    assert.ok( aMissing.vaIssue.some(( aIssue ) => (
      aIssue.code === "remediation-missing" && aIssue.id === "s-b"
    )), JSON.stringify( aMissing.vaIssue ));
  });

  // @proves s-ef6a7f
  // @proves s-789134
  // @proves s-789134
  /* {#ut-ppv2a1} */ test( "proposal intake keeps current-invalid ownership reviewable with remediation", () => {
    const aModel = fModel({ vaId: [ "A", "B" ] });
    const aProposal = fProposal( aModel );
    const aOne = aProposal.modules[ 0 ];
    aProposal.modules = [
      { ...aOne, id: "module-1111111111111111", specification_ids: [ "s-a", "s-b" ],
        implementation_ids: [ "#im-00000001", "#im-00000002" ],
        implementation_files: [ "src/a.js", "src/b.js" ],
        unit_test_ids: [ "#ut-00000a", "#ut-00000b" ],
        unit_test_files: [ "test/a.test.js", "test/b.test.js" ] },
      { ...aOne, id: "module-2222222222222222", specification_ids: [ "s-b" ],
        implementation_ids: [ "#im-00000002" ], implementation_files: [ "src/b.js" ],
        unit_test_ids: [ "#ut-00000b" ], unit_test_files: [ "test/b.test.js" ] }
    ];
    aProposal.remediation_tasks = [{
      id: "task-split-shared-ownership", kind: "ownership-split",
      artifact_ids: [ "s-b", "#im-00000002", "#ut-00000b" ],
      description: "Move the shared statement, implementation, and unit test to the owning module.",
      intended_result: "Each artifact is owned by only the module that implements and verifies it."
    }];
    const aResult = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aResult.bValid, true, JSON.stringify( aResult.vaIssue ));
    assert.strictEqual( aResult.bComplete, false, JSON.stringify( aResult.vaIssue ));
    assert.ok( aResult.aRecommendation );
  });

  // @proves s-9bc47b
  // @proves s-54432f
  // @proves s-743ad6
  // @proves s-n8q4w3
  // @proves s-w4p9k2
  /* {#ut-pst8k2} */ test( "stores only a validated proposal under its stable recommendation id", () => {
    const sTmp = path.join( __dirname, "../../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-stored-proposal-" ));
    try {
      const aModel = fModel();
      const aProposal = fProposal( aModel );
      aProposal.remediation_tasks = [{
        id: "task-store-pending", kind: "file-split", source_path: "src/a.js",
        artifact_ids: [ "#im-00000001" ],
        description: "Move the implementation into its module directory.",
        intended_result: "The module owns a distinct implementation file.",
        artifact_groups: [{ module_id: "module-1111111111111111",
          artifact_ids: [ "#im-00000001" ], target_path: "src/module-a/a.js",
          application: "manual" }]
      }];
      aProposal.modules[ 0 ].implementation_files = [ "src/module-a/a.js" ];
      const aValidation = faProposalValidation( aModel, aProposal );
      assert.strictEqual( aValidation.bValid, true );
      const sPath = fzStoreProposal( sRoot, aValidation );
      assert.ok( fs.existsSync( sPath ));
      const aStored = JSON.parse( fs.readFileSync( sPath, "utf8" ));
      assert.strictEqual( aStored.recommendation_id, aValidation.aRecommendation.id );
      assert.deepStrictEqual( aStored.proposal.remediation_tasks,
        aProposal.remediation_tasks );
      assert.strictEqual( fzStoreProposal( sRoot, aValidation ), sPath,
        "storing identical proposal content under the same id is idempotent" );
      const aCollision = { ...aValidation, aRecommendation: {
        ...aValidation.aRecommendation,
        proposal: { ...aValidation.aRecommendation.proposal,
          scope: { module_id: "module-2222222222222222" } }
      }};
      assert.throws(() => fzStoreProposal( sRoot, aCollision ), /proposal id collision/);
      const sFailedRoot = path.join( sRoot, "failed-write" );
      const sFailedProposal = path.join( sFailedRoot,
        ".concord/modularization-proposals/" + aValidation.aRecommendation.id + ".json" );
      const fRename = fs.renameSync;
      try {
        fs.renameSync = ( sFrom, sTo ) => {
          if( sTo === sFailedProposal ){ throw new Error( "rename denied" ); }
          return fRename.call( fs, sFrom, sTo );
        };
        assert.throws(() => fzStoreProposal( sFailedRoot, aValidation ), /rename denied/);
      }
      finally { fs.renameSync = fRename; }
      assert.strictEqual( fs.existsSync( sFailedProposal ), false,
        "a failed replacement does not leave a partial proposal JSON destination" );
      assert.strictEqual( fs.readdirSync( path.dirname( sFailedProposal )).length, 0,
        "the temporary sibling is cleaned up when replacement fails" );
      assert.throws(() => fzStoreProposal( sRoot, { ...aValidation, bValid: false }),
        /cannot store a proposal with invalid/ );
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

  // @proves s-720784
  // @proves s-3fd4a2
  /* {#ut-qm6x3a} */ test( "keeps missing and duplicate target ownership reviewable", () => {
    const aModel = fModel({ vaId: [ "A", "B" ]});
    const aProposal = fProposal( aModel );
    aProposal.modules[ 0 ].specification_ids.pop();
    const aSecond = { ...aProposal.modules[ 0 ], id: "module-2222222222222222" };
    aProposal.modules.push( aSecond );
    const aResult = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aResult.bValid, true, JSON.stringify( aResult.vaIssue ));
    assert.strictEqual( aResult.bComplete, false );
    assert.ok( aResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "remediation-missing" && aIssue.id === "s-a"
    )), JSON.stringify( aResult.vaIssue ));
    assert.ok( aResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "remediation-missing" && aIssue.id === "s-a"
    )), JSON.stringify( aResult.vaIssue ));
    assert.ok( aResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "remediation-missing" && aIssue.id === "s-b"
    )), JSON.stringify( aResult.vaIssue ));
  });

  // @proves s-3kzmb4
  // @proves s-54432f
  // @proves s-d3w9cx
  /* {#ut-rd8p1x} */ test( "proposal reads return only current validated proposals and surface stale ones", () => {
    const sTmp = path.join( __dirname, "../../../../tmp" );
    fs.mkdirSync( sTmp, { recursive: true });
    const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-read-proposal-" ));
    try {
      const aModel = fModel();
      const aValidation = faProposalValidation( aModel, fProposal( aModel ));
      fzStoreProposal( sRoot, aValidation );
      const aCurrent = faReadProposals( sRoot, aModel );
      assert.strictEqual( aCurrent.sProblem, null );
      assert.strictEqual( aCurrent.vaCurrent.length, 1 );
      assert.strictEqual( aCurrent.vaStale.length, 0 );
      aModel.vaMarker.push({ sType: "s", sId: "s-new123", sPath: "spec/new.md",
        bMalformed: false, bPlaceholder: false });
      const aStale = faReadProposals( sRoot, aModel );
      assert.strictEqual( aStale.vaCurrent.length, 0 );
      assert.strictEqual( aStale.vaStale.length, 1 );
      assert.ok( aStale.vaStale[ 0 ].issues.some(( aIssue ) => (
        aIssue.code === "stale-fingerprint"
      )));
    }
    finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
  });

  // @proves s-3kzmb4
  /* {#ut-sta1e1} */ test( "rejects a proposal whose project fingerprint is stale", () => {
    const aModel = fModel();
    const aProposal = fProposal( aModel );
    aProposal.project_fingerprint = "0".repeat( 64 );
    const aResult = faProposalValidation( aModel, aProposal );
    assert.ok( aResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "stale-fingerprint"
    )), JSON.stringify( aResult.vaIssue ));
  });

  // @proves s-t1h78p
  // @proves s-qj4s12
  /* {#ut-t1h78p} */ test( "refuses an unclassified legacy test identity instead of guessing its kind", () => {
    const aModel = fModel();
    aModel.vaCallTest.push({
      sKind: "test", sName: "legacy test", sUnitId: "legacy-01",
      sTestKind: "unclassified", sPath: "test/legacy.test.js",
      nFirstLine: 8, nLastLine: 12, vaStmtLinked: []
    });
    aModel.vaTestParsed.push({ sPath: "test/legacy.test.js", sText: "test body\n" });
    const aProposal = fProposal( aModel );
    aProposal.unclassified_test_ids = [];
    const aResult = faProposalValidation( aModel, aProposal );
    const aIssue = aResult.vaIssue.find(( aEntry ) => (
      aEntry.code === "unclassified-test"
    ));
    assert.ok( aResult.vaIssue.some(( aEntry ) => (
      aEntry.code === "unclassified-test-evidence"
    )), JSON.stringify( aResult.vaIssue ));
    assert.ok( aIssue );
    assert.match( aIssue.message, /legacy-01/ );
    assert.strictEqual( aIssue.path, "test/legacy.test.js" );
    assert.strictEqual( aIssue.line, 8 );
  });

  // @proves s-b222c7
  // @proves s-4kyj0d
  // @proves s-640095
  /* {#ut-v5r6c2} */ test( "scoped proposal may name an unnamed module but preserves saved names and ownership", () => {
    const aModel = fModel({ vaId: [ "A", "B" ] });
    const aMap = { schema_version: 2, retired_modules: [],
      reviewed_external_dependencies: [], modules: [
        { id: "module-1111111111111111", name: "Saved Scope",
          purpose: "Own A.", directory: "modules/alpha",
          specification_ids: [ "s-a" ], implementation_ids: [ "#im-00000001" ],
          implementation_files: [ "src/a.js" ], unit_test_ids: [ "#ut-00000a" ],
          unit_test_files: [ "test/a.test.js" ], dependencies: [] },
        { id: "module-2222222222222222",
          purpose: "Own B.", directory: "modules/beta",
          specification_ids: [ "s-b" ], implementation_ids: [ "#im-00000002" ],
          implementation_files: [ "src/b.js" ], unit_test_ids: [ "#ut-00000b" ],
          unit_test_files: [ "test/b.test.js" ], dependencies: [] }
      ] };
    const aInitial = faProposalContext( aModel, { aModuleMap: aMap }).aContext;
    assert.strictEqual( aInitial.current_modules.length, 2 );
    const [ aScoped, aUnscoped ] = aInitial.current_modules;
    const aNames = { [ aScoped.id ]: "Saved Scope" };
    const aContext = faProposalContext( aModel, {
      sModule: aScoped.id, aNames, aModuleMap: aMap
    }).aContext;
    const aProposal = {
      schema_version: 3,
      project_fingerprint: aContext.project_fingerprint,
      scope: aContext.scope,
      modules: aContext.current_modules.map(( aModule ) => ({
        ...aModule,
        name: aModule.id === aScoped.id ? "Saved Scope" : "Initial Name",
        purpose: "Owns its assigned behavior.",
        dependencies: []
      })),
      integration_test_ids: [],
      unclassified_test_ids: [],
      unexamined_dependencies: aContext.unexamined_dependencies,
      remediation_tasks: [],
      cycle_resolution_plans: []
    };
    const aValid = faProposalValidation( aModel, aProposal, {
      sModule: aScoped.id, aNames, aModuleMap: aMap
    });
    assert.strictEqual( aValid.bValid, true, JSON.stringify( aValid.vaIssue ));
    assert.strictEqual( aValid.aRecommendation.proposal.modules.find(( aModule ) => (
      aModule.id === aUnscoped.id
    )).name, "Initial Name" );

    const aRenamed = structuredClone( aProposal );
    aRenamed.modules.find(( aModule ) => aModule.id === aScoped.id).name = "Changed Name";
    const aRenamedResult = faProposalValidation( aModel, aRenamed, {
      sModule: aScoped.id, aNames, aModuleMap: aMap
    });
    assert.ok( aRenamedResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "module-name-change"
    )), JSON.stringify( aRenamedResult.vaIssue ));

    const aChanged = structuredClone( aProposal );
    aChanged.modules.find(( aModule ) => aModule.id === aUnscoped.id)
      .specification_ids = aScoped.specification_ids.slice();
    const aChangedResult = faProposalValidation( aModel, aChanged, {
      sModule: aScoped.id, aNames, aModuleMap: aMap
    });
    assert.ok( aChangedResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "scope-changed-unaffected-module"
    )), JSON.stringify( aChangedResult.vaIssue ));

    const aMismatchedScope = structuredClone( aProposal );
    const aMismatchedScopeResult = faProposalValidation( aModel, aMismatchedScope, {
      sModule: aUnscoped.id, aNames, aModuleMap: aMap
    });
    assert.ok( aMismatchedScopeResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "scope-mismatch"
    )), JSON.stringify( aMismatchedScopeResult.vaIssue ));

    const aUnknownScope = structuredClone( aProposal );
    aUnknownScope.scope = { kind: "module", module_id: "module-9999999999999999" };
    const aUnknownScopeResult = faProposalValidation( aModel, aUnknownScope, {
      sModule: "module-9999999999999999", aNames, aModuleMap: aMap
    });
    assert.ok( aUnknownScopeResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "unknown-scope"
    )), JSON.stringify( aUnknownScopeResult.vaIssue ));
  });

  // @proves s-640095
  // @proves s-8b01e5
  // @proves s-a2d141
  // @proves s-b6c50a
  // @proves s-c2x27z
  // @proves s-1j1f2g
  // @proves s-5e58k8
  // @proves s-h4j8qp
  // @proves s-j6t3wv
  /* {#ut-vp8k2d} */ test( "accepts complete, disjoint ownership with a single-module unit test", () => {
    const aModel = fModel();
    const aProposal = fProposal( aModel );

    const aMissingObject = faProposalValidation( aModel, null );
    assert.strictEqual( aMissingObject.bValid, false );
    assert.ok( aMissingObject.vaIssue.some(( aIssue ) => (
      aIssue.code === "proposal-shape"
    )), JSON.stringify( aMissingObject.vaIssue ));

    const aWrongVersion = structuredClone( aProposal );
    aWrongVersion.schema_version = 1;
    const aWrongVersionResult = faProposalValidation( aModel, aWrongVersion );
    assert.strictEqual( aWrongVersionResult.bValid, false );
    assert.ok( aWrongVersionResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "schema-version"
    )), JSON.stringify( aWrongVersionResult.vaIssue ));

    const aMissingArray = structuredClone( aProposal );
    aMissingArray.modules = null;
    const aMissingArrayResult = faProposalValidation( aModel, aMissingArray );
    assert.strictEqual( aMissingArrayResult.bValid, false );
    assert.ok( aMissingArrayResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "field-shape" && aIssue.field === "modules"
    )), JSON.stringify( aMissingArrayResult.vaIssue ));

    const aBadReviewedField = structuredClone( aProposal );
    aBadReviewedField.reviewed_external_dependencies = "not an array";
    const aBadReviewedFieldResult = faProposalValidation( aModel, aBadReviewedField );
    assert.strictEqual( aBadReviewedFieldResult.bValid, false );
    assert.ok( aBadReviewedFieldResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "field-shape" && aIssue.field === "reviewed_external_dependencies"
    )), JSON.stringify( aBadReviewedFieldResult.vaIssue ));

    const vaInvalidProposals = [
      [ "scope-shape", ( aCandidate ) => { aCandidate.scope = { kind: "project" }; } ],
      [ "unknown-artifact", ( aCandidate ) => {
        aCandidate.modules[ 0 ].specification_ids = [ "s-not-indexed" ];
      } ],
      [ "module-shape", ( aCandidate ) => { aCandidate.modules[ 0 ] = null; } ],
      [ "module-purpose", ( aCandidate ) => { aCandidate.modules[ 0 ].purpose = "  "; } ],
      [ "module-field", ( aCandidate ) => {
        aCandidate.modules[ 0 ].dependencies = [ "module-1111111111111111",
          "module-1111111111111111" ];
      } ]
    ];
    vaInvalidProposals.forEach(([ sCode, fMutate ]) => {
      const aCandidate = structuredClone( aProposal );
      fMutate( aCandidate );
      const aInvalid = faProposalValidation( aModel, aCandidate );
      assert.strictEqual( aInvalid.bValid, false, sCode );
      assert.ok( aInvalid.vaIssue.some(( aIssue ) => aIssue.code === sCode ),
        sCode + ": " + JSON.stringify( aInvalid.vaIssue ));
    });

    const aValidation = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aValidation.bValid, true, JSON.stringify( aValidation.vaIssue ));
    assert.strictEqual( aValidation.aRecommendation.kind, "model-proposal" );
    assert.match( aValidation.aRecommendation.id, /^mod-[a-f0-9]{16}$/ );
    const aNormalized = aValidation.aRecommendation.proposal;
    assert.deepStrictEqual( Object.keys( aNormalized ).sort(), [
      "cycle_resolution_plans", "integration_test_ids", "modules",
      "project_dependencies", "repository_boundary_recommendations",
      "project_fingerprint", "remediation_tasks", "schema_version", "scope",
      "unclassified_test_ids", "unexamined_dependencies"
    ].sort());
    assert.strictEqual( aNormalized.schema_version, 3 );
    assert.strictEqual( aNormalized.project_fingerprint, aProposal.project_fingerprint );
    const aModule = aValidation.aRecommendation.proposal.modules[ 0 ];
    assert.strictEqual( JSON.stringify( Object.keys( aModule ).sort() ),
      JSON.stringify([ "dependencies", "directory", "id", "implementation_files",
        "implementation_ids", "name", "purpose", "specification_ids",
        "parent_directory", "unit_test_files", "unit_test_ids" ].sort()));
    [ "id", "name", "purpose", "specification_ids", "implementation_ids",
      "implementation_files", "unit_test_ids", "unit_test_files", "dependencies" ]
      .forEach(( sField ) => assert.strictEqual( JSON.stringify( aModule[ sField ]),
        JSON.stringify( aProposal.modules[ 0 ][ sField ]), sField ));
    assert.strictEqual( aModule.id, aProposal.modules[ 0 ].id );
    assert.strictEqual( faProposalValidation( aModel, fProposal( aModel ))
      .aRecommendation.id, aValidation.aRecommendation.id );
  });

  // @proves s-qj4s12
  // @proves s-pz8x64
  // @proves s-c2a1d4
  // @proves s-m7x3a1
  /* {#ut-x5z3ma} */ test( "requires current unresolved dependency evidence instead of treating it as absent", () => {
    const aModel = fModel();
    aModel.vaCode[ 0 ].sText = "const load = import(moduleName);\n";
    const aProposal = fProposal( aModel );
    aProposal.unexamined_dependencies = [];
    const aResult = faProposalValidation( aModel, aProposal );
    assert.ok( aResult.aContext.unexamined_dependencies.some(( aDependency ) => (
      aDependency.path === "src/a.js" && aDependency.specifier === null
        && aDependency.reason
    )));
    assert.ok( aResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "unexamined-dependency-evidence"
    )));
  });

  // @proves s-u4k8n2
  /* {#ut-rdyn1a} */ test( "proposal intake preserves only exact reviewed runtime evidence", () => {
    const aModel = fModel({ maCode: { A: "require(makePath());\n" }});
    const aProposal = fProposal( aModel );
    const aEvidence = faProposalContext( aModel ).aContext.unexamined_dependencies[ 0 ];
    aProposal.reviewed_external_dependencies = [{
      ...aEvidence,
      rationale: "The loader receives a test extension selected by the suite configuration."
    }];
    const aAccepted = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aAccepted.bValid, true, JSON.stringify( aAccepted.vaIssue ));
    assert.strictEqual(
      aAccepted.aRecommendation.proposal.reviewed_external_dependencies.length, 1
    );

    const aMissingRationale = structuredClone( aProposal );
    aMissingRationale.reviewed_external_dependencies[ 0 ].rationale = "  ";
    const aMissingRationaleResult = faProposalValidation( aModel, aMissingRationale );
    assert.ok( aMissingRationaleResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "reviewed-dependency-shape"
    )), JSON.stringify( aMissingRationaleResult.vaIssue ));

    const aDuplicate = structuredClone( aProposal );
    aDuplicate.reviewed_external_dependencies.push({
      ...aDuplicate.reviewed_external_dependencies[ 0 ],
      rationale: "A second rationale does not make duplicate evidence distinct."
    });
    const aDuplicateResult = faProposalValidation( aModel, aDuplicate );
    assert.ok( aDuplicateResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "duplicate-reviewed-dependency"
    )), JSON.stringify( aDuplicateResult.vaIssue ));

    const aOmitted = structuredClone( aProposal );
    delete aOmitted.reviewed_external_dependencies;
    const aOmittedResult = faProposalValidation( aModel, aOmitted );
    assert.strictEqual( aOmittedResult.bValid, true, JSON.stringify( aOmittedResult.vaIssue ));
    assert.strictEqual( aOmittedResult.aRecommendation.proposal
      .reviewed_external_dependencies, undefined );

    aProposal.reviewed_external_dependencies[ 0 ].line += 1;
    const aStale = faProposalValidation( aModel, aProposal );
    assert.ok( aStale.vaIssue.some(( aIssue ) => (
      aIssue.code === "reviewed-dependency-evidence"
    )), JSON.stringify( aStale.vaIssue ));
  });

  // @proves s-c2x27z
  // @proves s-gy3324
  // @proves s-gc0k3u
  /* {#ut-m3c8qv} */ test( "module identity and saved name survive a changed ownership composition", () => {
    const aModel = fModel({ vaId: [ "A", "B" ] });
    const aProposal = fProposal( aModel );
    delete aProposal.modules[ 0 ].parent_directory;
    const sModuleId = aProposal.modules[ 0 ].id;
    const aPriorMap = { modules: [{
      id: sModuleId, name: "Sample Module",
      directory: "modules/sample-module",
      specification_ids: [ "s-a" ], implementation_ids: [ "#im-00000001" ],
      implementation_files: [ "src/a.js" ], unit_test_ids: [ "#ut-00000a" ],
      unit_test_files: [ "test/a.test.js" ], dependencies: []
    }], retired_modules: [] };
    const aResult = faProposalValidation( aModel, aProposal, {
      aModuleMap: aPriorMap
    });
    assert.strictEqual( aResult.bValid, true, JSON.stringify( aResult.vaIssue ));
    assert.strictEqual( aResult.aRecommendation.proposal.modules[ 0 ].id, sModuleId );
    assert.strictEqual( aResult.aRecommendation.proposal.modules[ 0 ].name, "Sample Module" );

    const aMoved = structuredClone( aProposal );
    aMoved.modules[ 0 ].directory = "modules/a-new-root";
    const aMovedResult = faProposalValidation( aModel, aMoved, {
      aModuleMap: aPriorMap
    });
    assert.ok( aMovedResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "module-directory-changed"
    )), JSON.stringify( aMovedResult.vaIssue ));
  });

  // @proves s-470c96
  /* {#ut-ppath1} */ test( "rejects module file lists that do not match their artifact ids", () => {
    const aModel = fModel();
    const aProposal = fProposal( aModel );
    aProposal.modules[ 0 ].implementation_files = [ "src/other.js" ];
    const aResult = faProposalValidation( aModel, aProposal );
    assert.strictEqual( aResult.bValid, false );
    assert.ok( aResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "artifact-path" && aIssue.expected.includes( "src/a.js" )
        && aIssue.received.includes( "src/other.js" )
    )), JSON.stringify( aResult.vaIssue ));

    const aUnitFileProposal = fProposal( aModel );
    aUnitFileProposal.modules[ 0 ].unit_test_files = [ "test/other.test.js" ];
    const aUnitFileResult = faProposalValidation( aModel, aUnitFileProposal );
    assert.strictEqual( aUnitFileResult.bValid, false );
    assert.ok( aUnitFileResult.vaIssue.some(( aIssue ) => (
      aIssue.code === "artifact-path" && aIssue.expected.includes( "test/a.test.js" )
        && aIssue.received.includes( "test/other.test.js" )
    )), JSON.stringify( aUnitFileResult.vaIssue ));
  });
