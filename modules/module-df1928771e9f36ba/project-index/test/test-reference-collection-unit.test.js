"use strict";

const { fvaResolvedCodeReference } = require(
  "../../../../test/implementation-reference-test-api.js"
);

// @spec specs/artifact-model.md
// @proves s-0n3sm5
// @proves s-k3nucf
// @proves s-sy7274
// @proves s-w4wun2
/* {#ut-urvq15} */ test( "collects test implementation and misplaced references from parsed test files", () => {
  const aImplementation = {
    sPath: "test/extra-suite/feature.test.js",
    sKind: "implements",
    sId: "s-feature",
    sReason: null
  };
  const aMisplacedTestedBy = {
    sPath: "test/extra-suite/feature.test.js",
    sKind: "tested-by",
    sId: null,
    sReason: "misplaced"
  };
  const aMisplacedChecks = {
    sPath: "test/extra-suite/feature.test.js",
    sKind: "checks",
    sId: null,
    sReason: "misplaced"
  };

  expect( fvaResolvedCodeReference({
    vaCode: [],
    vaTestParsed: [{
      sPath: "test/extra-suite/feature.test.js",
      vaImplements: [ aImplementation ],
      vaRefMisplaced: [ aMisplacedTestedBy, aMisplacedChecks ]
    }]
  })).toEqual([
    aImplementation, aMisplacedTestedBy, aMisplacedChecks
  ]);
});
