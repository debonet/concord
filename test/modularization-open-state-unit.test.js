"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faState } = require( "../scripts/modularization.js" );

const sRoot = path.join( __dirname, "..", "tmp",
  `modularization-open-state-${process.pid}` );
const sRecommendationId = "mod-0000000000000001";
const sMotiveId = "m-abc123";
const aRecommendation = {
  id: sRecommendationId,
  evidence_fingerprint: "a".repeat( 64 ),
  kind: "code-split",
  affected_paths: [ "src/a.js" ]
};
const aModel = {
  vaMarker: [{
    sId: sMotiveId, sType: "m", sPath: "intent/modularization.md",
    sText: "Review the module boundary.", bMalformed: false
  }],
  vaSupersession: []
};

const fWriteDecision = ( aChanges = {}) => {
  const sDir = path.join( sRoot, ".concord", "modularization-decisions" );
  fs.mkdirSync( sDir, { recursive: true });
  fs.writeFileSync( path.join( sDir, sRecommendationId + ".json" ),
    JSON.stringify({
      version: 2,
      id: sRecommendationId,
      evidence_fingerprint: aRecommendation.evidence_fingerprint,
      disposition: "acted-upon",
      note: "Reviewed module boundary.",
      reviewed_at: "2026-12-09T12:00:00.000Z",
      intent_id: sMotiveId,
      scope: { kind: "code-split", affected_paths: [ "src/a.js" ] },
      ...aChanges
    }) + "\n" );
};

beforeEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));
afterAll(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @spec specs/modularization-report.md
// @proves s-oh9m03
/* {#ut-ct0djx} */ test( "faState returns only open recommendations", () => {
  const aDeps = {
    aModel, vsIntentDir: [ "intent" ], fsHead: () => "head-a"
  };

  assert.deepStrictEqual(
    faState( sRoot, [ aRecommendation ], aDeps ).vaOpen,
    [ aRecommendation ],
    "recommendations without a satisfying current disposition stay open"
  );

  fWriteDecision({ disposition: "acted-upon" });
  assert.deepStrictEqual(
    faState( sRoot, [ aRecommendation ], aDeps ).vaOpen,
    [], "an acted-upon recommendation with current evidence is not open"
  );
  assert.deepStrictEqual(
    faState( sRoot, [{ ...aRecommendation, evidence_fingerprint: "b".repeat( 64 ) }], aDeps ).vaOpen,
    [{ ...aRecommendation, evidence_fingerprint: "b".repeat( 64 ) }],
    "changed evidence reopens an acted-upon recommendation"
  );

  fWriteDecision({ disposition: "will-not-act-upon" });
  assert.deepStrictEqual(
    faState( sRoot, [{ ...aRecommendation, evidence_fingerprint: "b".repeat( 64 ) }], aDeps ).vaOpen,
    [], "a current will-not decision suppresses its matching scope"
  );
  assert.deepStrictEqual(
    faState( sRoot, [aRecommendation], {
      ...aDeps,
      aModel: {
        ...aModel,
        vaMarker: aModel.vaMarker.concat({
          sId: "m-def456", sType: "m", sPath: "intent/modularization.md",
          sText: "Reopen this module review.", bMalformed: false
        }),
        vaSupersession: [{ sOld: sMotiveId, sNew: "m-def456" }]
      }
    }).vaOpen,
    [aRecommendation],
    "a superseded will-not motive no longer suppresses the recommendation"
  );

  fWriteDecision({ disposition: "defer-and-ask-later", head: "head-a" });
  assert.deepStrictEqual(
    faState( sRoot, [aRecommendation], aDeps ).vaOpen,
    [], "a deferral is current at the recorded HEAD"
  );
  assert.deepStrictEqual(
    faState( sRoot, [aRecommendation], {
      ...aDeps, fsHead: () => "head-b"
    }).vaOpen,
    [aRecommendation], "a deferral reopens after HEAD changes"
  );
});
