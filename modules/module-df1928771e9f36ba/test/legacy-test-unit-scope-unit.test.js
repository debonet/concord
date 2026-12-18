"use strict";

const {
  faStatementsScoped
} = require( "../scripts/statement-finding-analysis.js" );

// @spec modules/module-df1928771e9f36ba/specs/statement-finding-analysis.md
// @proves s-c3fd10
/* {#ut-5mgb3q} */ test( "keeps only legacy test-unit links owned by the requested spec", () => {
  const vaLegacyTestUnit = [
    { sTestPath: "test/selected.test.js", sId: "first" },
    { sTestPath: "test/other.test.js", sId: "other" },
    { sTestPath: "test/selected.test.js", sId: "second" }
  ];

  const vaList = [
    "vaStmt", "vaRootBad", "vaRoot", "vaArch", "vaRederive",
    "vaUnstamped", "vaMarkerBad", "vaSupersessionBad", "vaObsoleteSpec",
    "vaUnproved", "vaLinkBad", "vaStale", "vaUnbacked", "vaIncomplete",
    "vaPlaceholder", "vaFenceUnclosed", "vaDangling", "vaUnused",
    "vaUnderived", "vaRuling", "vaFollowsBad", "vaUncited", "vaNoCode",
    "vaNoImplementation", "vaStatusConflict", "vaNoTestedBy", "vaNoTestUnit",
    "vaLegacyTestedBy", "vaLegacyTestUnit", "vaTestIdentityBad",
    "vaUnitTestStructureBad", "vaImplementationIdentityBad", "vaCodeRefBad",
    "vaProblem"
  ].reduce(( aList, sName ) => ({ ...aList, [ sName ]: [] }), {});
  vaList.vaLegacyTestUnit = vaLegacyTestUnit;
  const aModel = { aLines: { vaImplements: [], vaCodeRef: [] }};
  const fScopedLegacyUnits = ( asPathTest ) => faStatementsScoped(
    vaList,
    { sPathSpec: "specs/selected.md", asIdStmt: new Set(), asPathTest },
    aModel
  ).vaLegacyTestUnit;

  expect( fScopedLegacyUnits(
    new Set([ "test/selected.test.js" ])
  )).toEqual([ vaLegacyTestUnit[ 0 ], vaLegacyTestUnit[ 2 ] ]);
  expect( fScopedLegacyUnits( new Set())).toEqual([]);
});

