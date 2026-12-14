"use strict";

const fsSection = ( sTitle, vsLine, c ) => (
  [ sTitle + " (" + ( c === undefined ? vsLine.length : c ) + "):" ]
    .concat( vsLine.map(( sLine ) => "  " + sLine ))
    .join( "\n" )
);

const fsRegion = ( aEntry ) => (
  aEntry.bEmptySourceRegion ? "  empty source region"
    : aEntry.nSourceStartLine === undefined ? ""
    : "  lines " + aEntry.nSourceStartLine + "-"
      + Math.max( aEntry.nSourceStartLine, aEntry.nSourceEndLine - 1 )
);

module.exports = { fsRegion, fsSection };
