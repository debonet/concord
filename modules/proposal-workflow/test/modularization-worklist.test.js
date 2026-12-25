"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzWorklistCommand, faReadWorklist, fsWorklistPath, faOutput } = require(
  "../scripts/modularization-worklist.js"
);
const { faReadWorklists } = require( "../scripts/modularization-worklist.js" );

const sTmp = path.join( __dirname, "../../../tmp" );
fs.mkdirSync( sTmp, { recursive: true });
const sProposal = "mod-2222222222222222";
const sModuleA = "module-1111111111111111";
const sModuleB = "module-3333333333333333";
const sModuleC = "module-4444444444444444";

const faModule = ( id, name, dependencies = []) => ({
  id, name, purpose: name + " purpose",
  specification_ids: [ "s-78f9e4" ],
  implementation_ids: [ "#im-00465398" ],
  implementation_files: [ "scripts/" + name.toLowerCase() + ".js" ],
  unit_test_ids: [ "#ut-0a5e71" ],
  unit_test_files: [ "test/" + name.toLowerCase() + ".test.js" ],
  dependencies
});

const fzRoot = () => fs.mkdtempSync( path.join( sTmp, "concord-module-worklist-" ));
const fzMap = ( sRoot, sAcceptedId = sProposal ) => {
  fs.mkdirSync( path.join( sRoot, ".concord" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, ".concord/module-map.json" ), JSON.stringify({
    schema_version: 1,
    accepted_proposal_id: sAcceptedId,
    project_fingerprint: "fingerprint-before-refactoring",
    source_fingerprint: "ownership-fingerprint",
    modules: [ faModule( sModuleA, "Artifact Parser", [ sModuleB ] ),
      faModule( sModuleB, "Source Reader" ), faModule( sModuleC, "Tree Viewer" ) ],
    integration_test_ids: [],
    unexamined_dependencies: [],
    pending_remediation: [{ id: "split-artifact-file", kind: "file-split",
      artifact_ids: [ "#im-00465398", "#im-other" ],
      artifact_groups: [{ module_id: sModuleA, artifact_ids: [ "#im-00465398" ],
        target_path: "scripts/artifact-parser.js", application: "manual" },
      { module_id: sModuleB, artifact_ids: [ "#im-other" ],
        target_path: "scripts/source-reader.js", application: "manual" }] }]
  }));
  fs.mkdirSync( path.join( sRoot, ".concord/modularization-proposals" ),
    { recursive: true });
  fs.writeFileSync( path.join( sRoot, ".concord/modularization-proposals",
    sAcceptedId + ".json" ), JSON.stringify({
      schema_version: 2, recommendation_id: sAcceptedId,
      proposal: { cycle_resolution_plans: [{
        cycle: [ sModuleA, sModuleB, sModuleA ],
        dependency_changes: [{ from: sModuleB, to: sModuleA,
          action: "remove", reason: "Remove the reverse dependency." }]
      }, {
        cycle: [ sModuleB, sModuleC, sModuleB ],
        dependency_changes: [{ from: sModuleC, to: sModuleB,
          action: "remove", reason: "Remove the tree dependency cycle." }]
      }] }
    }));
};
const fzRun = ( aOptions, sRoot ) => {
  let sOut = "", sErr = "";
  const nExit = fzWorklistCommand( aOptions, sRoot,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; });
  return { nExit, sOut, sErr, aOutput: sOut ? JSON.parse( sOut ) : null };
};

// @proves s-704296
/* {#ut-704296} */ test( "completed worklists direct the caller to recursive refinement", () => {
  const aOut = faOutput({ proposal_id: sProposal,
    modules: [{ id: sModuleA, name: "Artifact Parser", status: "completed" }] });
  assert.match( aOut.next, /Ask the human whether to propose recursive refinement/ );
  assert.deepStrictEqual( aOut.progress,
    { selected: 1, pending: 0, in_progress: 0, completed: 1, blocked: 0, remaining: 0 });
});

// @proves s-78f9e4
// @proves s-a4f4b9
// @proves s-1df490
// @proves s-7616ce
// @proves s-390343
/* {#ut-0a5e71} */ test( "selection creates and extends a durable module checklist", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot );
    const aSelect = fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    assert.strictEqual( aSelect.nExit, 0, aSelect.sErr );
    assert.deepStrictEqual( aSelect.aOutput.modules.map(( a ) => a.id ), [ sModuleA ]);
    const aNotCurrent = fzRun({ sMode: "stage", sId: sProposal,
      sModule: sModuleA, sStage: "concord", sNote: "No module is in progress yet." }, sRoot );
    assert.strictEqual( aNotCurrent.nExit, 2 );
    assert.match( aNotCurrent.sErr, /stage evidence requires the selected in-progress module/ );
    assert.strictEqual( faReadWorklist( sRoot, sProposal ).aWorklist.modules[ 0 ].status,
      "pending" );
    fzRun({ sMode: "next", sId: sProposal }, sRoot );
    const aReselect = fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    assert.strictEqual( aReselect.nExit, 0, aReselect.sErr );
    assert.strictEqual( aReselect.aOutput.modules[ 0 ].status, "in_progress" );
    const aSelectMore = fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleB ] }, sRoot );
    assert.strictEqual( aSelectMore.nExit, 0, aSelectMore.sErr );
    assert.deepStrictEqual( aSelectMore.aOutput.modules.map(( a ) => [ a.id, a.status ]), [
      [ sModuleA, "in_progress" ], [ sModuleB, "pending" ]
    ]);
    assert.strictEqual( faReadWorklist( sRoot, sProposal ).aWorklist
      .proposal_snapshot.remediation_tasks[ 0 ].id, "split-artifact-file" );
    assert.deepStrictEqual( faReadWorklist( sRoot, sProposal ).aWorklist
      .proposal_snapshot.cycle_resolution_plans[ 0 ].cycle,
    [ sModuleA, sModuleB, sModuleA ] );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-78f9e4
// @proves s-220379
/* {#ut-b07dbc} */ test( "select all queues every module and reports checklist counts", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot );
    const aResult = fzRun({ sMode: "select", sId: sProposal,
      bAll: true, vsModule: [] }, sRoot );
    assert.strictEqual( aResult.nExit, 0, aResult.sErr );
    assert.deepStrictEqual( aResult.aOutput.progress,
      { selected: 3, pending: 3, in_progress: 0, completed: 0, blocked: 0, remaining: 3 });
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-55d0e3
// @proves s-x4m7q2
/* {#ut-84229a} */ test( "selection requires the matching applied proposal and rejects unknown modules", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot, "mod-9999999999999999" );
    const aWrongProposal = fzRun({ sMode: "select", sId: sProposal,
      bAll: true, vsModule: [] }, sRoot );
    assert.strictEqual( aWrongProposal.nExit, 2 );
    fzMap( sRoot );
    const aUnknown = fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ "module-9999999999999999" ] }, sRoot );
    assert.strictEqual( aUnknown.nExit, 2 );
    assert.strictEqual( fs.existsSync( fsWorklistPath( sRoot, sProposal )), false );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-3a57ef
// @proves s-6cb8fa
// @proves s-511430
// @proves s-550f5d
// @proves s-21c8qe
/* {#ut-72c94a} */ test( "next resumes the same module from the saved snapshot without reindexing", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal, bAll: true, vsModule: [] }, sRoot );
    const aSaved = faReadWorklist( sRoot, sProposal ).aWorklist;
    aSaved.modules[ 0 ].validation_stage = "concord";
    aSaved.modules[ 0 ].history.push({ status: "validation:concord",
      at: "2026-12-24T00:00:00.000Z", note: "legacy gate record" });
    fs.writeFileSync( fsWorklistPath( sRoot, sProposal ), JSON.stringify( aSaved ));
    const aFirst = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.strictEqual( aFirst.nExit, 0, aFirst.sErr );
    assert.strictEqual( aFirst.aOutput.current.id, sModuleA );
    assert.strictEqual( aFirst.aOutput.current.validation_stage, "behavior" );
    assert.match( aFirst.aOutput.current.prompt, /Run targeted tests for this module/ );
    assert.doesNotMatch( aFirst.aOutput.current.prompt, /Run `concord validate`/ );
    assert.ok( faReadWorklist( sRoot, sProposal ).aWorklist.modules[ 0 ].history.some(
      ( aEntry ) => aEntry.status === "validation:concord" ));
    assert.match( aFirst.aOutput.current.prompt, /concord get in batches/ );
    fs.writeFileSync( path.join( sRoot, "source-changed-after-selection.js" ), "changed" );
    const aResume = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.strictEqual( aResume.aOutput.current.id, sModuleA );
    assert.strictEqual( aResume.aOutput.current.status, "in_progress" );
    assert.strictEqual( aResume.aOutput.current.remediation_tasks[ 0 ].id,
      "split-artifact-file" );
    assert.strictEqual( aResume.aOutput.current.remediation_tasks[ 0 ]
      .artifact_groups.length, 1 );
    assert.deepStrictEqual( aResume.aOutput.current.remediation_tasks[ 0 ]
      .other_groups, [{ module_id: sModuleB, target_path: "scripts/source-reader.js",
        artifact_count: 1 }]);
    assert.deepStrictEqual( aResume.aOutput.current.cycle_resolution_plans, [{
      cycle: [ sModuleA, sModuleB, sModuleA ],
      dependency_changes: [{ from: sModuleB, to: sModuleA,
        action: "remove", reason: "Remove the reverse dependency." }]
    }]);
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-c7ne4f
// @proves s-8c6r2d
// @proves s-93x21b
// @proves s-3c91ye
// @proves s-kt9f4v
// @proves s-2c2wpo
// @proves s-208f17
/* {#ut-h2m6r8} */ test( "next returns the current behavior-stage validation prompt", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    const sPath = fsWorklistPath( sRoot, sProposal );
    const aWorklist = faReadWorklist( sRoot, sProposal ).aWorklist;
    aWorklist.modules[ 0 ].status = "in_progress";
    aWorklist.modules[ 0 ].validation_stage = "behavior";
    fs.writeFileSync( sPath, JSON.stringify( aWorklist ), "utf8" );
    const aNext = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.strictEqual( aNext.nExit, 0, aNext.sErr );
    assert.match( aNext.aOutput.current.prompt, /Validate behavior for this module/ );
    assert.match( aNext.aOutput.current.prompt, /Run targeted tests for this module/ );
    assert.match( aNext.aOutput.current.prompt, /batch coordinator runs aggregate module and Concord validation after all selected work items are complete/ );
    assert.match( aNext.aOutput.current.prompt, /Do not run `concord validate`, `concord validate-modules`, full coverage, or the full declared project suite/ );
    assert.strictEqual( aNext.aOutput.current.validation_stage, "behavior" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-317e77
// @proves s-220379
// @proves s-b6ebd2
// @proves s-2c2wpo
// @proves s-3c91ye
// @proves s-93x21b
// @proves s-8c6r2d
// @proves s-kt9f4v
// @proves s-208f17
// @proves s-704296
// @proves s-317e77
// @proves s-c7ne4f
// @proves s-8c6r2d
// @proves s-93x21b
// @proves s-3c91ye
// @proves s-kt9f4v
/* {#it-82692f} */ test( "completing a module advances the checklist and records the result", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal, bAll: true, vsModule: [] }, sRoot );
    const aCurrent = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.strictEqual( aCurrent.aOutput.current.validation_stage, "behavior" );
    assert.match( aCurrent.aOutput.current.prompt, /Run targeted tests for this module/ );
    assert.doesNotMatch( aCurrent.aOutput.current.prompt, /Run `concord validate`/ );
    const aPremature = fzRun({ sMode: "complete", sId: sProposal,
      sModule: sModuleA, sNote: "Too early." }, sRoot );
    assert.strictEqual( aPremature.nExit, 2 );
    const aOutOfOrder = fzRun({ sMode: "stage", sId: sProposal, sModule: sModuleA,
      sStage: "concord", sNote: "Legacy per-module gate." }, sRoot );
    assert.strictEqual( aOutOfOrder.nExit, 2 );
    assert.match( aOutOfOrder.sErr, /expected the `behavior` validation stage/ );
    const aRecorded = fzRun({ sMode: "stage", sId: sProposal, sModule: sModuleA,
      sStage: "behavior", sNote: "Targeted tests passed." }, sRoot );
    assert.strictEqual( aRecorded.nExit, 0, aRecorded.sErr );
    assert.strictEqual( aRecorded.aOutput.current.validation_stage, "complete" );
    assert.match( aRecorded.aOutput.message, /Targeted behavior evidence recorded/ );
    const aDone = fzRun({ sMode: "complete", sId: sProposal,
      sModule: sModuleA, sNote: "Implemented and checked." }, sRoot );
    assert.strictEqual( aDone.nExit, 0, aDone.sErr );
    assert.strictEqual( aDone.aOutput.modules[ 0 ].status, "completed" );
    assert.match( aDone.aOutput.next, /--next/ );
    const aNext = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.strictEqual( aNext.aOutput.current.id, sModuleB );
    assert.strictEqual( faReadWorklist( sRoot, sProposal ).aWorklist.modules[ 0 ].completion_note,
      "Implemented and checked." );
    [ sModuleB, sModuleC ].forEach(( sModule ) => {
      fzRun({ sMode: "stage", sId: sProposal, sModule,
        sStage: "behavior", sNote: "full suite and module validation passed." }, sRoot );
      fzRun({ sMode: "complete", sId: sProposal, sModule,
        sNote: "Validated." }, sRoot );
      if( sModule === sModuleB ){
        const aFollowing = fzRun({ sMode: "next", sId: sProposal }, sRoot );
        assert.strictEqual( aFollowing.aOutput.current.id, sModuleC );
      }
    });
    const aFinished = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.match( aFinished.aOutput.next, /Ask the human whether to propose recursive refinement/ );
    assert.strictEqual( aFinished.aOutput.current, null );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-5cc766
// @proves s-v8k3p1
/* {#ut-21e957} */ test( "a blocked module is skipped so the next selected module can proceed", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal, bAll: true, vsModule: [] }, sRoot );
    fzRun({ sMode: "next", sId: sProposal }, sRoot );
    const aBlocked = fzRun({ sMode: "block", sId: sProposal,
      sModule: sModuleA, sNote: "Waiting for the import boundary decision." }, sRoot );
    assert.strictEqual( aBlocked.aOutput.modules[ 0 ].status, "blocked" );
    const aNext = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.strictEqual( aNext.aOutput.current.id, sModuleB );
    assert.strictEqual( aNext.aOutput.progress.blocked, 1 );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-da05f1
// @proves s-v8k3p1
/* {#ut-f2730e} */ test( "reopening a completed module keeps its status history", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    fzRun({ sMode: "next", sId: sProposal }, sRoot );
    fzRun({ sMode: "stage", sId: sProposal, sModule: sModuleA,
      sStage: "behavior", sNote: "targeted tests pass" }, sRoot );
    fzRun({ sMode: "complete", sId: sProposal, sModule: sModuleA,
      sNote: "First pass complete." }, sRoot );
    const aReopen = fzRun({ sMode: "reopen", sId: sProposal,
      sModule: sModuleA, sNote: "One test still needs attention." }, sRoot );
    assert.strictEqual( aReopen.aOutput.modules[ 0 ].status, "pending" );
    const aSaved = faReadWorklist( sRoot, sProposal ).aWorklist.modules[ 0 ];
    assert.deepStrictEqual( aSaved.history.map(( a ) => a.status ),
      [ "in_progress", "validation:behavior", "completed", "pending" ] );
    assert.strictEqual( aSaved.completion_note, undefined );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-065855
// @proves s-18b1c6
// @proves s-220379
/* {#ut-588539} */ test( "next falls back only when no worklist exists and errors for an unknown explicit id", () => {
  const sRoot = fzRoot();
  try {
    assert.strictEqual( fzRun({ sMode: "next", sId: null }, sRoot ).nExit, null );
    const aMissing = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.strictEqual( aMissing.nExit, 2 );
    assert.match( aMissing.sErr, /no worklist/ );

    fzMap( sRoot, sProposal );
    fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    const aSingleEligible = fzRun({ sMode: "next", sId: null }, sRoot );
    assert.strictEqual( aSingleEligible.nExit, 0, aSingleEligible.sErr );
    assert.strictEqual( aSingleEligible.aOutput.current.id, sModuleA );
    const sSecondProposal = "mod-5555555555555555";
    fzMap( sRoot, sSecondProposal );
    fzRun({ sMode: "select", sId: sSecondProposal,
      bAll: false, vsModule: [ sModuleB ] }, sRoot );
    const aAmbiguous = fzRun({ sMode: "next", sId: null }, sRoot );
    assert.strictEqual( aAmbiguous.nExit, 0, aAmbiguous.sErr );
    assert.deepStrictEqual(
      aAmbiguous.aOutput.eligible_worklists.map(( aWorklist ) => aWorklist.proposal_id).sort(),
      [ sProposal, sSecondProposal ].sort()
    );
    assert.match( aAmbiguous.aOutput.instruction, /choose a checklist explicitly/i );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-u3k7p2
// @proves s-k2p8w4
/* {#ut-z9k5p1} */ test( "invalid worklist and accepted proposal records are refused without creating a checklist", () => {
  const sRoot = fzRoot();
  try {
    fs.mkdirSync( path.dirname( fsWorklistPath( sRoot, sProposal )), { recursive: true });
    fs.writeFileSync( fsWorklistPath( sRoot, sProposal ), "{bad json", "utf8" );
    const aBadWorklist = fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    assert.strictEqual( aBadWorklist.nExit, 2 );
    assert.match( aBadWorklist.sErr, /invalid or unreadable worklist/ );

    fs.rmSync( fsWorklistPath( sRoot, sProposal ));
    fzMap( sRoot );
    fs.writeFileSync( path.join( sRoot, ".concord/module-map.json" ),
      JSON.stringify({ schema_version: 2, accepted_proposal_id: sProposal, modules: [] }));
    const aBadMap = fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    assert.strictEqual( aBadMap.nExit, 2 );
    assert.match( aBadMap.sErr, /requires the applied module map/ );
    assert.strictEqual( fs.existsSync( fsWorklistPath( sRoot, sProposal )), false );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-f6r2m9
/* {#ut-m2p7q4} */ test( "a failed atomic worklist rename preserves the previous complete checklist", () => {
  const sRoot = fzRoot();
  const fRename = fs.renameSync;
  try {
    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    const sPath = fsWorklistPath( sRoot, sProposal );
    const sBefore = fs.readFileSync( sPath, "utf8" );
    fs.renameSync = () => { throw new Error( "simulated rename failure" ); };
    const aFailed = fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleB ] }, sRoot );
    fs.renameSync = fRename;
    assert.strictEqual( aFailed.nExit, 2 );
    assert.match( aFailed.sErr, /simulated rename failure/ );
    assert.strictEqual( fs.readFileSync( sPath, "utf8" ), sBefore );
    assert.strictEqual( fs.readdirSync( path.dirname( sPath )).join( "," ),
      sProposal + ".json" );
  }
  finally {
    fs.renameSync = fRename;
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-u3k7p2
/* {#ut-u3k7p2} */ test( "worklist reader rejects invalid required fields and reports its path", () => {
  const sRoot = fzRoot();
  const sPath = fsWorklistPath( sRoot, sProposal );
  const aValid = {
    schema_version: 1, proposal_id: sProposal, modules: [],
    selected_module_ids: [], proposal_snapshot: {}
  };
  const vaInvalid = [
    { ...aValid, schema_version: 2 },
    { ...aValid, proposal_id: "mod-9999999999999999" },
    { ...aValid, modules: null },
    { ...aValid, selected_module_ids: null },
    { ...aValid, proposal_snapshot: null }
  ];
  try {
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    vaInvalid.forEach(( aInvalid ) => {
      const sOriginal = JSON.stringify( aInvalid );
      fs.writeFileSync( sPath, sOriginal, "utf8" );
      const aRead = faReadWorklist( sRoot, sProposal );
      assert.strictEqual( aRead.aWorklist, null );
      assert.match( aRead.sProblem, /invalid worklist schema/ );
      assert.ok( aRead.sProblem.includes( sPath ));
      assert.strictEqual( fs.readFileSync( sPath, "utf8" ), sOriginal );
    });
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-k2p8w4
// @proves s-x4m7q2
/* {#ut-k2p8w4} */ test( "selection reports unreadable maps, missing or invalid proposals, and empty requests", () => {
  const sRoot = fzRoot();
  try {
    let aResult = fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    assert.strictEqual( aResult.nExit, 2 );
    assert.match( aResult.sErr, /cannot read accepted module map/ );

    fzMap( sRoot );
    fs.rmSync( path.join( sRoot, ".concord/modularization-proposals",
      sProposal + ".json" ));
    aResult = fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    assert.strictEqual( aResult.nExit, 2 );
    assert.match( aResult.sErr, /cannot read saved proposal record/ );

    fzMap( sRoot );
    fs.writeFileSync( path.join( sRoot, ".concord/modularization-proposals",
      sProposal + ".json" ), JSON.stringify({ recommendation_id: "wrong-id",
        proposal: { cycle_resolution_plans: [] } }), "utf8" );
    aResult = fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    assert.strictEqual( aResult.nExit, 2 );
    assert.match( aResult.sErr, /saved proposal record is invalid/ );

    fzMap( sRoot );
    aResult = fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [] }, sRoot );
    assert.strictEqual( aResult.nExit, 2 );
    assert.match( aResult.sErr, /select at least one module/ );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-q9m4v6
/* {#ut-q8m3v7} */ test( "next reports an unreadable discovered worklist instead of skipping it", () => {
  const sRoot = fzRoot();
  try {
    fs.mkdirSync( path.dirname( fsWorklistPath( sRoot, sProposal )), { recursive: true });
    fs.writeFileSync( fsWorklistPath( sRoot, sProposal ), "{bad json", "utf8" );
    const aResult = fzRun({ sMode: "next", sId: null }, sRoot );
    assert.strictEqual( aResult.nExit, 2 );
    assert.match( aResult.sErr, /invalid or unreadable worklist/ );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-a4f4b9
// @proves s-511430
/* {#ut-a4f7n2} */ test( "next includes matching artifact groups when a remediation task has no directly matching ids", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    const sPath = fsWorklistPath( sRoot, sProposal );
    const aWorklist = faReadWorklist( sRoot, sProposal ).aWorklist;
    aWorklist.proposal_snapshot.remediation_tasks = [{
      id: "group-only-task", kind: "file-split", description: "Split file.",
      intended_result: "One module per file.", artifact_ids: [ "#im-unmatched" ],
      artifact_groups: [{ module_id: sModuleA, target_path: "scripts/a.js",
        artifact_ids: [ "#im-group-a" ] },
      { module_id: sModuleB, target_path: "scripts/b.js",
        artifact_ids: [ "#im-group-b", "#im-group-c" ] }]
    }];
    fs.writeFileSync( sPath, JSON.stringify( aWorklist ), "utf8" );
    const aNext = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.strictEqual( aNext.nExit, 0, aNext.sErr );
    const aTask = aNext.aOutput.current.remediation_tasks[ 0 ];
    assert.deepStrictEqual( aTask.artifact_ids, [ "#im-group-a" ] );
    assert.deepStrictEqual( aTask.other_groups, [{ module_id: sModuleB,
      target_path: "scripts/b.js", artifact_count: 2 }]);
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-3a57ef
/* {#ut-b5g8p3} */ test( "next restores a missing validation stage and leaves state unchanged when the write fails", () => {
  const sRoot = fzRoot();
  const fRename = fs.renameSync;
  try {
    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    const sPath = fsWorklistPath( sRoot, sProposal );
    let aWorklist = faReadWorklist( sRoot, sProposal ).aWorklist;
    aWorklist.modules[ 0 ].status = "in_progress";
    delete aWorklist.modules[ 0 ].validation_stage;
    fs.writeFileSync( sPath, JSON.stringify( aWorklist ), "utf8" );
    const aNext = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.strictEqual( aNext.nExit, 0, aNext.sErr );
    assert.strictEqual( aNext.aOutput.current.validation_stage, "behavior" );

    aWorklist = faReadWorklist( sRoot, sProposal ).aWorklist;
    aWorklist.modules[ 0 ].status = "in_progress";
    delete aWorklist.modules[ 0 ].validation_stage;
    fs.writeFileSync( sPath, JSON.stringify( aWorklist ), "utf8" );
    const sBeforeInitializationFailure = fs.readFileSync( sPath, "utf8" );
    fs.renameSync = () => { throw new Error( "simulated stage initialization failure" ); };
    const aInitializationFailure = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    fs.renameSync = fRename;
    assert.strictEqual( aInitializationFailure.nExit, 2 );
    assert.match( aInitializationFailure.sErr,
      /could not initialize validation stages: simulated stage initialization failure/ );
    assert.strictEqual( fs.readFileSync( sPath, "utf8" ), sBeforeInitializationFailure );

    aWorklist = faReadWorklist( sRoot, sProposal ).aWorklist;
    aWorklist.modules[ 0 ].status = "pending";
    fs.writeFileSync( sPath, JSON.stringify( aWorklist ), "utf8" );
    const sBefore = fs.readFileSync( sPath, "utf8" );
    fs.renameSync = () => { throw new Error( "simulated next write failure" ); };
    const aFailed = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    fs.renameSync = fRename;
    assert.strictEqual( aFailed.nExit, 2 );
    assert.match( aFailed.sErr, /simulated next write failure/ );
    assert.strictEqual( fs.readFileSync( sPath, "utf8" ), sBefore );
  }
  finally {
    fs.renameSync = fRename;
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-q9m4v6
/* {#ut-q9m4v6} */ test( "worklist discovery treats an absent directory as empty and reports unreadable records", () => {
  const sRoot = fzRoot();
  const fReaddir = fs.readdirSync;
  try {
    assert.deepStrictEqual( faReadWorklists( sRoot ), { vaWorklist: [], sProblem: null });
    const sDir = path.dirname( fsWorklistPath( sRoot, sProposal ));
    fs.mkdirSync( sDir, { recursive: true });
    fs.readdirSync = ( sPath, ...vaOption ) => {
      if( sPath === sDir ){ throw new Error( "simulated directory read failure" ); }
      return fReaddir.call( fs, sPath, ...vaOption );
    };
    const aUnreadableDirectory = faReadWorklists( sRoot );
    assert.deepStrictEqual( aUnreadableDirectory.vaWorklist, [] );
    assert.ok( aUnreadableDirectory.sProblem.includes( sDir ));
    assert.match( aUnreadableDirectory.sProblem, /simulated directory read failure/ );
    fs.readdirSync = fReaddir;
    fs.mkdirSync( path.dirname( fsWorklistPath( sRoot, sProposal )), { recursive: true });
    fs.writeFileSync( fsWorklistPath( sRoot, sProposal ), "{bad json", "utf8" );
    const aRead = faReadWorklists( sRoot );
    assert.deepStrictEqual( aRead.vaWorklist, [] );
    assert.ok( aRead.sProblem.includes( fsWorklistPath( sRoot, sProposal )));
    assert.match( aRead.sProblem, /invalid or unreadable worklist/ );
  }
  finally {
    fs.readdirSync = fReaddir;
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-v8k3p1
// @proves s-317e77
// @proves s-b6ebd2
/* {#ut-v8k3p1} */ test( "worklist transition guards reject invalid status changes without altering history", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    const sPath = fsWorklistPath( sRoot, sProposal );
    const sBefore = fs.readFileSync( sPath, "utf8" );
    const aBlocked = fzRun({ sMode: "block", sId: sProposal,
      sModule: sModuleA, sNote: "Not started." }, sRoot );
    assert.strictEqual( aBlocked.nExit, 2 );
    assert.match( aBlocked.sErr, /only an in-progress module can be blocked/ );
    assert.strictEqual( fs.readFileSync( sPath, "utf8" ), sBefore );

    fzRun({ sMode: "next", sId: sProposal }, sRoot );
    const aComplete = fzRun({ sMode: "complete", sId: sProposal,
      sModule: sModuleA, sNote: "Stages incomplete." }, sRoot );
    assert.strictEqual( aComplete.nExit, 2 );
    assert.match( aComplete.sErr, /record targeted behavior evidence/ );

    const aSaved = faReadWorklist( sRoot, sProposal ).aWorklist;
    aSaved.modules[ 0 ].validation_stage = "complete";
    fs.writeFileSync( fsWorklistPath( sRoot, sProposal ), JSON.stringify( aSaved ), "utf8" );
    const aCompleted = fzRun({ sMode: "complete", sId: sProposal,
      sModule: sModuleA, sNote: "Both checks passed." }, sRoot );
    assert.strictEqual( aCompleted.nExit, 0, aCompleted.sErr );
    const aCompletedRecord = faReadWorklist( sRoot, sProposal ).aWorklist.modules[ 0 ];
    assert.strictEqual( aCompletedRecord.status, "completed" );
    assert.strictEqual( aCompletedRecord.completion_note, "Both checks passed." );

    const sCompletedState = fs.readFileSync( fsWorklistPath( sRoot, sProposal ), "utf8" );
    const aRepeatCompletion = fzRun({ sMode: "complete", sId: sProposal,
      sModule: sModuleA, sNote: "Repeated completion." }, sRoot );
    assert.strictEqual( aRepeatCompletion.nExit, 2 );
    assert.match( aRepeatCompletion.sErr,
      /only an in-progress module can be completed/ );
    assert.strictEqual( fs.readFileSync( fsWorklistPath( sRoot, sProposal ), "utf8" ),
      sCompletedState );

    const aReopen = fzRun({ sMode: "reopen", sId: sProposal,
      sModule: sModuleA, sNote: "Revisit the completed module." }, sRoot );
    assert.strictEqual( aReopen.nExit, 0, aReopen.sErr );
    const sPendingState = fs.readFileSync( fsWorklistPath( sRoot, sProposal ), "utf8" );
    const aRepeatReopen = fzRun({ sMode: "reopen", sId: sProposal,
      sModule: sModuleA, sNote: "Already pending." }, sRoot );
    assert.strictEqual( aRepeatReopen.nExit, 2 );
    assert.match( aRepeatReopen.sErr,
      /only a blocked or completed module can be reopened/ );
    assert.strictEqual( fs.readFileSync( fsWorklistPath( sRoot, sProposal ), "utf8" ),
      sPendingState );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-v8k3p1
/* {#ut-c6h9q4} */ test( "transition errors on unknown worklists and modules and preserves state after write failure", () => {
  const sRoot = fzRoot();
  const fRename = fs.renameSync;
  try {
    const aMissing = fzRun({ sMode: "block", sId: sProposal,
      sModule: sModuleA, sNote: "Missing." }, sRoot );
    assert.strictEqual( aMissing.nExit, 2 );
    assert.match( aMissing.sErr, /no worklist for proposal/ );

    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    fzRun({ sMode: "next", sId: sProposal }, sRoot );
    const sPath = fsWorklistPath( sRoot, sProposal );
    let aWorklist = faReadWorklist( sRoot, sProposal ).aWorklist;
    aWorklist.modules[ 0 ].validation_stage = "complete";
    fs.writeFileSync( sPath, JSON.stringify( aWorklist ), "utf8" );
    const aUnknownModule = fzRun({ sMode: "block", sId: sProposal,
      sModule: sModuleB, sNote: "Unknown selection." }, sRoot );
    assert.strictEqual( aUnknownModule.nExit, 2 );
    assert.match( aUnknownModule.sErr, /is not selected in this worklist/ );

    const sBefore = fs.readFileSync( sPath, "utf8" );
    fs.renameSync = () => { throw new Error( "simulated transition write failure" ); };
    const aFailed = fzRun({ sMode: "complete", sId: sProposal,
      sModule: sModuleA, sNote: "Done." }, sRoot );
    fs.renameSync = fRename;
    assert.strictEqual( aFailed.nExit, 2 );
    assert.match( aFailed.sErr, /simulated transition write failure/ );
    assert.strictEqual( fs.readFileSync( sPath, "utf8" ), sBefore );
  }
  finally {
    fs.renameSync = fRename;
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-z5n2c8
// @proves s-93x21b
// @proves s-3c91ye
/* {#ut-z5n2c8} */ test( "stage evidence must match the current in-progress stage and rejected claims preserve the worklist", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    fzRun({ sMode: "next", sId: sProposal }, sRoot );
    const sPath = fsWorklistPath( sRoot, sProposal );
    const sBefore = fs.readFileSync( sPath, "utf8" );
    const aWrongStage = fzRun({ sMode: "stage", sId: sProposal,
      sModule: sModuleA, sStage: "concord", sNote: "Legacy gate claim." }, sRoot );
    assert.strictEqual( aWrongStage.nExit, 2 );
    assert.match( aWrongStage.sErr, /expected the `behavior` validation stage/ );
    assert.strictEqual( fs.readFileSync( sPath, "utf8" ), sBefore );
    const aRecorded = fzRun({ sMode: "stage", sId: sProposal,
      sModule: sModuleA, sStage: "behavior", sNote: "Targeted tests passed." }, sRoot );
    assert.strictEqual( aRecorded.nExit, 0, aRecorded.sErr );
    assert.strictEqual( aRecorded.aOutput.current.validation_stage, "complete" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-z5n2c8
/* {#ut-d7j0r5} */ test( "stage recording reports missing worklists and preserves records when atomic persistence fails", () => {
  const sRoot = fzRoot();
  const fRename = fs.renameSync;
  try {
    const aMissing = fzRun({ sMode: "stage", sId: sProposal,
      sModule: sModuleA, sStage: "behavior", sNote: "Missing." }, sRoot );
    assert.strictEqual( aMissing.nExit, 2 );
    assert.match( aMissing.sErr, /no worklist for proposal/ );

    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    fzRun({ sMode: "next", sId: sProposal }, sRoot );
    const sPath = fsWorklistPath( sRoot, sProposal );
    const sBefore = fs.readFileSync( sPath, "utf8" );
    fs.renameSync = () => { throw new Error( "simulated stage write failure" ); };
    const aFailed = fzRun({ sMode: "stage", sId: sProposal,
      sModule: sModuleA, sStage: "behavior", sNote: "Targeted tests passed." }, sRoot );
    fs.renameSync = fRename;
    assert.strictEqual( aFailed.nExit, 2 );
    assert.match( aFailed.sErr, /simulated stage write failure/ );
    assert.strictEqual( fs.readFileSync( sPath, "utf8" ), sBefore );
  }
  finally {
    fs.renameSync = fRename;
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});
