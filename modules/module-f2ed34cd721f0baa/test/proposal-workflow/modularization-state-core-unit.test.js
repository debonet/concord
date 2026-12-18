"use strict";

const fs = require( "fs" );
const path = require( "path" );
jest.mock( "../../scripts/modularization-motive-status.js", () => ({
  faMotiveStatus: () => ({
    sProblem: null,
    bCurrent: true,
    vaSuperseding: [],
    aMotive: { sText: "Keep this module boundary." }
  })
}));
const { faState } = require( "../../scripts/modularization-state-core.js" );
const sDirTmp = path.join( __dirname, "../../../../tmp" );

let sRoot;

beforeEach(() => {
  sRoot = fs.mkdtempSync( path.join( sDirTmp, "concord-module-state-" ));
});

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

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
