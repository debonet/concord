"use strict";

const { faModel } = require( "../scripts/relationship-index.js" );

// @proves s-atk0wi
/* {#ut-mjytnc} */ test( "definition duplicate keys ignore one leading article and case across specs", () => {
  const aModel = faModel({
    vaSpec: [{
      sPath: "specs/a.md",
      sText: [
        "# A", "", "## Definitions", "",
        "* {#d-aaaaaa} **The Widget** — first meaning.",
        "* {#d-bbbbbb} **A Gadget** — first meaning.",
        ""
      ].join( "\n" )
    }, {
      sPath: "specs/b.md",
      sText: [
        "# B", "", "## Definitions", "",
        "* {#d-cccccc} **widget** — second meaning.",
        "* {#d-dddddd} **GADGET** — second meaning.",
        "* {#d-eeeeee} **An Engine** — third meaning.",
        "* {#d-ffffff} **engine** — fourth meaning.",
        ""
      ].join( "\n" )
    }],
    vaTest: []
  });

  expect( aModel.aLines.vaDefinition.map(( aEntry ) => [
    aEntry.sTerm, aEntry.sReason
  ])).toEqual([
    [ "The Widget", "term The Widget also defined at specs/b.md:5" ],
    [ "A Gadget", "term A Gadget also defined at specs/b.md:6" ],
    [ "widget", "term widget also defined at specs/a.md:5" ],
    [ "GADGET", "term GADGET also defined at specs/a.md:6" ],
    [ "An Engine", "term An Engine also defined at specs/b.md:8" ],
    [ "engine", "term engine also defined at specs/b.md:7" ]
  ]);
});
