"use strict";

const { faTermForText } = require( "../scripts/spec-map-index.js" );

// @proves s-bmgkci
// @proves s-fgmj0s
// @proves s-irjox3
/* {#ut-ktn8hp} */ test( "definition terms require bold names and nonempty meanings", () => {
  expect( faTermForText( "** Widget: ** — a named part." )).toEqual({
    sReason: null, sTerm: "Widget"
  });
  expect( faTermForText( "**Widget.**: a named part." )).toEqual({
    sReason: null, sTerm: "Widget"
  });
  expect( faTermForText( "**Widget!** — a named part." )).toEqual({
    sReason: null, sTerm: "Widget!"
  });
  expect( faTermForText( "Widget — no bold term." )).toEqual({
    sReason: "definition does not open with its term in bold"
  });
  expect( faTermForText( "** ** — a meaning." )).toEqual({
    sReason: "definition with an empty term"
  });
  expect( faTermForText( "**Widget** — . " )).toEqual({
    sReason: "definition with an empty meaning"
  });
});
