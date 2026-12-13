"use strict";

// @implements s-8ixmxa
// @implements s-m0ujxb
// #im-82aa45dc
// @tested-by #ut-2y8r42
const sVerdictMissing = "missing-test";
const sVerdictUnspecified = "unspecified";
const reEntryLead = /^\s*[*+-]\s+\S+:\d+-\d+/;
const reEntry = new RegExp(
  "^\\*\\s+(\\S+):(\\d+)-(\\d+)\\s+([0-9a-f]{7})\\s+("
  + sVerdictMissing + "|" + sVerdictUnspecified + ")\\s+—\\s+(.*\\S)\\s*$"
);

const faEntryForLine = ( sLine, nLine ) => {
  const vsGroup = sLine.match( reEntry );
  const bLead = reEntryLead.test( sLine );
  if( vsGroup === null ){
    return bLead ? { nLine, sText: sLine.trim(), bMalformed: true } : null;
  }
  const nFirst = Number( vsGroup[ 2 ]);
  const nLast = Number( vsGroup[ 3 ]);
  return {
    nLine,
    sText: sLine.trim(),
    bMalformed: nFirst < 1 || nLast < nFirst,
    sPath: vsGroup[ 1 ],
    nFirst,
    nLast,
    sHash: vsGroup[ 4 ],
    sVerdict: vsGroup[ 5 ],
    sReason: vsGroup[ 6 ]
  };
};

const fvaEntryForReview = ( sText ) => (
  sText.split( "\n" )
    .map(( sLine, n ) => faEntryForLine( sLine, n + 1 ))
    .filter( Boolean )
);

module.exports = {
  sVerdictMissing, sVerdictUnspecified, faEntryForLine, fvaEntryForReview
};
