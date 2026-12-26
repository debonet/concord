"use strict";

const { fsSha1 } = require( "./spec-coverage-collect.js" );
const { fvnLineExecutable } = require(
  "./spec-coverage-source-inventory.js"
);
const { ftUnitsForRecords, faasnUnitForLine } = require(
  "./spec-coverage-record-units.js"
);
const { fvaUnmeasuredForRecords } = require(
  "./spec-coverage-unmeasured-records.js"
);
const { fvaRegionForFile } = require(
  "./spec-coverage-source-regions-records.js"
);
const { faMeasurementRunMetadata } = require(
  "./spec-coverage-run-metadata.js"
);
const { faTestFileHashes } = require(
  "./spec-coverage-test-file-hashes.js"
);
const { nSchemaCoverageMeasurement } = require(
  "./spec-coverage-measurement-schema.js"
);

// @implements s-nxes74
// @implements s-5c73df
// #im-7b35a876
// @tested-by #it-un3j77
// @tested-by #ut-ougqcb
const faMeasurementForRecords = ({
  vaRecord, avsTextForPath, avsTextForTestFile, aSuite, aGit, sTime,
  vsPathExcluded = []
}) => {
  const vaRecordSorted = vaRecord.slice().sort(( aA, aB ) => (
    aA.sSuite.localeCompare( aB.sSuite )
    || aA.sPathTest.localeCompare( aB.sPathTest )
  ));
  const [ vaUnit, vvnUnitGlobal ] = ftUnitsForRecords( vaRecordSorted );
  const aasnForPath = faasnUnitForLine( vaRecordSorted, vvnUnitGlobal );
  const aFile = {};
  const vaRegion = [];
  Array.from( avsTextForPath.keys()).sort().forEach(( sPath ) => {
    const sText = avsTextForPath.get( sPath );
    const aasnUnit = aasnForPath.get( sPath ) || new Map();
    fvnLineExecutable( sText, sPath ).forEach(( nLine ) => {
      if( !aasnUnit.has( nLine )){ aasnUnit.set( nLine, new Set());}
    });
    aFile[ sPath ] = { sHash: fsSha1( sText ), sText };
    vaRegion.push( ...fvaRegionForFile( sPath, sText, aasnUnit ));
  });
  const aTestFile = faTestFileHashes( avsTextForTestFile );
  return {
    nSchema: nSchemaCoverageMeasurement,
    ...faMeasurementRunMetadata( aGit, sTime ),
    sGranularity: vaRecord.some(( aRecord ) => aRecord.bWindow )
      ? "test"
      : "file",
    aSuite,
    vsPathExcluded,
    vaUnit,
    aFile,
    ...( aTestFile === undefined ? {} : { aTestFile }),
    vaRegion,
    vaUnmeasured: fvaUnmeasuredForRecords( vaRecordSorted, vvnUnitGlobal )
  };
};

module.exports = { faMeasurementForRecords };
