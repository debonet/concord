"use strict";

const { LinkReader, faMapJoined } = require( "./spec-coverage-map.js" );

const faMapForRoot = ( aCtx, aMeasurement ) => faMapJoined({
  sDirRoot: aCtx.sDirRoot,
  aMeasurement,
  aLinks: new LinkReader( aCtx.sDirRoot, aCtx.aConfig ).faLinks()
});

module.exports = { faMapForRoot };
