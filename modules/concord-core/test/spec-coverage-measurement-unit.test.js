"use strict";

const { faMeasurementRunMetadata, faMeasurementForRecords } = require(
  "../scripts/spec-coverage-measure.js"
);
const { fbMeasurementVersionSupported, fbMeasurementRecordWell, faMeasurementRead } = require(
  "../scripts/spec-coverage-measurement-schema.js"
);
const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );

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
// @proves s-5c73df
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
  expect( aMeasurement.nSchema ).toBe( 1 );
});

// @proves s-5c73df
// @proves s-3f92e6
/* {#ut-k9f3q1} */ test( "measurement readers accept only the supported versioned schema", () => {
  const sRoot = fs.mkdtempSync( path.join( os.tmpdir(), "concord-measure-schema-" ));
  const sPath = path.join( sRoot, "measurement.json" );
  try{
    const aVersioned = { nSchema: 1, sGranularity: "file",
      sRevision: "revision", sTime: "time", aSuite: {}, aFile: {},
      vaUnit: [], vaRegion: [], vaUnmeasured: [] };
    expect( fbMeasurementVersionSupported( aVersioned )).toBe( true );
    expect( fbMeasurementRecordWell( aVersioned )).toBe( true );
    fs.writeFileSync( sPath, JSON.stringify( aVersioned ));
    expect( faMeasurementRead( sPath )).toEqual( aVersioned );
    fs.writeFileSync( sPath, JSON.stringify({ ...aVersioned, nSchema: undefined }));
    expect( faMeasurementRead( sPath )).toBe( null );
    fs.writeFileSync( sPath, JSON.stringify({ ...aVersioned, nSchema: 2 }));
    expect( faMeasurementRead( sPath )).toBe( null );
  } finally { fs.rmSync( sRoot, { recursive: true, force: true }); }
});
