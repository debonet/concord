"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzWorklistCommand, faReadWorklist, fsWorklistPath } = require(
  "../scripts/modularization-worklist.js"
);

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
    const aSelectMore = fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleB ] }, sRoot );
    assert.strictEqual( aSelectMore.nExit, 0, aSelectMore.sErr );
    assert.deepStrictEqual( aSelectMore.aOutput.modules.map(( a ) => a.id ), [ sModuleA, sModuleB ]);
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
// @proves s-p2m7d4
/* {#ut-72c94a} */ test( "next resumes the same module from the saved snapshot without reindexing", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal, bAll: true, vsModule: [] }, sRoot );
    const aSaved = faReadWorklist( sRoot, sProposal ).aWorklist;
    delete aSaved.modules[ 0 ].validation_stage;
    fs.writeFileSync( fsWorklistPath( sRoot, sProposal ), JSON.stringify( aSaved ));
    const aFirst = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.strictEqual( aFirst.nExit, 0, aFirst.sErr );
    assert.strictEqual( aFirst.aOutput.current.id, sModuleA );
    assert.strictEqual( aFirst.aOutput.current.validation_stage, "concord" );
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

// @proves s-317e77
// @proves s-220379
// @proves s-b6ebd2
// @proves s-h2m6r8
// @proves s-n5c1w7
// @proves s-r8v2k6
// @proves s-c1f4p9
// @proves s-j3k9c4
// @proves s-t6b9c3
// @proves s-208f17
// @proves s-704296
// @proves s-d9k2w5
/* {#ut-82692f} */ test( "completing a module advances the checklist and records the result", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal, bAll: true, vsModule: [] }, sRoot );
    const aCurrent = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.strictEqual( aCurrent.aOutput.current.validation_stage, "concord" );
    assert.match( aCurrent.aOutput.current.prompt, /Run `concord validate`/ );
    const aPremature = fzRun({ sMode: "complete", sId: sProposal,
      sModule: sModuleA, sNote: "Too early." }, sRoot );
    assert.strictEqual( aPremature.nExit, 2 );
    const aOutOfOrder = fzRun({ sMode: "stage", sId: sProposal, sModule: sModuleA,
      sStage: "behavior", sNote: "Out of order." }, sRoot );
    assert.strictEqual( aOutOfOrder.nExit, 2 );
    assert.match( aOutOfOrder.sErr, /expected the `concord` validation stage/ );
    fzRun({ sMode: "stage", sId: sProposal, sModule: sModuleA,
      sStage: "concord", sNote: "concord validate passed." }, sRoot );
    const aBehavior = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.strictEqual( aBehavior.aOutput.current.validation_stage, "behavior" );
    assert.match( aBehavior.aOutput.current.prompt, /full declared test suite/ );
    assert.match( aBehavior.aOutput.current.prompt, /concord validate-modules/ );
    fzRun({ sMode: "stage", sId: sProposal, sModule: sModuleA,
      sStage: "behavior", sNote: "Tests and module validation passed." }, sRoot );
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
        sStage: "concord", sNote: "concord validate passed." }, sRoot );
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
/* {#ut-f2730e} */ test( "reopening a completed module keeps its status history", () => {
  const sRoot = fzRoot();
  try {
    fzMap( sRoot );
    fzRun({ sMode: "select", sId: sProposal,
      bAll: false, vsModule: [ sModuleA ] }, sRoot );
    fzRun({ sMode: "next", sId: sProposal }, sRoot );
    fzRun({ sMode: "stage", sId: sProposal, sModule: sModuleA,
      sStage: "concord", sNote: "gate pass" }, sRoot );
    fzRun({ sMode: "stage", sId: sProposal, sModule: sModuleA,
      sStage: "behavior", sNote: "full suite passes" }, sRoot );
    fzRun({ sMode: "complete", sId: sProposal, sModule: sModuleA,
      sNote: "First pass complete." }, sRoot );
    const aReopen = fzRun({ sMode: "reopen", sId: sProposal,
      sModule: sModuleA, sNote: "One test still needs attention." }, sRoot );
    assert.strictEqual( aReopen.aOutput.modules[ 0 ].status, "pending" );
    const aSaved = faReadWorklist( sRoot, sProposal ).aWorklist.modules[ 0 ];
    assert.deepStrictEqual( aSaved.history.map(( a ) => a.status ),
      [ "in_progress", "validation:concord", "validation:behavior",
        "completed", "pending" ] );
    assert.strictEqual( aSaved.completion_note, undefined );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-065855
// @proves s-18b1c6
/* {#ut-588539} */ test( "next falls back only when no worklist exists and errors for an unknown explicit id", () => {
  const sRoot = fzRoot();
  try {
    assert.strictEqual( fzRun({ sMode: "next", sId: null }, sRoot ).nExit, null );
    const aMissing = fzRun({ sMode: "next", sId: sProposal }, sRoot );
    assert.strictEqual( aMissing.nExit, 2 );
    assert.match( aMissing.sErr, /no worklist/ );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});
