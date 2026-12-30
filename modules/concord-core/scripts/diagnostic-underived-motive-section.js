"use strict";

const { fsSection } = require( "./diagnostic-section-formatting.js" );

const faUnderivedMotiveSection = ({ fsWords, fsLineForMarker }) => {
  // @implements s-erendz
  // @implements s-4yxcnx
  // #im-b2326dda
  // @tested-by #ut-buduc5
  const fvsSectionUnderived = ( aMap ) => [
    fsSection(
      "underived motives",
      ( aMap.vaUnderived.length === 0 ? [] : [
        "Classify each: mark superseded with superseded-by=m-…; remove a "
          + "useless motive; derive a specification before implementing an "
          + "unimplemented motive; for an already implemented motive, create "
          + "replacement statements rooted in it and retarget evidence without "
          + "editing existing statements."
      ]).concat( aMap.vaUnderived.map(( aMarker ) => (
        fsLineForMarker( aMarker ) + "  " + fsWords( aMarker.sText )
      ))),
      aMap.vaUnderived.length
    )
  ];

  return { fvsSectionUnderived };
};

module.exports = { faUnderivedMotiveSection };
