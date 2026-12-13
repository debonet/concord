"use strict";

const { fsBody } = require( "../scripts/context.js" );

// @proves s-7bh252
// @proves s-ocndnd
// @proves s-q9tdw2
/* {#ut-xsguag} */ test( "context uses verbatim motive text and the full marked statement", () => {
  const aMotive = {
    sType: "m",
    aMarker: { sTextRaw: "  preserve this motive verbatim  " }
  };
  const aStatement = {
    sType: "s",
    aMarker: {
      sToken: "{#s-abc123 <m-xyz789} ",
      sTextIncluded: "The entire marked statement."
    }
  };

  expect( fsBody( aMotive )).toBe( "  preserve this motive verbatim  " );
  expect( fsBody( aStatement )).toBe(
    "{#s-abc123 <m-xyz789} The entire marked statement."
  );
  const aCheck = {
    sType: "i", sContent: "**Do:** open the page. **Look for:** the feature."
  };
  expect( fsBody( aCheck )).toBe(
    "**Do:** open the page. **Look for:** the feature."
  );
});

// @proves s-h6k4p9
/* {#ut-rxkf31} */ test( "context displays stamped statement references as bare ids", () => {
  const aStatement = {
    sType: "s",
    aMarker: {
      sToken: "{#s-abc123 <m-xyz789@1234567,s-old001@7654321} ",
      sTextIncluded: "The statement."
    }
  };

  expect( fsBody( aStatement )).toBe(
    "{#s-abc123 <m-xyz789@1234567,s-old001} The statement."
  );
});
