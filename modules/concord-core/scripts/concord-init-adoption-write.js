"use strict";

// @implements s-tyykqo
// #im-ed4759a1
// @tested-by #it-4j3zda
// @tested-by #it-8u63tc
// @tested-by #ut-l4g8kn
const fWriteAdoptionLine = (
  aAdoption, sAgents, sAdoption, fExists, fWriteFile
) => {
  if( aAdoption.bChanged || !fExists( sAgents )){
    const sAgentText = aAdoption.sText
      || ( "# Project instructions\n\n" + sAdoption + "\n" );
    fWriteFile( sAgents, sAgentText );
  }
};

module.exports = { fWriteAdoptionLine };
