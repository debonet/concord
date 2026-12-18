"use strict";

const { fvaIncompleteForTypes } = require(
  "../scripts/specification-analysis.js"
);

// @spec specs/artifact-model.md
// @spec modules/module-df1928771e9f36ba/specs/specification-analysis.md
// @proves s-erendz
// @proves s-xuw25u
// @proves s-5x1m8q
/* {#ut-ozrehr} */ test( "reports only unused definitions and underived motives in the selected spec", () => {
  const aTypes = {
    vaUnused: [
      {
        sPath: "specs/selected.md",
        aMarker: { sPath: "specs/selected.md", nLine: 7 },
        sTerm: "Widget"
      },
      {
        sPath: "specs/other.md",
        aMarker: { sPath: "specs/other.md", nLine: 8 },
        sTerm: "Sprocket"
      }
    ],
    vaUnderived: [
      {
        sPath: "specs/selected.md", nLine: 9,
        sText: "The CEO wants widgets."
      },
      {
        sPath: "specs/selected.md", nLine: 10,
        sText: "RULING (CEO): \"The CEO wants widgets.\""
      },
      {
        sPath: "specs/other.md", nLine: 10,
        sText: "The CEO wants sprockets."
      }
    ]
  };

  expect( fvaIncompleteForTypes( aTypes, "specs/selected.md" )).toEqual([
    {
      sPath: "specs/selected.md", nLine: 7,
      sLine: "specs/selected.md:7  unused definition: Widget"
    },
    {
      sPath: "specs/selected.md", nLine: 9,
      sLine: "specs/selected.md:9  underived motive: The CEO wants widgets."
    },
    {
      sPath: "specs/selected.md", nLine: 10,
      sLine: "specs/selected.md:10  underived motive: RULING (CEO): \"The CEO wants widgets.\""
    }
  ]);
});
