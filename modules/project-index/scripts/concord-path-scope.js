"use strict";

// @implements s-bnd028
// #im-ac07c645
// @tested-by #ut-931qu3
const sSegmentAny = "*";
const fnPrefixMatched = ( vsPart, sPattern ) => {
  const vsPattern = sPattern.split( "/" ).filter(( s ) => s !== "" );
  const bMatch = vsPattern.length <= vsPart.length && vsPattern.every((
    sSegment, n
  ) => sSegment === sSegmentAny || sSegment === vsPart[ n ]);
  return bMatch ? vsPattern.length : -1;
};

module.exports = { fnPrefixMatched };
