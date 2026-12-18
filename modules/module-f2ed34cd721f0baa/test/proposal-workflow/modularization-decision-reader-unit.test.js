"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { faReadDecisions } = require( "../../scripts/modularization-decision-reader.js" );

const sRoot = path.join( __dirname, "../../../../tmp",
  `concord-decision-reader-${process.pid}` );

afterEach(() => fs.rmSync( sRoot, { recursive: true, force: true }));

// @proves s-yz6h5a
// @proves s-vbfb1e
/* {#ut-9d5m2b} */ test( "reads legacy records and refuses malformed decision JSON", () => {
  const sDir = path.join( sRoot, ".concord/module-proposal-decisions" );
  fs.mkdirSync( sDir, { recursive: true });
  const sId = "mod-0123456789abcdef";
  const sPath = path.join( sDir, sId + ".json" );
  fs.writeFileSync( sPath, JSON.stringify({
    version: 1, id: sId, evidence_fingerprint: "a".repeat( 64 ),
    disposition: "will-not-act-upon", note: "Legacy record.",
    reviewed_at: "2026-12-17T00:00:00.000Z"
  }) );
  const aRead = faReadDecisions( sRoot );
  expect( aRead.sProblem ).toBeNull();
  expect( aRead.maRecord.get( sId ).id ).toBe( sId );

  fs.writeFileSync( sPath, "{ malformed" );
  const aMalformed = faReadDecisions( sRoot );
  expect( aMalformed.sProblem ).toMatch( /invalid or unreadable JSON/ );
});
