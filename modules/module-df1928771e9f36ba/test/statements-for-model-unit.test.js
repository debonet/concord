"use strict";

const { fvaStmtForModel } = require(
  "../scripts/queryable-statements.js"
);

// @proves s-xfu66l
// @proves s-nb9o4b
/* {#ut-h81cdz} */ test( "omits placeholders, malformed markers, duplicates and non-statements from queryable statements", () => {
  const aValid = { sId: "s-aaaaaa", sType: "s", bMalformed: false };
  const aPlaceholder = { sId: null, sType: "s", bMalformed: false };
  const aMalformed = { sId: "s-bbbbbb", sType: "s", bMalformed: true };
  const aPointer = { sId: "p-cccccc", sType: "p", bMalformed: false };
  const aMotive = { sId: "m-eeeeee", sType: "m", bMalformed: false };
  const aDuplicate = { sId: "s-dddddd", sType: "s", bMalformed: false };
  const aModel = {
    vaMarker: [
      aValid, aPlaceholder, aMalformed, aPointer, aMotive, aDuplicate
    ],
    avaMarkerForId: new Map([
      [ "s-aaaaaa", [ aValid ]],
      [ "s-bbbbbb", [ aMalformed ]],
      [ "p-cccccc", [ aPointer ]],
      [ "m-eeeeee", [ aMotive ]],
      [ "s-dddddd", [ aDuplicate, { sId: "s-dddddd" }]]
    ])
  };

  expect( fvaStmtForModel( aModel )).toEqual([ aValid ]);
});
