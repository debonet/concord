"use strict";

const fs = require( "fs" );
const path = require( "path" );

const sWorklistDir = ".concord/modularization-worklists";
const fsWorklistPath = ( sRoot, sId ) => path.join( sRoot, sWorklistDir,
  sId + ".json" );
const fsModuleMapPath = ( sRoot ) => path.join( sRoot, ".concord/module-map.json" );
const fsProposalRecordPath = ( sRoot, sId ) => path.join( sRoot,
  ".concord/modularization-proposals", sId + ".json" );

const fsSafeMapDirectory = ( sValue ) => typeof sValue === "string"
  && sValue.length > 0 && !path.posix.isAbsolute( sValue.replace( /\\/g, "/" ))
  && !sValue.replace( /\\/g, "/" ).split( "/" ).some(( sPart ) => (
    !sPart || sPart === "." || sPart === ".."
  ));

const faNormalizedModules = ( vaModule, sLabel ) => {
  if( !Array.isArray( vaModule )){ throw new Error( sLabel + " modules must be an array" ); }
  const vsId = new Set();
  return vaModule.map(( aModule ) => {
    if( !aModule || typeof aModule !== "object"
      || typeof aModule.id !== "string" || !aModule.id
      || typeof aModule.name !== "string" || !aModule.name.trim()
      || typeof aModule.purpose !== "string" || !aModule.purpose.trim()
      || !Array.isArray( aModule.dependencies )
      || aModule.dependencies.some(( sDependency ) => typeof sDependency !== "string")
      || vsId.has( aModule.id )
    ){ throw new Error( sLabel + " contains a malformed or duplicate module record" ); }
    vsId.add( aModule.id );
    return { id: aModule.id, name: aModule.name, purpose: aModule.purpose,
      dependencies: aModule.dependencies.slice().sort() };
  }).sort(( aA, aB ) => aA.id.localeCompare( aB.id ));
};

const fsModuleComposition = ( vaModule ) => JSON.stringify(
  faNormalizedModules( vaModule, "module composition" )
);

const faReadAppliedProposal = ( sRoot, aMap, sRequestedId ) => {
  const sProposalDir = path.join( sRoot, ".concord/modularization-proposals" );
  const bHasAppliedId = aMap.accepted_proposal_id !== undefined
    && aMap.accepted_proposal_id !== null;
  if( bHasAppliedId
    && aMap.accepted_proposal_id !== sRequestedId
  ){
    return { aRecord: null, sProblem: "accepted module map names a different applied proposal" };
  }
  const sMapComposition = fsModuleComposition( aMap.modules );
  const sRequestedPath = fsProposalRecordPath( sRoot, sRequestedId );
  let aRequested;
  try { aRequested = JSON.parse( fs.readFileSync( sRequestedPath, "utf8" )); }
  catch( e ){
    return { aRecord: null, sProblem: "cannot read saved proposal record for "
      + sRequestedId + ": " + e.message };
  }
  const fValidRecord = ( aRecord, sExpectedId = sRequestedId ) => aRecord
    && aRecord.schema_version === 2
    && typeof aRecord.recommendation_id === "string"
    && aRecord.recommendation_id.length > 0
    && aRecord.recommendation_id === sExpectedId
    && aRecord.proposal && typeof aRecord.proposal === "object"
    && Array.isArray( aRecord.proposal.cycle_resolution_plans )
    && typeof aRecord.project_fingerprint === "string" && aRecord.project_fingerprint;
  if( !fValidRecord( aRequested )){
    return { aRecord: null, sProblem: sRequestedPath + ": malformed saved proposal record" };
  }
  let sRequestedComposition;
  try { sRequestedComposition = fsModuleComposition( aRequested.proposal.modules ); }
  catch( e ){ return { aRecord: null, sProblem: sRequestedPath + ": " + e.message }; }
  if( sRequestedComposition !== sMapComposition ){
    return { aRecord: null, sProblem: "saved proposal module composition does not match the accepted module map" };
  }
  if( bHasAppliedId ){
    return { aRecord: aRequested, sProblem: null };
  }
  let vsFile;
  try {
    vsFile = fs.readdirSync( sProposalDir ).filter(( sName ) => sName.endsWith( ".json" )).sort();
  }
  catch( e ){
    return { aRecord: null, sProblem: sProposalDir + ": " + e.message };
  }
  const vaMatching = [];
  for( const sName of vsFile ){
    const sPath = path.join( sProposalDir, sName );
    let aRecord;
    try { aRecord = JSON.parse( fs.readFileSync( sPath, "utf8" )); }
    catch( e ){
      return { aRecord: null, sProblem: sPath + ": invalid or unreadable saved proposal ("
        + e.message + ")" };
    }
    if( !fValidRecord( aRecord, aRecord?.recommendation_id )){
      return { aRecord: null, sProblem: sPath + ": malformed saved proposal record" };
    }
    if( sName !== aRecord.recommendation_id + ".json" ){
      return { aRecord: null, sProblem: sPath + ": proposal filename does not match its id" };
    }
    try {
      if( fsModuleComposition( aRecord.proposal.modules ) === sMapComposition ){
        vaMatching.push( aRecord );
      }
    }
    catch( e ){
      return { aRecord: null, sProblem: sPath + ": " + e.message };
    }
  }
  if( vaMatching.length !== 1 || vaMatching[ 0 ].recommendation_id !== sRequestedId ){
    return { aRecord: null, sProblem: vaMatching.length > 1
      ? "accepted module map matches multiple saved proposals; application is ambiguous"
      : "saved proposal module composition does not match the accepted module map" };
  }
  return { aRecord: aRequested, sProblem: null };
};

const faValidateAcceptedMap = ( aMap, sPath ) => {
  if( !aMap || typeof aMap !== "object" || Array.isArray( aMap )
    || aMap.schema_version !== 2 || !Array.isArray( aMap.modules )
    || aMap.retired_modules !== undefined && !Array.isArray( aMap.retired_modules )
    || aMap.accepted_proposal_id !== undefined && aMap.accepted_proposal_id !== null
      && typeof aMap.accepted_proposal_id !== "string"
  ){
    return sPath + ": invalid accepted module-map schema";
  }
  const vsId = new Set(), vsDirectory = new Set();
  for( const aModule of aMap.modules ){
    const sDirectory = typeof aModule?.directory === "string"
      ? aModule.directory.replace( /\\/g, "/" ) : "";
    if( !aModule || typeof aModule !== "object"
      || typeof aModule.id !== "string" || !/^module-[a-f0-9]{16}$/.test( aModule.id )
      || typeof aModule.name !== "string" || !aModule.name.trim()
      || typeof aModule.purpose !== "string" || !aModule.purpose.trim()
      || !fsSafeMapDirectory( aModule.directory )
      || !Array.isArray( aModule.dependencies )
      || aModule.dependencies.some(( sId ) => typeof sId !== "string")
      || aModule.source_files !== undefined && (!Array.isArray( aModule.source_files )
        || aModule.source_files.some(( sFile ) => typeof sFile !== "string"))
      || vsId.has( aModule.id ) || vsDirectory.has( sDirectory )
    ){
      return sPath + ": malformed or duplicate accepted module record";
    }
    vsId.add( aModule.id );
    vsDirectory.add( sDirectory );
  }
  return null;
};

// @implements s-f6r2m9
// @tested-by #ut-m2p7q4
// #im-b5e7e0ca
const fzAtomicJson = ( sPath, aValue ) => {
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  const sTemp = sPath + ".tmp-" + process.pid;
  try {
    fs.writeFileSync( sTemp, JSON.stringify( aValue, null, 2 ) + "\n", "utf8" );
    fs.renameSync( sTemp, sPath );
  }
  catch( e ){
    try { fs.unlinkSync( sTemp ); } catch {}
    throw e;
  }
};

// @implements s-u3k7p2
// @tested-by #ut-u3k7p2
// #im-5ca1bdf8
const faReadWorklist = ( sRoot, sId ) => {
  const sPath = fsWorklistPath( sRoot, sId );
  if( !fs.existsSync( sPath )){ return { aWorklist: null, sProblem: null }; }
  try {
    const aWorklist = JSON.parse( fs.readFileSync( sPath, "utf8" ));
    if( aWorklist.schema_version !== 1 || aWorklist.proposal_id !== sId
      || !Array.isArray( aWorklist.modules )
      || !Array.isArray( aWorklist.selected_module_ids )
      || !aWorklist.proposal_snapshot
    ){
      return { aWorklist: null, sProblem: sPath + ": invalid worklist schema" };
    }
    return { aWorklist, sProblem: null };
  }
  catch( e ){
    return { aWorklist: null,
      sProblem: sPath + ": invalid or unreadable worklist (" + e.message + ")" };
  }
};

// @implements s-q9m4v6
// @tested-by #ut-q9m4v6
// #im-aec3655d
const faReadWorklists = ( sRoot ) => {
  const sDir = path.join( sRoot, sWorklistDir );
  if( !fs.existsSync( sDir )){ return { vaWorklist: [], sProblem: null }; }
  let vsName;
  try { vsName = fs.readdirSync( sDir ).filter(( s ) => s.endsWith( ".json" )).sort(); }
  catch( e ){
    return { vaWorklist: [], sProblem: sDir + ": " + e.message };
  }
  const vaWorklist = [];
  for( const sName of vsName ){
    const aRead = faReadWorklist( sRoot, sName.slice( 0, -5 ));
    if( aRead.sProblem ){ return { vaWorklist, sProblem: aRead.sProblem }; }
    if( aRead.aWorklist ){ vaWorklist.push( aRead.aWorklist ); }
  }
  return { vaWorklist, sProblem: null };
};

const faCounts = ( aWorklist ) => {
  const aCount = { selected: aWorklist.modules.length, pending: 0,
    in_progress: 0, completed: 0, blocked: 0 };
  aWorklist.modules.forEach(( aModule ) => {
    if( Object.hasOwn( aCount, aModule.status )){ aCount[ aModule.status ]++; }
  });
  aCount.remaining = aCount.pending + aCount.in_progress;
  return aCount;
};

const faRelevantTasks = ( aWorklist, aModule ) => {
  const vsIds = new Set([
    ...( aModule.specification_ids || []),
    ...( aModule.implementation_ids || []),
    ...( aModule.unit_test_ids || [])
  ]);
  return ( aWorklist.proposal_snapshot.remediation_tasks || [])
    .filter(( aTask ) => (
      ( aTask.artifact_ids || []).some(( sId ) => vsIds.has( sId ))
        || ( aTask.artifact_groups || []).some(( aGroup ) => aGroup.module_id === aModule.id )
    ))
    .map(( aTask ) => {
      const vaOwnGroups = ( aTask.artifact_groups || [])
        .filter(( aGroup ) => aGroup.module_id === aModule.id );
      const vsTaskIds = ( aTask.artifact_ids || []).filter(( sId ) => vsIds.has( sId ));
      return {
        id: aTask.id, kind: aTask.kind, description: aTask.description,
        intended_result: aTask.intended_result,
        ...( aTask.source_path ? { source_path: aTask.source_path } : {}),
        artifact_ids: vsTaskIds.length ? vsTaskIds
          : vaOwnGroups.flatMap(( aGroup ) => aGroup.artifact_ids || []),
        ...( vaOwnGroups.length ? { artifact_groups: vaOwnGroups } : {}),
        ...( aTask.artifact_groups?.length > vaOwnGroups.length ? {
          other_groups: aTask.artifact_groups.filter(( aGroup ) => (
            aGroup.module_id !== aModule.id
          )).map(( aGroup ) => ({ module_id: aGroup.module_id,
            target_path: aGroup.target_path, artifact_count: aGroup.artifact_ids?.length || 0 }))
        } : {})
      };
    });
};

const faRelevantCyclePlans = ( aWorklist, aModule ) => (
  aWorklist.proposal_snapshot.cycle_resolution_plans || [])
  .filter(( aPlan ) => ( aPlan.module_ids || []).includes( aModule.id )
    || ( aPlan.cycle || []).includes( aModule.id ))
  .map(( aPlan ) => ({
    cycle: aPlan.cycle || [],
    dependency_changes: ( aPlan.dependency_changes || []).filter(( aChange ) => (
      aChange.from === aModule.id || aChange.to === aModule.id
    ))
  }));

const faDependencyContext = ( aWorklist, aModule ) => {
  const maModule = new Map(( aWorklist.proposal_snapshot.modules || [])
    .map(( aEntry ) => [ aEntry.id, aEntry ]));
  const vaDependency = ( aModule.dependencies || [])
    .map(( sId ) => maModule.get( sId )).filter( Boolean )
    .map(( aEntry ) => ({ id: aEntry.id, name: aEntry.name,
      purpose: aEntry.purpose, specification_ids: aEntry.specification_ids || [] }));
  const vaDependent = ( aWorklist.proposal_snapshot.modules || [])
    .filter(( aEntry ) => ( aEntry.dependencies || []).includes( aModule.id ))
    .map(( aEntry ) => ({ id: aEntry.id, name: aEntry.name, purpose: aEntry.purpose }));
  return { dependencies: vaDependency, dependents: vaDependent };
};

// @implements s-704296
// @tested-by #ut-704296
// #im-bd957fa0
const faOutput = ( aWorklist, aCurrent = null, sMessage = null ) => {
  const aCounts = faCounts( aWorklist );
  const sNext = aCounts.remaining > 0
    ? "concord propose-modules --next " + aWorklist.proposal_id
    : aCounts.blocked > 0
      ? "Reopen a blocked module with concord propose-modules --reopen "
        + aWorklist.proposal_id + " <module-id> --note <reason>"
      : aCounts.selected > 0 && aCounts.completed === aCounts.selected
        ? "Ask the human whether to propose recursive refinement of any remaining large module."
      : "Select more modules from the saved proposal or continue with concord validate-modules";
  return {
    worklist_id: aWorklist.proposal_id,
    proposal_id: aWorklist.proposal_id,
    progress: aCounts,
    modules: aWorklist.modules.map(( aModule ) => ({
      id: aModule.id, name: aModule.name, status: aModule.status
    })),
    current: aCurrent,
    message: sMessage,
    next: sNext
  };
};

// @implements s-v2wl01
// @implements s-v2wl05
// @implements s-v2wl06
// @implements s-v2wl04
// @implements s-78f9e4
// @implements s-a4f4b9
// @implements s-1df490
// @implements s-390343
// @implements s-7616ce
// @implements s-x4m7q2
// @tested-by #ut-0a5e71
// @tested-by #ut-b07dbc
// @tested-by #ut-84229a
// @tested-by #ut-z9k5p1
// @tested-by #ut-k2p8w4
// @tested-by #ut-v2wl01
// @tested-by #ut-v2wl02
// @tested-by #ut-v2wl03
// @tested-by #ut-v2wl04
// @tested-by #ut-v2wl05
// @tested-by #ut-v2wl06
// @tested-by #ut-kz2m8p
// #im-00465398
const fzSelect = ( sRoot, aOptions, fWrite, fWriteErr ) => {
  if( !/^mod-[a-f0-9]{16}$/.test( aOptions.sId || "" )){
    fWriteErr( "propose-modules: invalid proposal id for worklist selection\n" ); return 2;
  }
  let aWorklist;
  const aExisting = faReadWorklist( sRoot, aOptions.sId );
  if( aExisting.sProblem ){
    fWriteErr( "propose-modules: " + aExisting.sProblem + "\n" ); return 2;
  }
  const sMapPath = fsModuleMapPath( sRoot );
  let aMap;
  try { aMap = JSON.parse( fs.readFileSync( sMapPath, "utf8" )); }
  catch( e ){
    fWriteErr( "propose-modules: cannot read accepted module map "
      + sMapPath + ": " + e.message + "\n" ); return 2;
  }
  const sMapProblem = faValidateAcceptedMap( aMap, sMapPath );
  if( sMapProblem ){
    fWriteErr( "propose-modules: " + sMapProblem + "\n" ); return 2;
  }
  const aApplied = faReadAppliedProposal( sRoot, aMap, aOptions.sId );
  if( aApplied.sProblem ){
    fWriteErr( "propose-modules: cannot establish applied proposal "
      + aOptions.sId + ": " + aApplied.sProblem + "\n" ); return 2;
  }
  if( aExisting.aWorklist ){
    aWorklist = aExisting.aWorklist;
    try {
      if( fsModuleComposition( aWorklist.proposal_snapshot?.modules )
        !== fsModuleComposition( aMap.modules )
      ){
        fWriteErr( "propose-modules: existing worklist is stale for the accepted module map\n" );
        return 2;
      }
    }
    catch( e ){
      fWriteErr( "propose-modules: existing worklist is malformed: " + e.message + "\n" );
      return 2;
    }
  }
  else {
    const aProposalRecord = aApplied.aRecord;
    const maAccepted = new Map( aMap.modules.map(( aModule ) => [ aModule.id, aModule ]));
    const vaSnapshotModule = aProposalRecord.proposal.modules.map(( aModule ) => {
      const aAccepted = maAccepted.get( aModule.id );
      return { ...aModule, directory: aAccepted.directory,
        source_files: aAccepted.source_files || [], dependencies: aAccepted.dependencies };
    });
    aWorklist = {
      schema_version: 1,
      proposal_id: aOptions.sId,
      source_fingerprint: aProposalRecord.project_fingerprint,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      selected_module_ids: [],
      modules: [],
      proposal_snapshot: {
        modules: vaSnapshotModule,
        integration_test_ids: aProposalRecord.proposal.integration_test_ids || [],
        unexamined_dependencies: aProposalRecord.proposal.unexamined_dependencies || [],
        remediation_tasks: aMap.pending_remediation || aProposalRecord.proposal.remediation_tasks || [],
        cycle_resolution_plans: aProposalRecord.proposal.cycle_resolution_plans
      }
    };
  }
  const vaModule = aWorklist.proposal_snapshot.modules || [];
  const vsRequested = aOptions.bAll ? vaModule.map(( aModule ) => aModule.id )
    : aOptions.vsModule;
  const vsUnknown = vsRequested.filter(( sId ) => !vaModule.some(( aModule ) => aModule.id === sId ));
  if( vsUnknown.length ){
    fWriteErr( "propose-modules: module ids are not in proposal "
      + aOptions.sId + ": " + vsUnknown.join( ", " ) + "\n" ); return 2;
  }
  const vsAdded = [];
  vsRequested.forEach(( sId ) => {
    if( aWorklist.selected_module_ids.includes( sId )){ return; }
    const aModule = vaModule.find(( aEntry ) => aEntry.id === sId );
    aWorklist.selected_module_ids.push( sId );
    aWorklist.modules.push({ ...aModule, status: "pending", history: [],
      validation_stage: "behavior" });
    vsAdded.push( sId );
  });
  if( !vsRequested.length ){
    fWriteErr( "propose-modules: select at least one module or use --all\n" ); return 2;
  }
  aWorklist.updated_at = new Date().toISOString();
  try { fzAtomicJson( fsWorklistPath( sRoot, aOptions.sId ), aWorklist ); }
  catch( e ){
    fWriteErr( "propose-modules: could not write worklist: " + e.message + "\n" ); return 2;
  }
  fWrite( JSON.stringify( faOutput( aWorklist, null,
    vsAdded.length ? "Modules added to the durable worklist." : "Those modules are already selected; their statuses were preserved." ), null, 2 ) + "\n" );
  return 0;
};

// @implements s-065855
// @implements s-18b1c6
// @implements s-220379
// @implements s-q9m4v6
// @tested-by #ut-588539
// @tested-by #ut-q8m3v7
// #im-5de3f6db
const fzNext = ( sRoot, sProposalId, fWrite, fWriteErr ) => {
  const aRead = faReadWorklists( sRoot );
  if( aRead.sProblem ){
    fWriteErr( "propose-modules: " + aRead.sProblem + "\n" ); return 2;
  }
  const vaEligible = aRead.vaWorklist.filter(( aWorklist ) => faCounts( aWorklist ).remaining > 0 );
  if( sProposalId ){
    const aWorklist = vaEligible.find(( aEntry ) => aEntry.proposal_id === sProposalId );
    if( !aWorklist ){
      const aKnown = aRead.vaWorklist.find(( aEntry ) => aEntry.proposal_id === sProposalId );
      if( !aKnown ){
        fWriteErr( "propose-modules: no worklist for proposal " + sProposalId + "\n" );
        return 2;
      }
      const aCount = faCounts( aKnown );
      const sMessage = aCount.selected > 0
        && aCount.completed === aCount.selected
        ? "All selected modules are complete. Ask the human whether to propose recursive refinement of any remaining large module."
        : "This worklist has no pending or in-progress modules.";
      fWrite( JSON.stringify( faOutput( aKnown, null, sMessage ), null, 2 ) + "\n" );
      return 0;
    }
    return fzNextFromWorklist( sRoot, aWorklist, fWrite, fWriteErr );
  }
  if( !vaEligible.length ){ return null; }
  if( vaEligible.length > 1 ){
    fWrite( JSON.stringify({
      eligible_worklists: vaEligible.map(( aWorklist ) => ({
        proposal_id: aWorklist.proposal_id, progress: faCounts( aWorklist ),
        created_at: aWorklist.created_at
      })).sort(( aA, aB ) => aA.created_at.localeCompare( aB.created_at )),
      instruction: "Choose a checklist explicitly: concord propose-modules --next <proposal-id>"
    }, null, 2 ) + "\n" );
    return 0;
  }
  return fzNextFromWorklist( sRoot, vaEligible[ 0 ], fWrite, fWriteErr );
};

// @implements s-3a57ef
// @implements s-6cb8fa
// @implements s-511430
// @implements s-550f5d
// @implements s-c7ne4f
// @implements s-8c6r2d
// @implements s-21c8qe
// @implements s-93x21b
// @implements s-3c91ye
// @implements s-q9x5m2
// @implements s-208f17
// @tested-by #ut-72c94a
// @tested-by #ut-h2m6r8
// @tested-by #ut-a4f7n2
// @tested-by #ut-b5g8p3
// #im-aec314fd
const fzNextFromWorklist = ( sRoot, aWorklist, fWrite, fWriteErr ) => {
  let aCurrent = aWorklist.modules.find(( aModule ) => aModule.status === "in_progress" );
  if( !aCurrent ){
    aCurrent = aWorklist.modules.find(( aModule ) => aModule.status === "pending" );
  }
  if( aCurrent.status === "pending" ){
    aCurrent.status = "in_progress";
    aCurrent.started_at = new Date().toISOString();
    aCurrent.history.push({ status: "in_progress", at: aCurrent.started_at });
    aWorklist.updated_at = aCurrent.started_at;
    try { fzAtomicJson( fsWorklistPath( sRoot, aWorklist.proposal_id ), aWorklist ); }
    catch( e ){
      fWriteErr( "propose-modules: could not update worklist: " + e.message + "\n" ); return 2;
    }
  }
  if( !aCurrent.validation_stage || aCurrent.validation_stage === "concord" ){
    aCurrent.validation_stage = "behavior";
    aWorklist.updated_at = new Date().toISOString();
    try { fzAtomicJson( fsWorklistPath( sRoot, aWorklist.proposal_id ), aWorklist ); }
    catch( e ){
      fWriteErr( "propose-modules: could not initialize validation stages: "
        + e.message + "\n" ); return 2;
    }
  }
  const aCurrentModule = {
    id: aCurrent.id, name: aCurrent.name, purpose: aCurrent.purpose,
    specification_ids: aCurrent.specification_ids || [],
    implementation_ids: aCurrent.implementation_ids || [],
    implementation_files: aCurrent.implementation_files || [],
    unit_test_ids: aCurrent.unit_test_ids || [],
    unit_test_files: aCurrent.unit_test_files || [],
    dependencies: aCurrent.dependencies || [],
    related_dependencies: faDependencyContext( aWorklist, aCurrent ),
    remediation_tasks: faRelevantTasks( aWorklist, aCurrent ),
    cycle_resolution_plans: faRelevantCyclePlans( aWorklist, aCurrent )
  };
  const sStagePrompt = aCurrent.validation_stage === "behavior"
      ? [
        "Validate behavior for this module. Compare every owned implementation region and unit test against its specification; add or strengthen behavioral cases where the existing evidence does not distinguish required behavior from incorrect behavior.",
        "Run targeted tests for this module. Do not run `concord validate`, `concord validate --full`, `concord validate-modules`, full coverage, or the full declared project suite for this module item. The batch coordinator runs aggregate module and Concord validation after all selected work items are complete. Record this stage only when targeted tests pass, using `concord propose-modules --stage "
          + aWorklist.proposal_id + " " + aCurrent.id
          + " behavior --note <targeted test evidence>`. Then record this item complete with `--complete`; batch completion still belongs to the coordinator."
      ].join( "\n\n" )
      : "This module's targeted behavior evidence is recorded. Complete this work item with `concord propose-modules --complete "
        + aWorklist.proposal_id + " " + aCurrent.id + " --note <result>`.";
  const sPrompt = [
    "Continue the accepted Concord module proposal one module at a time.",
    "Implement only the current module's assigned artifacts and its listed remediation tasks. Preserve every stable artifact id and immutable specification statement.",
    "Use only the dependency-cycle resolution plans listed for this module; apply the relevant edge changes while preserving other modules' ownership.",
    "Use concord get in batches of at most 30 tags to read the current specification, implementation, and unit-test material. The current required stage is `" + aCurrent.validation_stage + "`.",
    sStagePrompt,
    "Do not begin another module. After this module's work and checks are complete, record it with `concord propose-modules --complete "
      + aWorklist.proposal_id + " " + aCurrent.id + " --note <result>`.",
    "If work cannot continue, record the blocker with `concord propose-modules --block "
      + aWorklist.proposal_id + " " + aCurrent.id + " --note <reason>`.",
    "If the model context is restarted before completion, rerun `concord propose-modules --next "
      + aWorklist.proposal_id + "`; Concord will return this same in-progress module."
  ].join( "\n\n" );
  fWrite( JSON.stringify( faOutput( aWorklist, {
    ...aCurrentModule, status: aCurrent.status,
    validation_stage: aCurrent.validation_stage, prompt: sPrompt
  }, "This module is the current durable work item." ), null, 2 ) + "\n" );
  return 0;
};

// @implements s-v8k3p1
// @implements s-317e77
// @implements s-b6ebd2
// @implements s-5cc766
// @implements s-da05f1
// @tested-by #ut-v8k3p1
// @tested-by #ut-c6h9q4
// @tested-by #ut-21e957
// @tested-by #ut-f2730e
// #im-240e6017
const fzTransition = ( sRoot, aOptions, fWrite, fWriteErr ) => {
  const aRead = faReadWorklist( sRoot, aOptions.sId );
  if( aRead.sProblem || !aRead.aWorklist ){
    fWriteErr( "propose-modules: " + ( aRead.sProblem || "no worklist for proposal " + aOptions.sId ) + "\n" ); return 2;
  }
  const aWorklist = aRead.aWorklist;
  const aModule = aWorklist.modules.find(( aEntry ) => aEntry.id === aOptions.sModule );
  if( !aModule ){
    fWriteErr( "propose-modules: module " + aOptions.sModule + " is not selected in this worklist\n" ); return 2;
  }
  const sPrevious = aModule.status;
  if( aOptions.sMode === "complete" && aModule.validation_stage !== "complete" ){
    fWriteErr( "propose-modules: record targeted behavior evidence before completing this module\n" ); return 2;
  }
  if( aOptions.sMode === "complete" && sPrevious !== "in_progress" ){
    fWriteErr( "propose-modules: only an in-progress module can be completed\n" ); return 2;
  }
  if( aOptions.sMode === "block" && sPrevious !== "in_progress" ){
    fWriteErr( "propose-modules: only an in-progress module can be blocked\n" ); return 2;
  }
  if( aOptions.sMode === "reopen" && ![ "blocked", "completed" ].includes( sPrevious )){
    fWriteErr( "propose-modules: only a blocked or completed module can be reopened\n" ); return 2;
  }
  const sNextStatus = aOptions.sMode === "complete" ? "completed"
    : aOptions.sMode === "block" ? "blocked" : "pending";
  const sAt = new Date().toISOString();
  aModule.status = sNextStatus;
  aModule.history.push({ status: sNextStatus, at: sAt, note: aOptions.sNote });
  if( sNextStatus === "completed" ){
    aModule.completed_at = sAt;
    aModule.completion_note = aOptions.sNote;
  }
  if( sNextStatus === "blocked" ){ aModule.blocked_at = sAt; aModule.block_note = aOptions.sNote; }
  if( sNextStatus === "pending" ){
    delete aModule.completed_at; delete aModule.completion_note;
    delete aModule.blocked_at; delete aModule.block_note;
    aModule.validation_stage = "behavior";
  }
  aWorklist.updated_at = sAt;
  try { fzAtomicJson( fsWorklistPath( sRoot, aOptions.sId ), aWorklist ); }
  catch( e ){
    fWriteErr( "propose-modules: could not update worklist: " + e.message + "\n" ); return 2;
  }
  fWrite( JSON.stringify( faOutput( aWorklist, null,
    aModule.name + " is now " + sNextStatus + "." ), null, 2 ) + "\n" );
  return 0;
};

// @implements s-z5n2c8
// @implements s-93x21b
// @implements s-3c91ye
// @tested-by #ut-z5n2c8
// @tested-by #ut-d7j0r5
// #im-edc2a984
const fzRecordStage = ( sRoot, aOptions, fWrite, fWriteErr ) => {
  const aRead = faReadWorklist( sRoot, aOptions.sId );
  if( aRead.sProblem || !aRead.aWorklist ){
    fWriteErr( "propose-modules: " + ( aRead.sProblem || "no worklist for proposal " + aOptions.sId ) + "\n" ); return 2;
  }
  const aWorklist = aRead.aWorklist;
  const aModule = aWorklist.modules.find(( aEntry ) => aEntry.id === aOptions.sModule );
  if( !aModule || aModule.status !== "in_progress" ){
    fWriteErr( "propose-modules: stage evidence requires the selected in-progress module\n" ); return 2;
  }
  const sCurrent = !aModule.validation_stage || aModule.validation_stage === "concord"
    ? "behavior" : aModule.validation_stage;
  if( aOptions.sStage !== sCurrent ){
    fWriteErr( "propose-modules: expected the `" + sCurrent
      + "` validation stage, not `" + aOptions.sStage + "`\n" ); return 2;
  }
  const sAt = new Date().toISOString();
  aModule.history.push({ status: "validation:" + sCurrent, at: sAt,
    note: aOptions.sNote });
  aModule.validation_stage = "complete";
  aModule.validation_notes ||= [];
  aModule.validation_notes.push({ stage: sCurrent, at: sAt, note: aOptions.sNote });
  aWorklist.updated_at = sAt;
  try { fzAtomicJson( fsWorklistPath( sRoot, aOptions.sId ), aWorklist ); }
  catch( e ){
    fWriteErr( "propose-modules: could not record validation stage: "
      + e.message + "\n" ); return 2;
  }
  fWrite( JSON.stringify( faOutput( aWorklist, {
    id: aModule.id, name: aModule.name, status: aModule.status,
    validation_stage: aModule.validation_stage,
    recorded_stage: sCurrent, validation_notes: aModule.validation_notes
  }, "Targeted behavior evidence recorded; continue with the next worklist item." ), null, 2 ) + "\n" );
  return 0;
};

const fzWorklistCommand = ( aOptions, sRoot, fWrite, fWriteErr ) => {
  if( aOptions.sMode === "select" ){ return fzSelect( sRoot, aOptions, fWrite, fWriteErr ); }
  if( aOptions.sMode === "next" ){ return fzNext( sRoot, aOptions.sId, fWrite, fWriteErr ); }
  if( aOptions.sMode === "stage" ){ return fzRecordStage( sRoot, aOptions, fWrite, fWriteErr ); }
  if([ "complete", "block", "reopen" ].includes( aOptions.sMode )){
    return fzTransition( sRoot, aOptions, fWrite, fWriteErr );
  }
};

module.exports = { sWorklistDir, fsWorklistPath, faReadWorklist, faReadWorklists,
  faCounts, faOutput, fzWorklistCommand };
