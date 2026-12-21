"use strict";

const fs = require( "fs" );
const path = require( "path" );
jest.mock( "../../scripts/modularization-motive-status.js", () => ({
  faMotiveStatus: jest.fn(() => ({
    sProblem: null,
    bCurrent: true,
    vaSuperseding: [],
    aMotive: { sText: "Keep this module boundary." }
  }))
}));
const { faState } = require( "../../scripts/modularization-state-core.js" );
const { faMotiveStatus } = require( "../../scripts/modularization-motive-status.js" );
const sDirTmp = path.join( __dirname, "../../../../tmp" );

let sRoot;

beforeEach(() => {
  sRoot = fs.mkdtempSync( path.join( sDirTmp, "concord-module-state-" ));
});

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

const fzDecision = ( sId, aExtra = {} ) => ({
  version: 2, id: sId, evidence_fingerprint: "a".repeat( 64 ),
  disposition: "defer-and-ask-later", note: "Revisit later.",
  reviewed_at: "2026-12-17T00:00:00.000Z", intent_id: "m-123abc",
  head: "head-a", scope: { kind: "file-split", affected_paths: [ "src/a.js" ] },
  ...aExtra
});
const fvWriteDecision = ( aRecord ) => {
  const sDecisionDir = path.join( sRoot, ".concord/module-proposal-decisions" );
  fs.mkdirSync( sDecisionDir, { recursive: true } );
  fs.writeFileSync( path.join( sDecisionDir, aRecord.id + ".json" ),
    JSON.stringify( aRecord ), "utf8" );
};

// @proves s-65g8dz
/* {#ut-kkdgmk} */ test( "a declined scope suppresses only matching file-split recommendations", () => {
  const sDecisionDir = path.join( sRoot, ".concord/module-proposal-decisions" );
  fs.mkdirSync( sDecisionDir, { recursive: true } );
  fs.writeFileSync( path.join( sDecisionDir, "mod-0123456789abcdef.json" ), JSON.stringify({
    version: 2,
    id: "mod-0123456789abcdef",
    evidence_fingerprint: "a".repeat( 64 ),
    disposition: "will-not-act-upon",
    note: "The split is not worthwhile.",
    reviewed_at: "2026-12-17T00:00:00.000Z",
    intent_id: "m-123abc",
    scope: { kind: "file-split", affected_paths: [ "src/a.js" ] }
  }), "utf8" );

  const aState = faState( sRoot, [
    {
      id: "mod-fedcba9876543210",
      kind: "file-split",
      affected_paths: [ "src/a.js" ],
      evidence_fingerprint: "b".repeat( 64 )
    },
    {
      id: "mod-1111111111111111",
      kind: "file-split",
      affected_paths: [ "src/b.js" ],
      evidence_fingerprint: "c".repeat( 64 )
    }
  ], {
    aModel: {}
  });

  expect( aState.sProblem ).toBeNull();
  expect( aState.vaOpen.map(( aRec ) => aRec.id ))
    .toEqual([ "mod-1111111111111111" ]);
});

// @proves s-n6q2v4
// @proves s-a3m8k5
// @proves s-r7p2c9
// @proves s-b4w9k2
/* {#ut-z8m4p2} */ test( "state revalidates decision motives and applies deferral and supersession rules", () => {
  const sId = "mod-0123456789abcdef";
  const aCandidate = { id: sId, evidence_fingerprint: "a".repeat( 64 ),
    kind: "file-split", affected_paths: [ "src/a.js" ] };
  fvWriteDecision( fzDecision( sId ));

  const aNoModel = faState( sRoot, [ aCandidate ] );
  expect( aNoModel.sProblem ).toMatch( /cannot verify decision motive/ );
  expect( aNoModel.vaOpen ).toEqual([ aCandidate ]);

  faMotiveStatus.mockReturnValueOnce({ sProblem: "motive lookup failed" });
  const aLookupFailure = faState( sRoot, [ aCandidate ], { aModel: {} });
  expect( aLookupFailure.sProblem ).toContain( sId + ": motive lookup failed" );

  let nHeadReads = 0;
  const aDifferentHead = faState( sRoot, [ aCandidate ], {
    aModel: {}, fsHead: () => { nHeadReads++; return "head-b"; }
  });
  expect( nHeadReads ).toBe( 1 );
  expect( aDifferentHead.vaOpen ).toEqual([ aCandidate ]);

  faMotiveStatus.mockReturnValueOnce({ sProblem: null, bCurrent: false,
    vaSuperseding: [{ id: "m-456def", text: "Revised motive." }],
    aMotive: { sText: "Original motive." }
  });
  fs.writeFileSync( path.join( sRoot, ".concord/module-proposal-decisions",
    sId + ".json" ), JSON.stringify( fzDecision( sId, {
      disposition: "will-not-act-upon", head: undefined
    })), "utf8" );
  const aSuperseded = faState( sRoot, [ aCandidate ], { aModel: {} });
  expect( aSuperseded.vaSupersededIntent ).toEqual([{
    intent_id: "m-123abc", note: "Revisit later.",
    scope: { kind: "file-split", affected_paths: [ "src/a.js" ] },
    motive_text: "Original motive.",
    superseded_by: [{ id: "m-456def", text: "Revised motive." }]
  }]);
  expect( aSuperseded.vaOpen ).toEqual([ aCandidate ]);
});
