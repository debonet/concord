"use strict";

const { faObservationSections } = require(
  "../scripts/diagnostic-observation-sections.js"
);
const { fvsSectionObs } = faObservationSections();

// @proves s-99gqqj
// @proves s-m4ejnc
// @proves s-cz0mnp
// @proves s-q5c85w
/* {#ut-ipeuz3} */ test( "renders observation diagnostics when enabled and omits them otherwise", () => {
  const aMap = {
    bObs: true,
    vaObsBad: [{ sLine: "observations.md:4  {#o-bad001}  (empty title)" }],
    vaCitationDangling: [{ sLine: "AGENTS.md:12  o-miss01" }],
    vsLineObs: [ "observations.md:7  o-open01  Current observation  open  cited 0" ],
    vaObs: [{}, {}],
    sLineObsCount: "Observations: 2, 0 retirable",
    vaObsLike: [{ sLine: "AGENTS.md:20  flaky" }]
  };

  expect( fvsSectionObs( aMap )).toEqual([
    "malformed observation entries (1):\n"
      + "  observations.md:4  {#o-bad001}  (empty title)",
    "dangling observation citations (1):\n  AGENTS.md:12  o-miss01",
    "observations (2):\n"
      + "  observations.md:7  o-open01  Current observation  open  cited 0",
    "Observations: 2, 0 retirable",
    "observation-like text in rules files (1):\n  AGENTS.md:20  flaky"
  ]);
  expect( fvsSectionObs({ ...aMap, bObs: false })).toEqual([]);
});
