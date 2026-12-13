"use strict";

const crypto = require( "crypto" );
const { faMeasurementForRecords } = require(
  "../scripts/spec-coverage-measure.js"
);

// @proves s-2bk6kc
/* {#ut-owskqz} */ test( "measurement hashes every test file's exact contents", () => {
  const aTestFile = new Map([
    [ "test/zeta.test.js", "test( 'zeta' );\n" ],
    [ "test/alpha.test.js", "test( 'alpha' );\n" ]
  ]);
  const aMeasurement = faMeasurementForRecords({
    vaRecord: [],
    avsTextForPath: new Map(),
    avsTextForTestFile: aTestFile,
    aSuite: {},
    aGit: { sRevision: "revision", bDirty: false },
    sTime: "time"
  });

  expect( Object.keys( aMeasurement.aTestFile )).toEqual([
    "test/alpha.test.js", "test/zeta.test.js"
  ]);
  aTestFile.forEach(( sText, sPath ) => {
    expect( aMeasurement.aTestFile[ sPath ].sHash ).toBe(
      crypto.createHash( "sha1" ).update( sText, "utf8" ).digest( "hex" )
    );
  });
});
