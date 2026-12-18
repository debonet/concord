"use strict";

const { faTypeLists } = require(
  "../scripts/diagnostic-finding-lists.js"
);

// @spec modules/module-df1928771e9f36ba/specs/diagnostic-finding-lists.md
// @proves s-2d9c1a
/* {#ut-qh8nox} */ test( "collects underived, dangling, and bad guidance entries", () => {
  const aMotiveUnderived = {
    bMalformed: false, sType: "m", sId: "m-underived",
    sPath: "intent/a.md", nLine: 1, sText: "A complete motive."
  };
  const aMotiveDerived = {
    bMalformed: false, sType: "m", sId: "m-derived",
    sPath: "intent/a.md", nLine: 2, sText: "A derived motive."
  };
  const aGuidanceUncited = {
    bMalformed: false, bViaPrompt: false, sType: "g", sId: "g-uncited",
    sPath: "guidance/a.md", nLine: 3, sText: "Follow this instruction."
  };
  const aGuidancePrompt = {
    bMalformed: false, bViaPrompt: true, sType: "g", sId: "g-prompt",
    sPath: "guidance/a.md", nLine: 4, sText: "Delivered in a prompt."
  };
  const aGuidanceCited = {
    bMalformed: false, bViaPrompt: false, sType: "g", sId: "g-cited",
    sPath: "guidance/a.md", nLine: 5, sText: "This guidance is cited."
  };
  const aFollowStale = {
    sPath: "src/z.js", nLine: 8, sReason: null, bStale: true
  };
  const aFollowMalformed = {
    sPath: "src/a.js", nLine: 3, sReason: "bad reference", bStale: false
  };
  const aTestIdentityBad = {
    sPath: "test/a.test.js", nLine: 4,
    sProblem: "test unit has no identity marker"
  };
  const aImplementationIdentityBad = {
    sPath: "src/a.js", nLine: 8,
    sProblem: "duplicate implementation identity"
  };
  const aModel = {
    vaMarker: [
      aMotiveUnderived, aMotiveDerived,
      aGuidanceUncited, aGuidancePrompt, aGuidanceCited
    ],
    vaSpecParsed: [],
    aLines: {
      vaTarget: [
        { bForm: true, sReason: "missing target", sRelationship: "points-to" },
        { bForm: true, sReason: "missing root", sRelationship: "derived-from" },
        { bForm: false, sReason: "ignore malformed target" },
        { bForm: true, sReason: null }
      ],
      vaDefinition: [],
      vaFollows: [
        aFollowStale,
        aFollowMalformed,
        { sPath: "src/a.js", nLine: 9, sId: "g-cited", sReason: null,
          bStale: false }
      ],
      vaCheck: [],
      vaChecks: [],
      vaNoImplementation: [],
      vaStatusConflict: [],
      vaNoTestedBy: [],
      vaNoTestUnit: [],
      vaLegacyTestedBy: [],
      vaTestedBy: [],
      vaTestIdentityBad: [ aTestIdentityBad ],
      vaImplementationIdentityBad: [ aImplementationIdentityBad ],
      vaCodeRefBad: [],
      vaImplements: []
    }
  };
  const aTypes = faTypeLists( aModel, {
    asMarkerRoot: new Set([ aMotiveDerived ])
  });

  expect( aTypes.vaUnderived ).toEqual([ aMotiveUnderived ]);
  expect( aTypes.vaDangling ).toEqual([
    {
      bForm: true, sReason: "missing target", sRelationship: "points-to"
    }
  ]);
  expect( aTypes.vaFollowsBad ).toEqual([
    aFollowMalformed, aFollowStale
  ]);
  expect( aTypes.vaTestIdentityBad ).toEqual([ aTestIdentityBad ]);
  expect( aTypes.vaImplementationIdentityBad ).toEqual([
    aImplementationIdentityBad
  ]);
  expect( aTypes.vaUncited ).toEqual([ aGuidanceUncited ]);
});
