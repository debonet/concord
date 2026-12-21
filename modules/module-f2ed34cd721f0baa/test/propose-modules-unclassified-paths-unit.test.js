"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzMain } = require( "../scripts/propose-modules.js" );
const { fzProposalCommand } = require( "../scripts/propose-modules-command.js" );

const sTmp = path.resolve( __dirname, "../../../tmp" );
fs.mkdirSync( sTmp, { recursive: true });
const sProposalId = "mod-2222222222222222";
const aModel = {
  aRootRefs: { vaList: [] },
  aLines: { vaImplements: [], vaTestedBy: [] },
  vaMarker: [], vaCallTest: [], vaCode: [], vaSpecParsed: [], vaTestParsed: []
};
const fzRoot = () => fs.mkdtempSync( path.join( sTmp, "concord-propose-paths-" ));
const fzRun = ( vsArg, sRoot, aDeps = {}) => {
  let sOut = "", sErr = "";
  const nExit = fzMain( vsArg, sRoot,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; }, aDeps );
  return { nExit, sOut, sErr };
};

// @proves s-c09843
/* {#ut-nxtmd1} */ test( "proposal command handler declines modes owned by other handlers", () => {
  let sOut = "", sErr = "";
  const nResult = fzProposalCommand({ sMode: "next" }, sTmp, aModel,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; });
  expect( nResult ).toBeNull();
  expect( sOut ).toBe( "" );
  expect( sErr ).toBe( "" );
});

// @proves s-v2k9fj
/* {#it-unkmod} */ test( "scoped prompt command reports when its requested module is not current", () => {
  const sRoot = fzRoot();
  let sOut = "", sErr = "";
  try {
    const nResult = fzProposalCommand({ sMode: "prompt",
      sModule: "module-9999999999999999" }, sRoot, aModel,
    ( s ) => { sOut += s; }, ( s ) => { sErr += s; });
    expect( nResult ).toBe( 2 );
    expect( sOut ).toBe( "" );
    expect( sErr ).toContain( "unknown current module module-9999999999999999" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-3jgvyu
/* {#ut-selbad} */ test( "select rejects project-read, module-map-read, and missing-map failures before worklist creation", () => {
  const vsSelect = [ "--select", sProposalId, "--all" ];
  const sContextRoot = fzRoot();
  const sContextError = fzRun( vsSelect, sContextRoot, {
    faContextModel: () => ({ sProblem: "project source unavailable" })
  });
  expect( sContextError.nExit ).toBe( 2 );
  expect( sContextError.sErr ).toContain( "project source unavailable" );
  expect( sContextError.sOut ).toBe( "" );
  fs.rmSync( sContextRoot, { recursive: true, force: true });

  const sMapRoot = fzRoot();
  fs.mkdirSync( path.join( sMapRoot, ".concord" ), { recursive: true });
  fs.writeFileSync( path.join( sMapRoot, ".concord/module-map.json" ), "{broken" );
  const sMapError = fzRun( vsSelect, sMapRoot, {
    faContextModel: () => ({ aModel, sProblem: null })
  });
  expect( sMapError.nExit ).toBe( 2 );
  expect( sMapError.sErr ).toMatch( /module structure must validate.*module-map\.json/s );
  fs.rmSync( sMapRoot, { recursive: true, force: true });

  const sMissingRoot = fzRoot();
  const sMissingMap = fzRun( vsSelect, sMissingRoot, {
    faContextModel: () => ({ aModel, sProblem: null })
  });
  expect( sMissingMap.nExit ).toBe( 2 );
  expect( sMissingMap.sErr ).toContain( "no accepted module map" );
  expect( fs.existsSync( path.join( sMissingRoot,
    ".concord/modularization-worklists/" + sProposalId + ".json" ) )).toBe( false );
  fs.rmSync( sMissingRoot, { recursive: true, force: true });
});

// @proves s-978af2
/* {#ut-viewnf} */ test( "view reports when the requested recommendation is not current", () => {
  const sRoot = fzRoot();
  try {
    const aResult = fzRun([ "--view", sProposalId ], sRoot, {
      faContextModel: () => ({ aModel, sProblem: null })
    });
    expect( aResult.nExit ).toBe( 2 );
    expect( aResult.sOut ).toBe( "" );
    expect( aResult.sErr ).toContain( "no current proposal " + sProposalId );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-3v7j9k
/* {#ut-ctxpr1} */ test( "project-context failure exits before changing proposal, module-map, or worklist state", () => {
  const sRoot = fzRoot();
  const sMapPath = path.join( sRoot, ".concord/module-map.json" );
  const sProposalPath = path.join( sRoot,
    ".concord/modularization-proposals/current.json" );
  const sWorklistPath = path.join( sRoot,
    ".concord/modularization-worklists/current.json" );
  fs.mkdirSync( path.dirname( sMapPath ), { recursive: true });
  fs.mkdirSync( path.dirname( sProposalPath ), { recursive: true });
  fs.mkdirSync( path.dirname( sWorklistPath ), { recursive: true });
  fs.writeFileSync( sMapPath, "accepted map sentinel" );
  fs.writeFileSync( sProposalPath, "proposal sentinel" );
  fs.writeFileSync( sWorklistPath, "worklist sentinel" );
  try {
    const aResult = fzRun([ "--view", sProposalId ], sRoot, {
      faContextModel: () => ({ sProblem: "project source unavailable" })
    });
    expect( aResult.nExit ).toBe( 2 );
    expect( aResult.sOut ).toBe( "" );
    expect( aResult.sErr ).toContain( "project source unavailable" );
    expect( fs.readFileSync( sMapPath, "utf8" )).toBe( "accepted map sentinel" );
    expect( fs.readFileSync( sProposalPath, "utf8" )).toBe( "proposal sentinel" );
    expect( fs.readFileSync( sWorklistPath, "utf8" )).toBe( "worklist sentinel" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-317e77
/* {#ut-wldsp1} */ test( "complete CLI command reaches worklist transition and persists its result", () => {
  const sRoot = fzRoot();
  const sModuleId = "module-1111111111111111";
  const sWorklistPath = path.join( sRoot,
    ".concord/modularization-worklists/" + sProposalId + ".json" );
  fs.mkdirSync( path.dirname( sWorklistPath ), { recursive: true });
  fs.writeFileSync( sWorklistPath, JSON.stringify({
    schema_version: 1,
    proposal_id: sProposalId,
    selected_module_ids: [ sModuleId ],
    proposal_snapshot: { modules: [], remediation_tasks: [] },
    modules: [{ id: sModuleId, name: "One Module", purpose: "Own work.",
      status: "in_progress", history: [], validation_stage: "complete",
      specification_ids: [], implementation_ids: [], implementation_files: [],
      unit_test_ids: [], unit_test_files: [], dependencies: [],
      validation_notes: [{ stage: "concord" }, { stage: "behavior" }] }]
  }));
  try {
    const aResult = fzRun([ "--complete", sProposalId, sModuleId,
      "--note", "Implementation complete." ], sRoot );
    expect( aResult.nExit ).toBe( 0 );
    expect( aResult.sErr ).toBe( "" );
    const aOutput = JSON.parse( aResult.sOut );
    expect( aOutput.current ).toBeNull();
    expect( aOutput.progress.completed ).toBe( 1 );
    expect( aOutput.message ).toContain( "One Module is now completed" );
    const aStored = JSON.parse( fs.readFileSync( sWorklistPath, "utf8" ));
    expect( aStored.modules[ 0 ].status ).toBe( "completed" );
    expect( aStored.modules[ 0 ].completion_note ).toBe( "Implementation complete." );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-x7c3m5
/* {#ut-maperr} */ test( "view reports an unreadable accepted module map with its path", () => {
  const sRoot = fzRoot();
  fs.mkdirSync( path.join( sRoot, ".concord" ), { recursive: true });
  fs.writeFileSync( path.join( sRoot, ".concord/module-map.json" ), "{broken" );
  try {
    const aResult = fzRun([ "--view", sProposalId ], sRoot, {
      faContextModel: () => ({ aModel, sProblem: null })
    });
    expect( aResult.nExit ).toBe( 2 );
    expect( aResult.sErr ).toContain( ".concord/module-map.json" );
    expect( aResult.sErr ).toContain( "invalid or unreadable JSON" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-d2m6v8
/* {#ut-prberr} */ test( "view reports an unreadable stored proposal instead of skipping it", () => {
  const sRoot = fzRoot();
  const sDir = path.join( sRoot, ".concord/modularization-proposals" );
  fs.mkdirSync( sDir, { recursive: true });
  fs.writeFileSync( path.join( sDir, "mod-1111111111111111.json" ), "{broken" );
  try {
    const aResult = fzRun([ "--view", sProposalId ], sRoot, {
      faContextModel: () => ({ aModel, sProblem: null })
    });
    expect( aResult.nExit ).toBe( 2 );
    expect( aResult.sErr ).toContain( "invalid or unreadable proposal" );
    expect( aResult.sErr ).toContain( "mod-1111111111111111.json" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-vbfb1e
/* {#ut-mnerr1} */ test( "next surfaces invalid decision records as an error and does not emit a candidate", () => {
  const sRoot = fzRoot();
  const sDir = path.join( sRoot, ".concord/module-proposal-decisions" );
  fs.mkdirSync( sDir, { recursive: true });
  fs.writeFileSync( path.join( sDir, "mod-1111111111111111.json" ), "{broken" );
  try {
    const aResult = fzRun([ "--next" ], sRoot, {
      faContextModel: () => ({ aModel, sProblem: null })
    });
    expect( aResult.nExit ).toBe( 2 );
    expect( aResult.sOut ).toBe( "" );
    expect( aResult.sErr ).toContain( "invalid or unreadable JSON" );
    expect( aResult.sErr ).toContain( "mod-1111111111111111.json" );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});
