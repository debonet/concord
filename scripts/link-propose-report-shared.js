"use strict";

const { Proposer } = require( "./link-propose-evidence.js" );

const fzCompareMarker = ( aA, aB ) => (
  ( aA.sPath < aB.sPath ? -1 : aA.sPath > aB.sPath ? 1 : 0 )
  || aA.nLine - aB.nLine
);

const faProposer = ( reading, vaMarker ) => {
  const proposer = new Proposer( reading.aModel, reading.fEvidence());
  proposer.fIndexTerms( vaMarker );
  return proposer;
};

module.exports = { fzCompareMarker, faProposer };
