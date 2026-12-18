"use strict";

const fCreateHtml = require( "../scripts/languages/html.js" );

// @proves s-g6sic0
/* {#ut-3cucap} */ test( "HTML dependency candidates remain source references", () => {
  const aResult = fCreateHtml({}).fvaDependencies({
    sPath: "pages/index.html",
    sText: "<script src='../client/app.js'></script>\n"
      + "<link rel='stylesheet' href='../../theme/site.css'>"
  });

  expect( aResult ).toEqual({
    bParsed: true,
    vaDependency: [
      { sSpecifier: "../client/app.js", nLine: 1, sKind: "HTML script src" },
      { sSpecifier: "../../theme/site.css", nLine: 2, sKind: "HTML stylesheet href" }
    ],
    vaUnexamined: []
  });
});
