"use strict";

const { fvsSectionLines } = require( "./spec-map-report-api.js" );

// @proves s-263wnp
// @proves s-2vgnq6
// @proves s-bmkxya
// @proves s-e6klm5
// @proves s-erendz
// @proves s-gueyj8
// @proves s-i6rjuw
// @proves s-m5k9wy
// @proves s-mn5and
// @proves s-sw5amm
// @proves s-tghouh
// @proves s-wc98ss
// @proves s-p5s17p
// @proves s-es3q0i
// @proves s-ykjtns
/* {#ut-2xqlls} */ test( "renders diagnostic lists and their supplied entries", () => {
  const aMotive = {
    sPath: "intent/a.md", nLine: 4, sId: "m-underived",
    sText: "An underived motive."
  };
  const aSpec = {
    sPath: "specs/a.md", nLine: 6, sId: "s-no-code",
    bNotImplemented: false
  };
  const aMap = {
    vaSupersessionBad: [],
    vaObsoleteSpec: [],
    vaDangling: [{
      aMarker: { sPath: "specs/a.md", nLine: 7, sId: "d-example" },
      sTarget: "s-absent",
      sRelationship: "derived-from",
      sReason: "no such target"
    }],
    vaUnused: [{ aMarker: { sPath: "specs/a.md", nLine: 8, sId: "d-unused" },
      sTerm: "UnusedTerm" }],
    vaUnderived: [ aMotive ],
    vaRuling: [{
      sPath: "intent/a.md", nLine: 9,
      sWhat: "RULING (architect) lacks arch"
    }],
    vaFollowsBad: [{
      sPath: "guidance/a.md", nLine: 3, sId: "g-bad",
      sReason: "no such guidance"
    }],
    vaUncited: [{ sPath: "guidance/a.md", nLine: 4, sId: "g-uncited" }],
    vaNoCode: [],
    vaNoImplementation: [ aSpec ],
    vaStatusConflict: [{
      aMarker: { sPath: "specs/a.md", nLine: 10, sId: "s-pending",
        bNotImplemented: true },
      vaRef: [{ sPath: "src/a.js" }]
    }],
    vaNoTestedBy: [{ sPath: "src/no-test.js" }],
    vaNoTestUnit: [{
      sPath: "src/no-unit.js", nLine: 11,
      nSourceStartLine: 12, nSourceEndLine: 14, sId: "s-pending"
    }],
    vaFileWide: [{
      sPath: "site/CNAME", nLine: 2,
      nSourceStartLine: 1, nSourceEndLine: 2,
      sKind: "implements", sTarget: "s-wide"
    }],
    vaLegacyTestedBy: [],
    vaLegacyTestUnit: [],
    vaTestIdentityBad: [],
    vaImplementationIdentityBad: [],
    vaCodeRefBad: [{
      sPath: "src/a.js", nLine: 5,
      nSourceStartLine: 6, nSourceEndLine: 7,
      sText: "@implements s-missing",
      sReason: "no such statement"
    }],
    vaSideBad: [],
    vaProblem: []
  };

  const vsSection = fvsSectionLines( aMap );

  expect( vsSection.map(( sSection ) => sSection.split( "\n" )[ 0 ])).toEqual(
    expect.arrayContaining([
      "invalid motive supersession entries (0):",
      "specifications derived from superseded motives (0):",
      "dangling targets (1):",
      "unused definitions (1):",
      "underived motives (1):",
      "rulings outside motives (1):",
      "guidance references that do not resolve or are stale (1):",
      "guidance no reference names (1):",
      "interactive checks with no implementation link (0):",
      "statements with no implementation link (1):",
      "not-yet-implemented status conflicts (1):",
      "implementation files with no test link (1):",
      "implementation regions without a unit-test link (1):",
      "file-wide code relationships (1):",
      "legacy file-only tested-by links (0):",
      "legacy location-based tested-by links (0):",
      "test identity marker problems (0):",
      "implementation-group identity marker problems (0):",
      "malformed, unresolved or stale code references (1):",
      "side files that are not read (0):",
      "interactive checks with an open problem (0):"
    ])
  );

  expect( vsSection ).toEqual(expect.arrayContaining([
    expect.stringContaining(
      "dangling targets (1):\n  specs/a.md:7  d-example derived-from s-absent  (no such target)"
    ),
    expect.stringContaining(
      "unused definitions (1):\n  specs/a.md:8  d-unused  UnusedTerm"
    ),
    expect.stringContaining(
      "underived motives (1):\n  intent/a.md:4  m-underived"
    ),
    expect.stringContaining(
      "rulings outside motives (1):\n  intent/a.md:9  RULING (architect) lacks arch"
    ),
    expect.stringContaining(
      "guidance references that do not resolve or are stale (1):\n"
        + "  guidance/a.md:3  g-bad  (no such guidance)"
    ),
    expect.stringContaining(
      "guidance no reference names (1):\n  guidance/a.md:4  g-uncited"
    ),
    expect.stringContaining(
      "statements with no implementation link (1):\n  specs/a.md:6  s-no-code"
    ),
    expect.stringContaining(
      "not-yet-implemented status conflicts (1):\n"
        + "  specs/a.md:10  s-pending  not-yet-implemented  implemented by src/a.js"
    ),
    expect.stringContaining(
      "implementation files with no test link (1):\n  src/no-test.js"
    ),
    expect.stringContaining(
      "implementation regions without a unit-test link (1):\n"
        + "  src/no-unit.js:11  lines 12-13  @implements s-pending"
    ),
    expect.stringContaining(
      "file-wide code relationships (1):\n"
        + "  site/CNAME:2  lines 1-1  @implements s-wide"
    ),
    expect.stringContaining(
      "malformed, unresolved or stale code references (1):\n"
        + "  src/a.js:5  lines 6-6  @implements s-missing (no such statement)"
    )
  ]));
});

// @proves s-sxksqw
/* {#ut-vbyhun} */ test( "reports invalid motive supersession entries as list 37", () => {
  const aMap = Object.fromEntries([
    "vaSupersessionBad", "vaObsoleteSpec", "vaDangling", "vaUnused",
    "vaUnderived", "vaRuling", "vaFollowsBad", "vaUncited", "vaNoCode",
    "vaNoImplementation", "vaStatusConflict", "vaNoTestedBy", "vaNoTestUnit",
    "vaFileWide", "vaLegacyTestedBy", "vaLegacyTestUnit", "vaTestIdentityBad",
    "vaImplementationIdentityBad", "vaCodeRefBad", "vaSideBad", "vaProblem"
  ].map(( sKey ) => [ sKey, [] ]));
  aMap.vaSupersessionBad = [{
    sPath: "intent/blue.md", nLine: 11,
    sText: "{#m-blue superseded-by=m-missing}",
    sReason: "replacement motive does not resolve"
  }];

  expect( fvsSectionLines( aMap )).toContain(
    "invalid motive supersession entries (1):\n"
      + "  intent/blue.md:11  {#m-blue superseded-by=m-missing} "
      + " (replacement motive does not resolve)"
  );
});
