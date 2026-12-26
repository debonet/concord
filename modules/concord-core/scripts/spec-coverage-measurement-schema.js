"use strict";

const fs = require( "fs" );

// @implements s-5c73df
// @implements s-3f92e6
// #im-cc123fab
// @tested-by #ut-k9f3q1
const nSchemaCoverageMeasurement = 1;

const fbMeasurementVersionSupported = ( a ) => (
  a !== null && typeof a === "object" && !Array.isArray( a )
  && a.nSchema === nSchemaCoverageMeasurement
);

const fbMeasurementRecordWell = ( a ) => (
  fbMeasurementVersionSupported( a )
  && ( a.sGranularity === "file" || a.sGranularity === "test" )
  && typeof a.sRevision === "string" && typeof a.sTime === "string"
  && a.aSuite !== null && typeof a.aSuite === "object"
  && !Array.isArray( a.aSuite )
  && a.aFile !== null && typeof a.aFile === "object"
  && !Array.isArray( a.aFile )
  && Array.isArray( a.vaUnit ) && Array.isArray( a.vaRegion )
  && Array.isArray( a.vaUnmeasured )
);

const faMeasurementRead = ( sPath ) => {
  try{
    const aMeasurement = JSON.parse( fs.readFileSync( sPath, "utf8" ));
    return fbMeasurementRecordWell( aMeasurement )
      ? aMeasurement : null;
  } catch{ return null; }
};

module.exports = {
  nSchemaCoverageMeasurement,
  fbMeasurementVersionSupported,
  fbMeasurementRecordWell,
  faMeasurementRead
};
