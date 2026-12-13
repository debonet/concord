"use strict";

const assert = require( "assert" );
const fs = require( "fs" );
const path = require( "path" );
const { fzMark } = require( "../scripts/find-conflicts-workflow.js" );

const sDirFixture = path.join(
  __dirname, "..", "tmp", "find-conflicts-mark-unit-" + process.pid
);

// @proves s-3qdzw2
// @proves s-58tw54
// @proves s-e0aj7e
// @proves s-o7y7jj
// @proves s-uhjodk
// @proves s-nok4q3
/* {#ut-i9jlok} */ test( "fzMark persists allowed statuses and rejects invalid marks without changing state", () => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fs.mkdirSync( sDirFixture, { recursive: true });
  const sReviewPath = path.join( sDirFixture, "spec-conflicts.json" );
  const aReview = {
    version: 1,
    conflicts: [{
      id: "conflict-0123456789abcdef",
      status: "new",
      score: 0.5,
      first: { statement_id: "s-aaaaaa", path: "spec/a.md", line: 1, text: "claim a" },
      second: { statement_id: "s-bbbbbb", path: "spec/b.md", line: 1, text: "claim b" },
      shared_terms: [],
      possible_issue: "Compare the claims."
    }]
  };
  fs.writeFileSync( sReviewPath, JSON.stringify( aReview ));
  try {
    const fzRun = ( aMark ) => {
      let sOut = "", sErr = "";
      const nExit = fzMark(
        aMark, sDirFixture,
        ( s ) => { sOut += s; }, ( s ) => { sErr += s; }
      );
      return { nExit, sOut, sErr };
    };

    [ "new", "open", "resolved", "incorrect" ].forEach(( sStatus ) => {
      const aRun = fzRun({ sId: "conflict-0123456789abcdef", sStatus });
      assert.deepStrictEqual( aRun, {
        nExit: 0,
        sOut: "Marked conflict-0123456789abcdef as " + sStatus + ".\n",
        sErr: ""
      });
      const aSaved = JSON.parse( fs.readFileSync( sReviewPath, "utf8" )).conflicts[ 0 ];
      assert.strictEqual( aSaved.status, sStatus );
      assert.match( aSaved.last_reviewed_at, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/ );
      assert.strictEqual( new Date( aSaved.last_reviewed_at ).toISOString(), aSaved.last_reviewed_at );
    });

    const sBeforeRejected = fs.readFileSync( sReviewPath, "utf8" );
    [
      [ "not-a-conflict-id", "open", /invalid conflict id/ ],
      [ "conflict-0123456789abcdef", "unsupported", /invalid status/ ],
      [ "conflict-0000000000000000", "open", /unknown conflict id/ ]
    ].forEach(([ sId, sStatus, reError ]) => {
      const aRun = fzRun({ sId, sStatus });
      assert.strictEqual( aRun.nExit, 2 );
      assert.match( aRun.sErr, reError );
      assert.strictEqual( fs.readFileSync( sReviewPath, "utf8" ), sBeforeRejected );
    });
  }
  finally {
    fs.rmSync( sDirFixture, { recursive: true, force: true });
  }
});
