"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { fzWriteDecision } = require( "../../scripts/modularization-decision-writer.js" );

const sRoot = path.join( __dirname, "../../../../tmp",
  `concord-decision-writer-${process.pid}` );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-m4x8tx
/* {#ut-7x5m2b} */ test( "writes one durable proposal decision file per recommendation", () => {
  const aRecord = {
    version: 2, id: "mod-0123456789abcdef",
    evidence_fingerprint: "a".repeat( 64 ),
    disposition: "acted-upon", note: "Reviewed evidence.",
    reviewed_at: "2026-12-17T00:00:00.000Z", intent_id: "m-123abc",
    scope: { kind: "file-split", affected_paths: [ "src/a.js" ] }
  };
  fzWriteDecision( sRoot, aRecord );
  const sPath = path.join( sRoot, ".concord/module-proposal-decisions",
    aRecord.id + ".json" );
  expect( JSON.parse( fs.readFileSync( sPath, "utf8" ))).toEqual( aRecord );
});
