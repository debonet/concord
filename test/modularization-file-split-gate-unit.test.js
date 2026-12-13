"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { faState, fzWriteDecision, sDecisionDir } = require(
  "../scripts/modularization-state.js"
);

const sRoot = path.join( __dirname, "..", "tmp",
  "modularization-file-split-gate-" + process.pid );
const sMotive = "m-deci01";
const aModel = {
  vaMarker: [{ sId: sMotive, sType: "m", sPath: "intent/review.md",
    sText: "Keep this mixed file.", bMalformed: false }],
  vaSupersession: []
};
const aRecommendation = {
  id: "mod-0123456789abcdef", kind: "file-split",
  recommendation_kind: "specification-file-split",
  evidence_fingerprint: "a".repeat( 64 ),
  affected_paths: [ "specs/mixed.md" ]
};

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-3cm5ob
// @proves s-7kswmf
/* {#ut-cb9pdt} */ test( "a disposition cannot satisfy an active file-split recommendation", () => {
  for( const sDisposition of [
    "acted-upon", "will-not-act-upon", "defer-and-ask-later"
  ]){
    fs.rmSync( sRoot, { recursive: true, force: true });
    const aRecord = {
      version: 2,
      id: aRecommendation.id,
      evidence_fingerprint: aRecommendation.evidence_fingerprint,
      disposition: sDisposition,
      note: "Reviewed while the file is still mixed.",
      reviewed_at: new Date().toISOString(),
      intent_id: sMotive,
      scope: { kind: aRecommendation.kind,
        affected_paths: aRecommendation.affected_paths }
    };
    if( sDisposition === "defer-and-ask-later" ){
      aRecord.head = "head-current";
    }
    fzWriteDecision( sRoot, aRecord );
    const aState = faState( sRoot, [ aRecommendation ], {
      aModel, vsIntentDir: [ "intent" ], fsHead: () => "head-current"
    });
    assert.strictEqual( aState.sProblem, null );
    assert.deepStrictEqual( aState.vaOpen, [ aRecommendation ],
      sDisposition + " cannot make a still-mixed file pass the gate" );
  }
  assert.ok( fs.existsSync( path.join( sRoot, sDecisionDir )));
});
