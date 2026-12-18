"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { Worker } = require( "worker_threads" );
const {
  faLegacyLedger, faReviewRecords,
  fWriteReviewed, faReviewLedgerState
} = require( "../scripts/link-refine.js" );

const sDirTmp = path.join( __dirname, "../../../tmp" );
const fsTempProject = () => fs.mkdtempSync(
  path.join( sDirTmp, "link-refine-ledger-unit-" )
);

// @proves s-qz1b03
/* {#ut-vi45n3} */ test( "ledger reader loads the legacy list", () => {
  const sRoot = fsTempProject();
  try{
    const sReviewIdLegacy = "link-aaaaaaaaaaaaaaaa";
    fs.mkdirSync( path.join( sRoot, ".concord" ), { recursive: true });
    fs.writeFileSync(
      path.join( sRoot, ".concord", "link-refinements.json" ),
      JSON.stringify({ vaReviewed: [
        { sReviewId: sReviewIdLegacy, sDecision: "keep" }
      ]}) + "\n"
    );

    const vaReviewed = faLegacyLedger(
      path.join( sRoot, ".concord", "link-refinements.json" )
    );

    expect( vaReviewed.map(( aEntry ) => aEntry.sReviewId )).toEqual([
      sReviewIdLegacy
    ]);
    expect( vaReviewed.every(( aEntry ) => aEntry.sDecision === "keep" )).toBe( true );
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-h1vvdj
/* {#ut-atji42} */ test( "ledger reader loads per-review records", () => {
  const sRoot = fsTempProject();
  try{
    const sReviewId = "link-bbbbbbbbbbbbbbbb";
    const sDirRecords = path.join( sRoot, ".concord", "link-refinements" );
    fs.mkdirSync( sDirRecords, { recursive: true });
    fs.writeFileSync(
      path.join( sDirRecords, sReviewId + ".json" ),
      JSON.stringify({ sReviewId, sDecision: "keep" }) + "\n"
    );

    const vaReviewed = faReviewRecords( sDirRecords );

    expect( vaReviewed ).toEqual([
      { sReviewId, sDecision: "keep" }
    ]);
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-9vftkh
// @proves s-5ti78o
/* {#ut-40djn9} */ test( "writer stores separate idempotent records concurrently", async () => {
  const sRoot = fsTempProject();
  try{
    const aLedger = {
      sDirRecords: path.join( sRoot, ".concord", "link-refinements" )
    };
    const sReviewIdOne = "link-1111111111111111";
    const sReviewIdTwo = "link-2222222222222222";

    fWriteReviewed( aLedger, sReviewIdOne );
    fWriteReviewed( aLedger, sReviewIdOne );
    const sWorker = `
      const { parentPort, workerData } = require( "worker_threads" );
      const { fWriteReviewed } = require( workerData.sModule );
      fWriteReviewed({ sDirRecords: workerData.sDirRecords }, workerData.sReviewId );
      parentPort.postMessage( "written" );
    `;
    const fzWriteInWorker = ( sReviewId ) => new Promise(( resolve, reject ) => {
      const xWorker = new Worker( sWorker, {
        eval: true,
        workerData: {
          sModule: require.resolve( "../scripts/link-refine.js" ),
          sDirRecords: aLedger.sDirRecords,
          sReviewId
        }
      });
      xWorker.once( "message", resolve );
      xWorker.once( "error", reject );
      xWorker.once( "exit", ( nExit ) => {
        if( nExit !== 0 ){ reject( new Error( `writer worker exited ${nExit}` )); }
      });
    });
    await Promise.all([
      fzWriteInWorker( sReviewIdOne ), fzWriteInWorker( sReviewIdTwo )
    ]);

    const vsName = fs.readdirSync( aLedger.sDirRecords ).sort();
    expect( vsName ).toEqual([
      sReviewIdOne + ".json", sReviewIdTwo + ".json"
    ]);
    expect( JSON.parse( fs.readFileSync(
      path.join( aLedger.sDirRecords, sReviewIdOne + ".json" ), "utf8"
    ))).toEqual({ sReviewId: sReviewIdOne, sDecision: "keep" });
    expect( JSON.parse( fs.readFileSync(
      path.join( aLedger.sDirRecords, sReviewIdTwo + ".json" ), "utf8"
    ))).toEqual({ sReviewId: sReviewIdTwo, sDecision: "keep" });
  }
  finally{
    fs.rmSync( sRoot, { recursive: true, force: true });
  }
});

// @proves s-gzhcws
// @proves s-kqibdr
/* {#ut-bx47nf} */ test( "ledger matching accepts a current-location alias and identifies stale records", () => {
  const aCurrent = {
    sReviewId: "link-3333333333333333",
    sLegacyReviewId: "link-4444444444444444"
  };
  const aAlias = { sReviewId: aCurrent.sLegacyReviewId, sDecision: "keep" };
  const aStale = { sReviewId: "link-5555555555555555", sDecision: "keep" };

  const aState = faReviewLedgerState([ aCurrent ], [ aAlias, aStale ]);

  expect( Array.from( aState.asReviewed )).toEqual([ aCurrent.sReviewId ]);
  expect( aState.vaStale ).toEqual([ aStale ]);
});
