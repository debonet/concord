"use strict";

const { fsSection } = require( "./diagnostic-section-formatting.js" );
const { fsLineForSide } = require( "./diagnostic-sidecar-row.js" );

// @implements s-v7ww36
// #im-22f1c44e
// @tested-by #ut-glzv6w
const fsSectionSideFiles = ( vaSideBad ) => fsSection(
  "side files that are not read", vaSideBad.map( fsLineForSide )
);

module.exports = { fsSectionSideFiles };
