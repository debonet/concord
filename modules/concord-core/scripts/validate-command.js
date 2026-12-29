"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faContextModel } = require( "../../project-index/scripts/project-relationship-context.js" );
const { fRunPhase } = require( "./command-timing.js" );
const { fzGate, sUsage } = require( "./validate.js" );
const { faIncrementalState } = require( "./incremental-validation.js" );
const { faReadDirty, faAddDirty, fClearDirty } = require( "./dirty-worklist.js" );
const { faCheckFreshness, fzWriteCheckpoint } = require(
  "./successful-evidence-checkpoint.js"
);

// @implements s-r9d7x3
// @tested-by #ut-c2v7m9
// #im-932f414a
const sValidationPolicy = "validation-gate-v2";
const faValidationInputs = ( sRoot, reader, aModel ) => {
  const maInput = new Map();
  ( aModel.vaSourceFastCheck || []).forEach(( aFile ) => {
    if( typeof aFile.sPath === "string" ){
      maInput.set( aFile.sPath.replace( /\\/g, "/" ), { sPath: aFile.sPath,
        sKind: "indexed-source" } );
    }
    if( typeof aFile.sPathSidecar === "string" ){
      maInput.set( aFile.sPathSidecar.replace( /\\/g, "/" ), {
        sPath: aFile.sPathSidecar, sKind: "sidecar"
      } );
    }
  });
  [ "concord.json", ".concord/module-map.json",
    ".concord/specification-hashes.json", ".concord/motive-hashes.json" ]
    .forEach(( sPath ) => maInput.set( sPath, { sPath, sKind: "configuration" }));
  const vaArtifact = Array.from( new Set([
    ...( aModel.vaMarker || []).map(( a ) => a.sId
      ? ( a.sId.startsWith( "#" ) ? a.sId : "#" + a.sId ) : null ),
    ...( aModel.vaCallTest || []).map(( a ) => a.sUnitId
      ? ( a.sTestKind === "integration" ? "#it-" : "#ut-" )
        + a.sUnitId.replace( /^#?(?:ut|it)-/u, "" ) : null ),
    ...( aModel.vaImplements || []).map(( a ) => a.sImplementationId
      ? "#im-" + a.sImplementationId : null )
  ].filter( Boolean ))).sort();
  return { vaInput: Array.from( maInput.values()).filter(( aInput ) => {
    try{ return fs.statSync( path.join( sRoot, aInput.sPath )).isFile(); }
    catch{ return false; }
  }), vaArtifact };
};
const fSaveValidationEvidence = ( sRoot, aContext, aEvidence ) => {
  const aInputs = faValidationInputs( sRoot, aContext.reader, aContext.aModel );
  return fzWriteCheckpoint( sRoot, "validate", {
    sPolicy: sValidationPolicy,
    vaRoot: [ ...( aContext.reader.aConfig.dirs_specs || []),
      ...( aContext.reader.aConfig.dirs_intents || []),
      ...( aContext.reader.aConfig.dirs_guidance || []),
      ...( aContext.reader.aConfig.vsDirTest || []),
      ...( aContext.reader.aConfig.aCoverage?.vsDirSource || []) ],
    ...aInputs, aEvidence
  });
};

// @implements s-2cf8vn
// @tested-by #ut-qup30a
// #im-4090299a
const fzFinishFullGate = ( sRoot, aContext, nGate, sMode,
  aDeps, fWriteErr ) => {
  if( nGate === 0 ){
    fSaveValidationEvidence( sRoot, aContext, {
      sResult: "pass", sMode,
      cChecks: aContext.aModel.vaMarker?.length || 0
    });
  }
  const sProblem = ( aDeps.fClearDirty || fClearDirty )( sRoot );
  if( sProblem ){
    ( fWriteErr )( "validate: full validation completed but the dirty worklist "
      + "could not be cleared: " + sProblem + "\n" );
    return 1;
  }
  return nGate;
};

const fsReportIds = ( vaId, nLimit = 30 ) => vaId.length <= nLimit
  ? `${vaId.length}: ${vaId.join( ", " )}`
  : `${vaId.length} (first ${nLimit}: ${vaId.slice( 0, nLimit ).join( ", " )}; `
    + `${vaId.length - nLimit} more)`;

// @implements s-n1onkx
// @implements s-kfaikz
// @implements s-f0qtd0
// @tested-by #ut-a6osaf
// @tested-by #ut-hojq9k
// #im-7be5946a
const fsChangedReport = ( aState, sGateOutput = "" ) => (
  "Incremental validation\n"
    + "Inputs: " + aState.vaPath.join( ", " ) + "\n"
    + "Changed or added tags: " + ( aState.bNoBaseline
      ? "unavailable (no usable prior snapshot)"
      : fsReportIds( aState.vaChangedTag )) + "\n"
    + "Deleted tags: " + ( aState.bNoBaseline
      ? "unavailable (no usable prior snapshot)"
      : fsReportIds( aState.vaDeletedTag )) + "\n"
    + "Affected indexed artifacts: " + fsReportIds( aState.vaAffected ) + "\n"
    + "Checks: complete indexed link, coverage, integrity, and module invariants\n"
    + ( aState.sFallback
      ? "Fallback: full validation index rebuilt (" + aState.sFallback + ")\n"
      : "Fallback: none; unchanged files reused from the parsed-source cache fast-check\n" )
    + sGateOutput
);

const fsDirtyReport = ( aState, sGateOutput = "" ) => (
  "Dirty incremental validation\n"
    + "Queued files and tags: " + fsReportIds([
      ...( aState.vaPath || [] ), ...( aState.vaTag || []) ]) + "\n"
    + "Affected indexed artifacts: " + fsReportIds( aState.vaAffected || []) + "\n"
    + "Checks: affected artifact requirements and complete-index invariants\n"
    + ( aState.sFallback
      ? "Fallback: full validation (" + aState.sFallback + ")\n"
      : "Fallback: none; indexed unchanged files reused\n" )
    + sGateOutput
);
const fReportLegacyDirtyCleanup = ( aDirty, fWrite ) => {
  if( aDirty.cRemovedLegacy > 0 ){
    const sNoun = aDirty.cRemovedLegacy === 1 ? "entry" : "entries";
    fWrite( `validate: removed ${aDirty.cRemovedLegacy} legacy internal module graph `
      + `${sNoun} from the dirty worklist\n` );
  }
};

// @implements s-h8x6hl
// @implements s-5th05m
// @implements s-6lt364
// @implements s-q5f9da
// @implements s-x8c3qf
// @implements s-t4c8mx
// @implements s-rgsb4s
// @implements s-vilgpl
// @implements s-91lbrr
// @tested-by #ut-xr6czn
// @tested-by #ut-8n5m2c
// #im-66c6337e
const fzChanged = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  const faContext = aDeps.faContextModel || faContextModel;
  const fzRunGate = aDeps.fzGate || fzGate;
  const faState = aDeps.faIncrementalState || faIncrementalState;
  const vsInput = vsArg.slice( 1 );
  if( vsInput.length === 0 || vsInput.some(( sArg ) => sArg.startsWith( "--" ))){
    ( fWriteErr || fWrite )( sUsage ); return 2;
  }
  const aContext = faContext( sDirRoot );
  if( aContext.sProblem !== null ){
    ( fWriteErr || fWrite )( "validate: " + aContext.sProblem + "\n" );
    return 2;
  }
  const aState = faState( aContext.reader, aContext.aModel, vsInput );
  if( aState.vaProblem.length ){
    if( aDeps.bConsumeDirty ){
      let sGateOutput = "";
      const nGate = fzRunGate( aContext.reader,
        ( s ) => { sGateOutput += s; }, {
          bStrict: true,
          aModel: aContext.aModel,
          vsPathFileWideExceptions:
            aContext.reader.aConfig.vsPathFileWideExceptions || []
        });
      fWrite( "Dirty incremental validation\n"
        + "Fallback: full validation (queued roots could not be resolved: "
        + aState.vaProblem.join( "; " ) + ")\n"
        + sGateOutput );
      return fzFinishFullGate( sDirRoot, aContext, nGate, "dirty-fallback",
        aDeps, fWriteErr || fWrite );
    }
    ( fWriteErr || fWrite )( "validate --changed: "
      + aState.vaProblem.join( "; " ) + "\n" );
    return 2;
  }
  if( aDeps.bConsumeDirty ){
    const aQueued = ( aDeps.faReadDirty || faReadDirty )( sDirRoot );
    if( aQueued.sProblem ){
      ( fWriteErr || fWrite )( "validate --dirty: " + aQueued.sProblem + "\n" );
      return 1;
    }
    const aPersist = ( aDeps.faAddDirty || faAddDirty )( sDirRoot, {
      vaPath: aState.vaPath,
      vaTag: [ ...( aState.vaTag || [] ), ...( aState.vaAffected || []) ]
    });
    if( aPersist.sProblem ){
      ( fWriteErr || fWrite )( "validate --dirty: unable to persist affected work: "
        + aPersist.sProblem + "\n" ); return 1;
    }
    aState.vaQueued = [ ...aQueued.vaPath, ...aQueued.vaTag ];
  }
  const fGateWrite = ( s ) => { aState.sGateOutput = ( aState.sGateOutput || "" ) + s; };
  const nGate = fzRunGate( aContext.reader, fGateWrite, {
    bStrict: true,
    aModel: aContext.aModel,
    aIncrementalState: aState,
    vsPathFileWideExceptions: aContext.reader.aConfig.vsPathFileWideExceptions || []
  });
  if( nGate === 0 ){
    fSaveValidationEvidence( sDirRoot, aContext, {
      sResult: "pass", sMode: "incremental",
      cChecks: aState.vaAffected.length
    });
  }
  if( aDeps.bConsumeDirty && nGate === 0 ){
    const sProblem = ( aDeps.fClearDirty || fClearDirty )( sDirRoot );
    if( sProblem ){
      ( fWriteErr || fWrite )( "validate --dirty: validation passed but the dirty "
        + "worklist could not be cleared: " + sProblem + "\n" ); return 1;
    }
  }
  fWrite( aDeps.bConsumeDirty
    ? fsDirtyReport( aState, aState.sGateOutput || "" )
    : fsChangedReport( aState, aState.sGateOutput || "" ));
  return nGate;
};

// @implements s-w3k8vn
// @implements s-dq3q6a
// @implements s-t9nvvu
// @implements s-c174rr
// @implements s-9d72c4
// @tested-by #ut-l06uzu
// @tested-by #ut-qdrvq0
// @implements s-b8v5jt
// @implements s-we8aly
// @implements s-k91bzm
// @implements s-6lt364
// @implements s-dq3q6a
// @implements s-84263e
// @implements s-6p4m8v
// @implements s-xhrdsf
// @implements s-3f32d1
// @tested-by #ut-q3n7dv
// @tested-by #it-21yfl8
// @tested-by #ut-o5k4p4
// @tested-by #ut-8zey5c
// @tested-by #ut-o2egis
// @tested-by #ut-k4n7s2
// @tested-by #ut-wj354d
// @tested-by #ut-f8m2s7
// @tested-by #ut-b3n6q8
// #im-563e826e
const fzMain = ( vsArg, sDirRoot, fWrite, fWriteErr, aDeps = {}) => {
  if( vsArg[ 0 ] === "--dirty" && vsArg.length === 1 ){
    const aDirty = ( aDeps.faReadDirty || faReadDirty )( sDirRoot );
    if( aDirty.sProblem ){
      ( fWriteErr || fWrite )( "validate --dirty: " + aDirty.sProblem + "\n" );
      return 1;
    }
    fReportLegacyDirtyCleanup( aDirty, fWrite );
    const vsDirty = [ ...aDirty.vaTag, ...aDirty.vaPath ];
    if( vsDirty.length === 0 ){
      fWrite( "Dirty incremental validation\nNo dirty inputs are queued.\n" );
      return 0;
    }
    return ( aDeps.fzChanged || fzChanged )(
      [ "--changed", ...vsDirty ], sDirRoot, fWrite, fWriteErr,
      { ...aDeps, bConsumeDirty: true }
    );
  }
  if( vsArg[ 0 ] === "--changed" ){
    return ( aDeps.fzChanged || fzChanged )(
      vsArg, sDirRoot, fWrite, fWriteErr, aDeps
    );
  }
  if( vsArg[ 0 ] === "--full" && vsArg.length === 1 ){
    const aContext = ( aDeps.faContextModel || faContextModel )( sDirRoot, {
      fRunPhase: aDeps.fRunPhase || fRunPhase
    });
    if( aContext.sProblem !== null ){
      ( fWriteErr || fWrite )( "validate: " + aContext.sProblem + "\n" );
      return 2;
    }
    const nGate = ( aDeps.fzGate || fzGate )( aContext.reader, fWrite, {
      bStrict: true, fRunPhase: aDeps.fRunPhase || fRunPhase,
      vsPathFileWideExceptions: aContext.reader.aConfig.vsPathFileWideExceptions || []
    });
    return fzFinishFullGate( sDirRoot, aContext, nGate, "full", aDeps,
      fWriteErr || fWrite );
  }
  if( vsArg.length === 1 && vsArg[ 0 ] === "--help" ){
    fWrite( sUsage );
    return 0;
  }
  if( vsArg.length !== 0 ){
    ( fWriteErr || fWrite )( sUsage );
    return 2;
  }
  const aDirty = ( aDeps.faReadDirty || faReadDirty )( sDirRoot );
  if( aDirty.sProblem ){
    ( fWriteErr || fWrite )( "validate: " + aDirty.sProblem + "\n" );
    return 1;
  }
  fReportLegacyDirtyCleanup( aDirty, fWrite );
  if( aDirty.vaPath.length || aDirty.vaTag.length ){
    return ( aDeps.fzMain || fzMain )(
      [ "--dirty" ], sDirRoot, fWrite, fWriteErr, aDeps
    );
  }
  const aFresh = ( aDeps.faCheckFreshness || faCheckFreshness )(
    sDirRoot, "validate", sValidationPolicy
  );
  if( aFresh.bReusable ){
    fWrite( `Gate: pass (reused checkpoint ${aFresh.aPrevious.sId}; `
      + "no relevant inputs changed)\n"
      + "Checks run: 0\n"
      + `Checks reused: ${aFresh.aPrevious.vaArtifact.length}\n` );
    return 0;
  }
  if( aFresh.aPrevious && aFresh.vaChangedPath.length ){
    const maPreviousInput = new Map(( aFresh.aPrevious.vaInput || []).map(
      ( aInput ) => [ aInput.sPath, aInput ]
    ));
    const vsChangedMetadata = aFresh.vaChangedPath.filter(( sPath ) => (
      sPath === "concord.json" || sPath === ".concord"
      || sPath.startsWith( ".concord/" )
      || maPreviousInput.get( sPath )?.sKind === "configuration"
    ));
    if( vsChangedMetadata.length ){
      ( fWriteErr || fWrite )(
        "Validation checkpoint invalidated: changed validation metadata cannot "
        + "be supplied as indexed file roots ("
        + vsChangedMetadata.join( ", " ) + "); running full validation.\n"
      );
      const aContext = ( aDeps.faContextModel || faContextModel )( sDirRoot, {
        fRunPhase: aDeps.fRunPhase || fRunPhase
      });
      if( aContext.sProblem !== null ){
        ( fWriteErr || fWrite )( "validate: " + aContext.sProblem + "\n" );
        return 2;
      }
      const nGate = ( aDeps.fzGate || fzGate )( aContext.reader, fWrite, {
        bStrict: true, fRunPhase: aDeps.fRunPhase || fRunPhase,
        vsPathFileWideExceptions: aContext.reader.aConfig.vsPathFileWideExceptions || []
      });
      return fzFinishFullGate( sDirRoot, aContext, nGate, "full", aDeps,
        fWriteErr || fWrite );
    }
    ( fWriteErr || fWrite )( `Validation checkpoint invalidated: ${aFresh.sReason}; `
      + `${aFresh.vaChangedPath.length} candidate input(s) changed.\n` );
    return ( aDeps.fzChanged || fzChanged )(
      [ "--changed", ...aFresh.vaChangedPath ], sDirRoot, fWrite, fWriteErr,
      aDeps
    );
  }
  ( fWriteErr || fWrite )( `Validation checkpoint unavailable: ${aFresh.sReason}; `
    + "running full validation.\n" );
  const aContext = ( aDeps.faContextModel || faContextModel )( sDirRoot, {
    fRunPhase: aDeps.fRunPhase || fRunPhase
  });
  if( aContext.sProblem !== null ){
    ( fWriteErr || fWrite )( "validate: " + aContext.sProblem + "\n" );
    return 2;
  }
  const nGate = ( aDeps.fzGate || fzGate )( aContext.reader, fWrite, {
    bStrict: true,
    fRunPhase: aDeps.fRunPhase || fRunPhase,
    vsPathFileWideExceptions: aContext.reader.aConfig.vsPathFileWideExceptions || []
  });
  return fzFinishFullGate( sDirRoot, aContext, nGate, "full", aDeps,
    fWriteErr || fWrite );
};

module.exports = { fzMain, fzChanged, fsChangedReport, fsDirtyReport, sUsage };
