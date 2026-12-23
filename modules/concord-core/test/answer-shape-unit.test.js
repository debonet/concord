"use strict";

const { fvaAnswerForText } = require( "../../../test/query-test-api.js" );

// @proves s-21250a
/* {#ut-5kv672} */ test( "answer array parsing accepts the recorded form and rejects malformed input", () => {
  const aAnswer = {
    sId: "i-abc123", sHash: "deadbee", asHashForTarget: { "src/a.js": "1234567" },
    sKey: "pass", sNote: "checked"
  };
  expect( fvaAnswerForText( JSON.stringify([ aAnswer ]) )).toEqual([ aAnswer ]);
  expect( fvaAnswerForText( "not json" )).toBe( null );

  [
    {}, null,
    null,
    { ...aAnswer, sId: 7 },
    { ...aAnswer, sHash: null },
    { ...aAnswer, asHashForTarget: null },
    { ...aAnswer, asHashForTarget: [] },
    { ...aAnswer, sKey: "reopen" },
    { ...aAnswer, sNote: false }
  ].forEach(( aMalformed ) => expect( fvaAnswerForText(
    JSON.stringify( Array.isArray( aMalformed ) ? aMalformed : [ aMalformed ])
  )).toBe( null));
});
