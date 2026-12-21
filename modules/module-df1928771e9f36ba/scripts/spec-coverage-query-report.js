"use strict";

const {
  ReviewReader, faReview, fsReport, faMapFile
} = require( "./spec-coverage-map.js" );
const { fzWriteMapFile } = require( "./spec-coverage-query-map-file.js" );
const { faMapForRoot } = require( "./spec-coverage-query-map.js" );

const fbHasFindings = ( aMap, aReview ) => (
  aMap.vaRegion.some(( aRegion ) => aRegion.vnUnit.length === 0 )
  || aMap.vaRegion.some(( aRegion ) => aRegion.bStale )
  || aMap.vaRegion.some(( aRegion ) => (
    aRegion.vnUnit.length > 0 && aRegion.vsIdStmt.length === 0
  ))
  || aReview.vaMalformed.length > 0
  || aReview.vaStale.length > 0
  || aReview.vaDischarged.length > 0
  || ( aMap.aMeasurement.vaUnmeasured || []).length > 0
);

// @implements s-xd7yc0
// @implements s-y27nq4
// @implements s-xk9tq1
// @implements s-o37apk
// @tested-by #it-68lgdx
// @tested-by #it-42fcdv
// @tested-by #it-0ulmzt
// @tested-by #ut-mh20p2
// @tested-by #ut-to7gyx
// @tested-by #ut-gqkiyt
// @tested-by #ut-9c7m2r
// #im-969f3a05
const fzReport = ( aCtx, aMeasurement ) => {
  const aMap = faMapForRoot( aCtx, aMeasurement );
  const sPathReview = aCtx.aCoverage.sPathReview;
  fzWriteMapFile( aCtx.sDirRoot, faMapFile( aMap ));
  const aReview = faReview(
    new ReviewReader( aCtx.sDirRoot, sPathReview ).fsText(), aMap, sPathReview
  );
  aCtx.fWrite( fsReport( aMap, aReview ));
  return fbHasFindings( aMap, aReview ) ? 1 : 0;
};

module.exports = { fbHasFindings, fzReport };
