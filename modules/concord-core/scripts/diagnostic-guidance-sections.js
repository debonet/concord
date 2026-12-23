"use strict";

const { fsPlace } = require( "../../artifact-model/scripts/artifact-model-helpers.js" );
const { fsSection } = require( "./diagnostic-section-formatting.js" );

const faGuidanceSections = ({ fsLineForMarker }) => {
  // @implements s-bmkxya
  // #im-51928a33
  // @tested-by #ut-z1q8rx
  const fvsSectionGuidance = ( aMap ) => [
    fsSection(
      "guidance references that do not resolve or are stale",
      aMap.vaFollowsBad.map( fsLineForFollows )
    ),
    fsSection(
      "guidance no reference names", aMap.vaUncited.map( fsLineForMarker )
    )
  ];

  // @implements s-bmkxya
  // #im-aa93ef5a
  // @tested-by #it-rf1p53
  // @tested-by #ut-r7ervr
  const fsLineForFollows = ( aFollows ) => (
    fsPlace( aFollows ) + "  " + aFollows.sId + "  " + (
      aFollows.sReason === null
        ? "stale  recorded " + aFollows.sHash + "  current "
          + aFollows.aLine.sHash
        : "(" + aFollows.sReason + ")"
    )
  );

  return { fsLineForFollows, fvsSectionGuidance };
};

module.exports = { faGuidanceSections };
