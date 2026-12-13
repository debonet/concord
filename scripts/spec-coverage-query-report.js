"use strict";

const {
  ReviewReader, faReview, fsReport, faMapFile
} = require( "./spec-coverage-map.js" );
const { fzWriteMapFile } = require( "./spec-coverage-query-map-file.js" );
const { faMapForRoot } = require( "./spec-coverage-query-map.js" );

// @implements s-xd7yc0
// @implements s-g4fddq
// @implements s-xk9tq1
// @implements s-o37apk
// @tested-by #it-68lgdx
// @tested-by #it-42fcdv
// @tested-by #it-0ulmzt
// @tested-by #ut-mh20p2
// @tested-by #ut-to7gyx
// @tested-by #ut-gqkiyt
// #im-969f3a05
const fzReport = ( aCtx, aMeasurement ) => {
  const aMap = faMapForRoot( aCtx, aMeasurement );
  const sPathReview = aCtx.aCoverage.sPathReview;
  fzWriteMapFile( aCtx.sDirRoot, faMapFile( aMap ));
  aCtx.fWrite( fsReport( aMap, faReview(
    new ReviewReader( aCtx.sDirRoot, sPathReview ).fsText(), aMap, sPathReview
  )));
  return 0;
};

module.exports = { fzReport };
