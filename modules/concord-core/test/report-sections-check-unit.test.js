"use strict";

const { fvsSectionLines } = require( "../../../test/diagnostic-test-api.js" );

// @spec specs/artifact-model.md
// @proves s-263wnp
// @proves s-2vgnq6
// @proves s-bmkxya
// @proves s-e6klm5
// @proves s-erendz
// @proves s-4yxcnx
// @proves s-es3q0i
// @proves s-lo1pbt
// @proves s-i6rjuw
// @proves s-m5k9wy
// @proves s-p5s17p
// @proves s-sw5amm
// @proves s-bnd068
// @proves s-wc98ss
/* {#it-h4pe1s} */ test( "fvsSectionLines renders each diagnostics list with its entries", () => {
  const fMarker = ( sPath, nLine, sId, bNotImplemented = false ) => ({
    sPath, nLine, sId, bNotImplemented, sText: "An underived motive."
  });
  const aMap = {
    vaSupersessionBad: [], vaObsoleteSpec: [],
    vaDangling: [{
      aMarker: fMarker( "specs/a.md", 7, "d-dangle" ),
      sTarget: "s-missing", sRelationship: "derived-from",
      sReason: "no such target"
    }],
    vaUnused: [{ aMarker: fMarker( "specs/a.md", 8, "d-unused" ),
      sTerm: "UnusedTerm" }],
    vaUnderived: [ fMarker( "intent/a.md", 4, "m-underived" ) ],
    vaRuling: [{
      sPath: "intent/a.md", nLine: 9, sWhat: "RULING (architect) lacks arch"
    }],
    vaFollowsBad: [{
      sPath: "guidance/a.md", nLine: 3, sId: "g-bad",
      sReason: "no such guidance"
    }],
    vaUncited: [ fMarker( "guidance/a.md", 4, "g-uncited" ) ],
    vaNoCode: [],
    vaNoImplementation: [ fMarker( "specs/a.md", 6, "s-no-code" ) ],
    vaStatusConflict: [{
      aMarker: fMarker( "specs/a.md", 10, "s-pending", true ),
      vaRef: [{ sPath: "src/a.js" }]
    }],
    vaNoTestedBy: [{ sPath: "src/no-test.js" }],
    vaNoTestUnit: [{
      sPath: "src/no-unit.js", nLine: 11,
      nSourceStartLine: 12, nSourceEndLine: 14, sId: "s-pending"
    }],
    vaFileWide: [{
      sPath: "src/wide.js", nLine: 2,
      nSourceStartLine: 1, nSourceEndLine: 5,
      sKind: "implements", sTarget: "s-wide"
    }],
    vaLegacyTestedBy: [], vaLegacyTestUnit: [],
    vaTestIdentityBad: [], vaImplementationIdentityBad: [],
    vaCodeRefBad: [{
      sPath: "src/a.js", nLine: 5,
      nSourceStartLine: 6, nSourceEndLine: 7,
      sText: "@implements s-missing", sReason: "no such statement"
    }],
    vaSideBad: [], vaProblem: []
  };

  expect( fvsSectionLines( aMap )).toEqual(expect.arrayContaining([
    "dangling targets (1):\n"
      + "  specs/a.md:7  d-dangle derived-from s-missing  (no such target)"
      + "; inspect the original obligation, retarget only if it applies to a "
      + "current statement, or remove the unsupported relationship",
    "unused definitions (1):\n  specs/a.md:8  d-unused  UnusedTerm",
    "underived motives (1):\n"
      + "  Classify each: mark superseded with superseded-by=m-…; remove a "
      + "useless motive; derive a specification before implementing an "
      + "unimplemented motive; for an already implemented motive, create "
      + "replacement statements rooted in it and retarget evidence without "
      + "editing existing statements.\n"
      + "  intent/a.md:4  m-underived  An underived motive.",
    "rulings outside motives (1):\n  intent/a.md:9  RULING (architect) lacks arch",
    "guidance references that do not resolve or are stale (1):\n"
      + "  guidance/a.md:3  g-bad  (no such guidance)",
    "guidance no reference names (1):\n  guidance/a.md:4  g-uncited",
    "statements with no implementation link (1):\n"
      + "  specs/a.md:6  s-no-code",
    "not-yet-implemented status conflicts (1):\n"
      + "  specs/a.md:10  s-pending  not-yet-implemented  implemented by src/a.js",
    "implementation files with no test link (1):\n  src/no-test.js",
    "implementation regions without a unit-test link (1):\n"
      + "  src/no-unit.js:11  lines 12-13  @implements s-pending",
    "file-wide code relationships (1):\n"
      + "  src/wide.js:2  lines 1-4  @implements s-wide",
    "malformed, unresolved or stale code references (1):\n"
      + "  src/a.js:5  lines 6-6  @implements s-missing (no such statement)"
  ]));
});
