"use strict";

const fCreateHtml = require( "../scripts/languages/html.js" );

// @proves s-g6sic0
/* {#it-k3cla2} */ test( "HTML dependencies ignore tag-like text in raw content and attributes", () => {
  const fHtml = fCreateHtml({});
  const sText = "<!-- <script src='./comment.js'></script> -->\n"
    + "<script src='../app.js'></script>\n"
    + "<script></script>\n"
    + "<script>const s = '<script src=\"./fake.js\"></script>';</script>\n"
    + "<div data-example=\"<script src='./attribute.js'>\"></div>\n"
    + "<link rel='stylesheet' href='../site.css'>\n"
    + "<link rel='icon' href='./icon.png'>\n"
    + "<link rel='stylesheet'>";

  expect( fHtml.fvaDependencies({ sPath: "src/page.html", sText })).toEqual({
    bParsed: true,
    vaDependency: [
      { sSpecifier: "../app.js", nLine: 2, sKind: "HTML script src" },
      { sSpecifier: "../site.css", nLine: 6, sKind: "HTML stylesheet href" }
    ],
    vaUnexamined: []
  });
});
