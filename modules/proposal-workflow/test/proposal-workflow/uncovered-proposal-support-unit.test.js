"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faReadDecisions } = require( "../../scripts/modularization-decision-reader.js" );
const { faProposalContext } = require( "../../scripts/modularization-proposal-context.js" );
const { fzWriteModuleMap, faReadProposals } = require(
  "../../scripts/modularization-proposal-store.js"
);

const sTmp = path.resolve( __dirname, "../../../../tmp" );
fs.mkdirSync( sTmp, { recursive: true });

// @proves s-vbfb1e
/* {#ut-pdr7q1} */ test( "decision reader rejects a semantically invalid record with its path and preserves earlier records", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-decision-invalid-record-" ));
  const sDir = path.join( sRoot, ".concord/module-proposal-decisions" );
  const sValidId = "mod-1111111111111111";
  const sInvalidId = "mod-2222222222222222";
  fs.mkdirSync( sDir, { recursive: true });
  try {
    fs.writeFileSync( path.join( sDir, sValidId + ".json" ), JSON.stringify({
      version: 1, id: sValidId, evidence_fingerprint: "a".repeat( 64 ),
      disposition: "will-not-act-upon", note: "Recorded decision.",
      reviewed_at: "2026-12-17T00:00:00.000Z"
    }));
    const sInvalidPath = path.join( sDir, sInvalidId + ".json" );
    fs.writeFileSync( sInvalidPath, JSON.stringify({
      version: 2, id: sInvalidId, evidence_fingerprint: "b".repeat( 64 ),
      disposition: "defer-and-ask-later", note: "Missing required HEAD.",
      reviewed_at: "2026-12-17T00:00:00.000Z"
    }));

    const aRead = faReadDecisions( sRoot );
    expect( aRead.sProblem ).toContain( sInvalidPath );
    expect( aRead.sProblem ).toContain( "invalid modularization decision record" );
    expect( aRead.maRecord.get( sValidId ).note ).toBe( "Recorded decision." );
    expect( aRead.maRecord.has( sInvalidId )).toBe( false );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-vbfb1e
/* {#ut-rdir01} */ test( "decision reader reports a directory-read failure with the decision path", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-decision-directory-error-" ));
  const sDir = path.join( sRoot, ".concord/module-proposal-decisions" );
  fs.mkdirSync( path.dirname( sDir ), { recursive: true });
  try {
    fs.writeFileSync( sDir, "not a directory" );
    const aRead = faReadDecisions( sRoot );
    expect( aRead.sProblem ).toContain( sDir );
    expect( aRead.sProblem ).toMatch( /ENOTDIR|not a directory/i );
    expect( aRead.maRecord.size ).toBe( 0 );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-v2k9fj
// @proves s-8cbad8
// @proves s-316756
/* {#ut-pcx8r2} */ test( "scoped proposal context identifies the selected module and preserves the rest of the proposal", () => {
  const sModuleId = "module-1111111111111111";
  const aModel = {
    aRootRefs: { vaList: [] },
    aLines: { vaImplements: [], vaTestedBy: [] },
    vaMarker: [], vaCallTest: [], vaCode: [], vaSpecParsed: [], vaTestParsed: []
  };
  const aModuleMap = { modules: [
    { id: sModuleId, dependencies: [] },
    { id: "module-3333333333333333", dependencies: [ sModuleId ] },
    { id: "module-2222222222222222", dependencies: [ sModuleId ] },
    { id: "module-4444444444444444", dependencies: [] }
  ] };

  const aScoped = faProposalContext( aModel, {
    aModuleMap, sModule: sModuleId
  });
  expect( aScoped.aContext.scope ).toEqual({ kind: "module", module_id: sModuleId });
  expect( aScoped.aContext.scoped_module.id ).toBe( sModuleId );
  expect( aScoped.aContext.current_modules ).toBe( aModuleMap.modules );
  expect( aScoped.sPrompt ).toContain( "This is a module-scoped refinement" );
  expect( aScoped.sPrompt ).toContain(
    "Preserve every other module's id, artifact ownership, files, and dependencies exactly."
  );
  expect( aScoped.sPrompt ).toContain(
    "give an initial name only to an unscoped module whose name is currently null"
  );

  const aUnknown = faProposalContext( aModel, {
    aModuleMap, sModule: "module-9999999999999999"
  });
  expect( aUnknown.aContext.scope_problem )
    .toBe( "unknown current module module-9999999999999999" );
  expect( aUnknown.aContext.scoped_module ).toBeNull();
});

// @proves s-fxy4ba
// @proves s-5rr0e7
/* {#ut-rtr001} */ test( "module map writing retains removed module identities and names in retired history", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-module-retirement-write-" ));
  try {
    const sStableId = "module-1111111111111111";
    const sRemovedId = "module-2222222222222222";
    const sPriorRetiredId = "module-3333333333333333";
    const aPrevious = {
      modules: [
        { id: sStableId, name: "Stable Name" },
        { id: sRemovedId, name: "Removed Name" }
      ],
      retired_modules: [{ id: sPriorRetiredId, name: "Prior Name",
        retired_at: "2026-12-17T00:00:00.000Z" }]
    };
    const aProposal = { modules: [{ id: sStableId, name: "Stable Name",
      purpose: "Keep this module.", directory: "modules/stable", dependencies: [] }] };

    const aWritten = fzWriteModuleMap( sRoot, aProposal, {}, aPrevious );
    const aRetiredById = new Map( aWritten.retired_modules.map(( aModule ) => [
      aModule.id, aModule
    ]));
    expect( aWritten.modules[ 0 ].id ).toBe( sStableId );
    expect( aRetiredById.get( sRemovedId ).name ).toBe( "Removed Name" );
    expect( aRetiredById.has( sPriorRetiredId )).toBe( true );
    expect( aRetiredById.size ).toBe( 2 );
    expect( JSON.parse( fs.readFileSync(
      path.join( sRoot, ".concord/module-map.json" ), "utf8"
    )).retired_modules ).toEqual( aWritten.retired_modules );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});

// @proves s-2bw62c
/* {#ut-prdir1} */ test( "proposal discovery reports directory enumeration failures instead of treating them as empty", () => {
  const sRoot = fs.mkdtempSync( path.join( sTmp, "concord-proposal-directory-error-" ));
  const sDir = path.join( sRoot, ".concord/modularization-proposals" );
  fs.mkdirSync( path.dirname( sDir ), { recursive: true });
  try {
    fs.writeFileSync( sDir, "not a directory" );
    const aRead = faReadProposals( sRoot, {} );
    expect( aRead.vaCurrent ).toEqual([]);
    expect( aRead.vaStale ).toEqual([]);
    expect( aRead.sProblem ).toContain( sDir );
    expect( aRead.sProblem ).toMatch( /ENOTDIR|not a directory/i );
  }
  finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});
