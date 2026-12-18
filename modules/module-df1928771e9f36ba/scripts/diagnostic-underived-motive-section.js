"use strict";

const { fsSection } = require( "./diagnostic-section-formatting.js" );

const faUnderivedMotiveSection = ({ fsWords, fsLineForMarker }) => {
  // @implements s-erendz
  // #im-b2326dda
  // @tested-by #ut-buduc5
  const fvsSectionUnderived = ( aMap ) => [
    fsSection(
      "underived motives", aMap.vaUnderived.map(( aMarker ) => (
        fsLineForMarker( aMarker ) + "  " + fsWords( aMarker.sText )
      ))
    )
  ];

  return { fvsSectionUnderived };
};

module.exports = { faUnderivedMotiveSection };
