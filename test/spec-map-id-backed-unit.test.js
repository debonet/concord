"use strict";

const { fasIdBacked } = require( "../scripts/spec-map-index.js" );

// @proves s-0e75fk
// @proves s-svtfjm
/* {#ut-autxfj} */ test( "backs only statements named by linked test calls", () => {
  const aFromDescribe = { sId: "s-describe" };
  const aLinked = { sId: "s-linked" };
  const aRepeated = { sId: "s-linked" };
  const aUnbacked = { sId: "s-unbacked" };

  const asId = fasIdBacked([
    {
      vaCall: [
        { sKind: "describe", vaStmt: [ aFromDescribe ] },
        { sKind: "test", vaStmt: [ aLinked, aRepeated ] },
        { sKind: "test", vaStmt: [] }
      ]
    },
    { vaCall: [{ sKind: "test", vaStmt: [ aLinked ] }] }
  ]);

  expect( asId ).toEqual( new Set([ "s-linked" ]) );
  expect( asId.has( aUnbacked.sId )).toBe( false );
});
