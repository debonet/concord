"use strict";

const assert = require( "assert" );
const crypto = require( "crypto" );
const { fsEvidenceHash, fsReviewId } = require( "../scripts/review-content.js" );

// @proves s-emf3el
/* {#ut-9nnmco} */ test( "review evidence fingerprints are deterministic and change with evidence", () => {
  const aEvidence = {
    marked_line: "{#s-aaaaaa} The widget is blue.",
    roots: [ { semantic_id: "m-bbbbbb" } ],
    context: [ { line: 2, text: "## Color" } ]
  };
  const sExpected = crypto.createHash( "sha256" )
    .update( JSON.stringify( aEvidence )).digest( "hex" );

  assert.strictEqual( fsEvidenceHash( aEvidence ), sExpected );
  assert.strictEqual( fsEvidenceHash( aEvidence ), fsEvidenceHash( aEvidence ));
  assert.notStrictEqual( fsEvidenceHash( aEvidence ), fsEvidenceHash({
    ...aEvidence,
    context: [ { line: 2, text: "## Appearance" } ]
  }));
});

// @proves s-emf3el
/* {#ut-50zi4f} */ test( "review ids depend on semantic identity and evidence, not file location", () => {
  const aMarker = {
    sType: "s", sId: "s-aaaaaa", sPath: "specs/old-name.md", nLine: 12
  };
  const aEvidence = {
    marked_line: "{#s-aaaaaa} One obligation.",
    roots: [ { semantic_id: "m-bbbbbb" } ],
    derived_statements: [ { semantic_id: "s-cccccc" } ],
    context: [ { line: 10, text: "## Context" } ]
  };
  const sId = fsReviewId( aMarker, aEvidence );

  assert.match( sId, /^content-[a-f0-9]{16}$/ );
  assert.strictEqual( fsReviewId( aMarker, aEvidence ), sId );
  assert.strictEqual( fsReviewId({ ...aMarker, sPath: "specs/renamed.md", nLine: 40 },
    aEvidence ), sId );
  assert.notStrictEqual( fsReviewId({ ...aMarker, sId: "m-aaaaaa" }, aEvidence ), sId );
  [
    [ "marked_line", "{#s-aaaaaa} Replaced obligation." ],
    [ "roots", [ { semantic_id: "m-dddddd" } ] ],
    [ "derived_statements", [ { semantic_id: "s-eeeeee" } ] ],
    [ "context", [ { line: 10, text: "## Changed context" } ] ]
  ].forEach(([ sKey, vValue ]) => {
    assert.notStrictEqual( fsReviewId( aMarker, {
      ...aEvidence, [ sKey ]: vValue
    }), sId, sKey + " changes the review id" );
  });
});
