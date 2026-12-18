"use strict";

const fsSection = ( sTitle, vsLine, c ) => (
  [ sTitle + " (" + ( c === undefined ? vsLine.length : c ) + "):" ]
    .concat( vsLine.map(( sLine ) => "  " + sLine ))
    .join( "\n" )
);

// @implements s-cz0mnp
// @implements s-q5c85w
// @tested-by #ut-ipeuz3
// #im-bfb7fe40
const fsLineOf = ( aEntry ) => aEntry.sLine;

const fvsSectionObs = ( aMap ) => (
  aMap.bObs
    ? [
      fsSection(
        "malformed observation entries", aMap.vaObsBad.map( fsLineOf )
      ),
      fsSection(
        "dangling observation citations",
        aMap.vaCitationDangling.map( fsLineOf )
      ),
      fsSection( "observations", aMap.vsLineObs, aMap.vaObs.length ),
      aMap.sLineObsCount,
      fsSection(
        "observation-like text in rules files", aMap.vaObsLike.map( fsLineOf )
      )
    ]
    : []
);

const faObservationSections = () => ({ fsLineOf, fvsSectionObs });

module.exports = { faObservationSections };
