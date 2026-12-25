"use strict";

const { faOptions } = require( "../scripts/propose-modules.js" );

// @proves s-kt9f4v
/* {#ut-pstg01} */ test( "stage CLI syntax accepts only the documented stages and non-empty evidence", () => {
  const sProposalId = "mod-2222222222222222";
  const sModuleId = "module-1111111111111111";
  expect( faOptions([ "--stage", sProposalId, sModuleId, "behavior",
    "--note", "targeted tests passed" ])).toEqual({
    sMode: "stage", sId: sProposalId, sModule: sModuleId,
    sStage: "behavior", sNote: "targeted tests passed"
  });

  for( const [ sFlag, sMode ] of [
    [ "--complete", "complete" ], [ "--block", "block" ],
    [ "--reopen", "reopen" ]
  ]){
    expect( faOptions([ sFlag, sProposalId, sModuleId,
      "--note", "work evidence" ])).toEqual({
      sMode, sId: sProposalId, sModule: sModuleId, sNote: "work evidence"
    });
  }

  expect( faOptions([ "--prompt", "--module", sModuleId ])).toEqual({
    sMode: "prompt", sModule: sModuleId
  });
  for( const [ sFlag, sMode, sTargetKey ] of [
    [ "--preview", "preview", "sPath" ], [ "--submit", "submit", "sPath" ],
    [ "--view", "view", "sId" ], [ "--apply", "apply", "sId" ]
  ]){
    expect( faOptions([ sFlag, sProposalId ])).toEqual({
      sMode, sPath: sTargetKey === "sPath" ? sProposalId : null,
      sId: sTargetKey === "sId" ? sProposalId : null
    });
  }
  expect( faOptions([ "--mark", sProposalId, "acted-upon", "--note",
    "reviewed", "--intent", "m-123abc" ])).toEqual({
    sMode: "mark", sId: sProposalId, sDisposition: "acted-upon",
    sNote: "reviewed", sIntentId: "m-123abc"
  });

  for( const vaArg of [
    [ "--stage", sProposalId, sModuleId, "review", "--note", "evidence" ],
    [ "--stage", sProposalId, sModuleId, "concord", "--note", "evidence" ],
    [ "--stage", sProposalId, sModuleId, "behavior", "--note", " " ],
    [ "--stage", sProposalId, "module-invalid", "concord", "--note", "evidence" ],
    [ "--stage", sProposalId, sModuleId, "concord", "--note", "evidence", "extra" ],
    [ "--prompt", "--module", "module-invalid" ],
    [ "--view", "invalid-proposal-id" ],
    [ "--apply", "invalid-proposal-id" ],
    [ "--mark", sProposalId, "acted-upon", "--note", "reviewed",
      "--intent", "m-bad" ]
  ]){
    expect( faOptions( vaArg )).toBeNull();
  }
});
