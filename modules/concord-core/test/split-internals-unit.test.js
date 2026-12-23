"use strict";

const {
  faSplitForMarker, fsBulletForBlock
} = require( "../../../test/migration-test-api.js" );

// @proves s-5fldjm
/* {#ut-w0yypr} */ test( "allocates one new statement id for each part label in order", () => {
  const aMarker = {
    sType: "s", sId: "s-parent", sParts: "beta,alpha", bProbe: true
  };
  let nId = 0;
  const aSplit = faSplitForMarker( aMarker, {
    fsId: () => `s-new00${++nId}`
  });

  expect( aSplit ).toEqual({
    aMarker,
    vtLabel: [[ "beta", "s-new001" ], [ "alpha", "s-new002" ]]
  });
  expect( aMarker ).toEqual({
    sType: "s", sId: "s-parent", sParts: "beta,alpha", bProbe: true
  });
});

// @proves s-5fldjm
/* {#ut-ohebcy} */ test( "preserves only supported unordered bullet markers", () => {
  expect( fsBulletForBlock({ sKind: "bullet" }, "  + rule" )).toBe( "+" );
  expect( fsBulletForBlock({ sKind: "bullet" }, "1. rule" )).toBe( "*" );
  expect( fsBulletForBlock({ sKind: "text" }, "- rule" )).toBe( "*" );
  expect( fsBulletForBlock({ sKind: "bullet" }, "plain text" )).toBe( "*" );
});
