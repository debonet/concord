"use strict";

const { fasPathLinking } = require( "../scripts/spec-map-index.js" );

// @proves s-aku8n2
/* {#ut-zgglbi} */ test( "selects distinct files whose links name a selected statement", () => {
  const vaLink = [
    { sId: "s-selected", sPath: "test/one.test.js" },
    { sId: "s-other", sPath: "test/other.test.js" },
    { sId: "s-selected", sPath: "test/one.test.js" },
    { sId: "s-selected", sPath: "test/two.test.js" }
  ];

  expect( fasPathLinking( vaLink, new Set([ "s-selected" ]))).toEqual(
    new Set([ "test/one.test.js", "test/two.test.js" ])
  );
});
