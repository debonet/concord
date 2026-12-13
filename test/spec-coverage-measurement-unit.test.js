"use strict";

const { faMeasurementRunMetadata, faMeasurementForRecords } = require(
  "../scripts/spec-coverage-measure.js"
);

// @proves s-itmj4d
// @proves s-gk5w7x
/* {#ut-du4dk2} */ test( "measurement metadata records revision, dirtiness and time", () => {
  expect( faMeasurementRunMetadata(
    { sRevision: "revision-123", bDirty: true }, "measured-at"
  )).toEqual({
    sRevision: "revision-123",
    bDirty: true,
    sTime: "measured-at"
  });
});

// @proves s-nxes74
/* {#ut-ougqcb} */ test( "measurement records executable lines from an unloaded source file", () => {
  const aMeasurement = faMeasurementForRecords({
    vaRecord: [],
    avsTextForPath: new Map([[ "src/never.js", "const a = 1;\nconst b = 2;\n" ]]),
    aSuite: {},
    aGit: { sRevision: "revision", bDirty: false },
    sTime: "time"
  });

  expect( aMeasurement.vaRegion ).toEqual([
    expect.objectContaining({
      sPath: "src/never.js", nFirst: 1, nLast: 2, vnUnit: []
    })
  ]);
});
