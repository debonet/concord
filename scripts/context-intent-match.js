"use strict";

const asStopWord = new Set([
  "a", "about", "above", "after", "again", "against", "all", "am",
  "an", "and", "any", "are", "as", "at", "be", "because", "been",
  "before", "being", "below", "between", "both", "but", "by", "can",
  "could", "did", "do", "does", "doing", "down", "during", "each",
  "few", "for", "from", "further", "had", "has", "have", "having",
  "he", "her", "here", "hers", "herself", "him", "himself", "his",
  "how", "i", "if", "in", "into", "is", "it", "its", "itself",
  "just", "me", "more", "most", "my", "myself", "no", "nor", "not",
  "now", "of", "off", "on", "once", "only", "or", "other", "our",
  "ours", "ourselves", "out", "over", "own", "same", "she", "should",
  "so", "some", "such", "than", "that", "the", "their", "theirs",
  "them", "themselves", "then", "there", "these", "they", "this",
  "those", "through", "to", "too", "under", "until", "up", "very",
  "was", "we", "were", "what", "when", "where", "which", "while",
  "who", "whom", "why", "will", "with", "you", "your", "yours",
  "yourself", "yourselves"
]);

// @implements s-em1ktd
// #im-803480c9
// @tested-by #ut-8eqbh3
// @tested-by #it-jn56nh
const fvsIntentTerms = ( sText ) => Array.from(new Set(
  Array.from(
    sText.toLowerCase().matchAll( /[\p{L}\p{N}]+/gu ), ( va ) => va[ 0 ]
  ).filter(( sTerm ) => sTerm.length >= 3 && !asStopWord.has( sTerm ))
)).sort();

// @implements s-fy8szt
// @implements s-uu2ku2
// @implements s-0s1xq0
// #im-f5bbb3dd
// @tested-by #it-jn56nh
// @tested-by #ut-1b3ic0
const fvaMotiveMatch = ( aModel, sIntent ) => {
  const vsIntentTerms = fvsIntentTerms( sIntent );
  if( vsIntentTerms.length === 0 ){
    return { vsIntentTerms, vaMatch: [] };
  }
  const nRequired = Math.min( 2, vsIntentTerms.length );
  const vaMatch = aModel.vaMarker
    .filter(( aMarker ) => aMarker.sType === "m" && !aMarker.bMalformed )
    .map(( aMarker ) => {
      const asMotiveTerm = new Set( fvsIntentTerms( aMarker.sTextRaw ));
      const vsMatchedTerm = vsIntentTerms.filter(( sTerm ) => (
        asMotiveTerm.has( sTerm )
      ));
      return {
        aMarker,
        nMatch: vsMatchedTerm.length,
        nIntentTerms: vsIntentTerms.length,
        vsMatchedTerm
      };
    })
    .filter(( aMatch ) => aMatch.nMatch >= nRequired )
    .sort(( aA, aB ) => aB.nMatch - aA.nMatch
      || aA.aMarker.sId.localeCompare( aB.aMarker.sId ));
  return { vsIntentTerms, vaMatch };
};

module.exports = { fvsIntentTerms, fvaMotiveMatch };
