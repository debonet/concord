"use strict";

const { faRootSections } = require(
  "../scripts/diagnostic-root-sections.js"
);
const { fvsSectionRoot, fvsSectionUnderived, fsLineForRederive } = faRootSections({
  fsWords: ( sText ) => sText,
  fvsLineGrouped: ( vaLine, fvsLine ) => vaLine.flatMap(( aEntry, n ) => (
    n === 0 || vaLine[ n - 1 ].sPath !== aEntry.sPath ? [ aEntry.sPath ] : []
  ).concat( fvsLine( aEntry ))),
  fsLineForMarker: ( aMarker ) => aMarker.sPath + ":" + aMarker.nLine
    + "  " + ( aMarker.sId || "placeholder" ),
  fsLineForBad: ( aEntry ) => (
    aEntry.sPath + ":" + aEntry.nLine + "  " + aEntry.sText
    + "  (" + aEntry.sReason + ")"
  )
});

// @spec modules/concord-core/specs/diagnostic-root-sections.md
// @proves s-cn2j53
// @proves s-8zgyjt
// @proves s-rnxbde
// @proves s-vuafgp
// @proves s-fm2sqk
// @proves s-qmf2lg
// @proves s-odp4bm
/* {#ut-v1p4op} */ test( "renders each root-related diagnostic section with its entries", () => {
  const faMarker = ( sPath, nLine, sId, sText = "" ) => ({
    sPath, nLine, sId, sText, sSurface: null
  });
  const aMap = {
    vaRootBad: [
      {
        sPath: "specs/a.md", nLine: 7, sText: "{#s-bad <s-absent}",
        sReason: "names an id marked nowhere"
      },
      {
        sPath: "specs/b.md", nLine: 3, sText: "{s-absent}",
        sReason: "names an id marked nowhere"
      }
    ],
    vaRoot: [
      {
        aMarker: faMarker( "specs/a.md", 5, "m-parent" ),
        vaConclusion: [{
          aMarker: { ...faMarker( "specs/b.md", 8, "s-child" ),
            sSurface: "browser" },
          bSatisfied: false
        }],
        bCovered: false, cSatisfied: 0
      },
      {
        aMarker: faMarker( "specs/c.md", 5, "s-covered" ),
        vaConclusion: [], bCovered: true, cSatisfied: 0
      }
    ],
    vaArch: [
      {
        sPath: "specs/a.md", aMarker: faMarker(
          "specs/a.md", 11, "s-arch1", "Architect decision one."
        ), vsRef: [ "s-root" ]
      },
      {
        sPath: "specs/a.md", aMarker: faMarker(
          "specs/a.md", 12, "s-arch2", "Architect decision two."
        ), vsRef: []
      },
      {
        sPath: "specs/b.md", aMarker: faMarker(
          "specs/b.md", 9, "s-arch3", "Another decision."
        ), vsRef: []
      }
    ],
    vaRederive: [{
      aMarker: faMarker( "specs/b.md", 10, "s-derived" ),
      aRef: { sId: "m-parent", sStamp: "oldhash",
        aTarget: { sHash: "newhash" } }
    }]
  };

  expect( fvsSectionRoot( aMap )).toEqual([
    "malformed root lists (2):\n"
      + "  specs/a.md:7  {#s-bad <s-absent}  (names an id marked nowhere)\n"
      + "  specs/b.md:3  {s-absent}  (names an id marked nowhere)",
    "roots (2):\n"
      + "  specs/a.md:5  m-parent\n"
      + "    specs/b.md:8  s-child  surface=browser  unsatisfied\n"
      + "    0 of 1 satisfied\n"
      + "  specs/c.md:5  s-covered\n"
      + "    covered",
    "statements rooted in arch (3):\n"
      + "  specs/a.md\n"
      + "    11  s-arch1  Architect decision one.  beside s-root\n"
      + "    12  s-arch2  Architect decision two.\n"
      + "  specs/b.md\n"
      + "    9  s-arch3  Another decision.",
    "re-derive: stale root references (1):\n"
      + "  specs/b.md:10  s-derived  root m-parent  recorded oldhash  current newhash"
  ]);
});

// @proves s-rnxbde
/* {#ut-kuxlty} */ test( "formats a stale root reference with both recorded and current hashes", () => {
  expect( fsLineForRederive({
    aMarker: {
      sPath: "specs/child.md", nLine: 12, sId: "s-child",
      sText: "", sSurface: null
    },
    aRef: {
      sId: "m-root", sStamp: "recorded-hash",
      aTarget: { sHash: "current-hash" }
    }
  })).toBe(
    "specs/child.md:12  s-child  root m-root  recorded recorded-hash  current current-hash"
  );

});

// @proves s-erendz
// @proves s-4yxcnx
/* {#ut-buduc5} */ test( "reports motives that have no derived statements", () => {
  expect( fvsSectionUnderived({ vaUnderived: [
    {
      sPath: "intent/a.md", nLine: 3,
      sId: "m-unused", sText: "First unused motive"
    },
    {
      sPath: "intent/b.md", nLine: 6,
      sId: "m-other", sText: "Second unused motive"
    }
  ]})).toEqual([
    "underived motives (2):\n"
      + "  Classify each: mark superseded with superseded-by=m-…; remove a "
      + "useless motive; derive a specification before implementing an "
      + "unimplemented motive; for an already implemented motive, create "
      + "replacement statements rooted in it and retarget evidence without "
      + "editing existing statements.\n"
      + "  intent/a.md:3  m-unused  First unused motive\n"
      + "  intent/b.md:6  m-other  Second unused motive"
  ]);
  expect( fvsSectionUnderived({ vaUnderived: [] })).toEqual([
    "underived motives (0):"
  ]);
});
