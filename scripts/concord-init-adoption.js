"use strict";

const { fWriteAdoptionLine } = require( "./concord-init-adoption-write.js" );

// @implements s-ppyrc4
// #im-0443c9b0
// @tested-by #it-6yughp
// @tested-by #ut-hc5x3o
// @tested-by #ut-7y912h
const fasAdoptionUpdate = ( sText, sAdoptionLine ) => {
  const vsLine = sText.split( /\r?\n/ );
  const vaLegacy = vsLine.map(( sLine, n ) => ({ sLine, n })).filter(({ sLine }) => (
    /^Read @.+\/AGENTS\.md before any other work; this project uses ConcordSTC\.$/.test( sLine )
    || sLine === "This project does not use ConcordSTC."
    || sLine === "This project does not use Concord."
  ));
  const reCurrentAdoption = /^Read @.+\/AGENTS\.md before any other work; this project uses Concord\.$/;
  const vaCurrent = vsLine.map(( sLine, n ) => ({ sLine, n })).filter(({ sLine }) => (
    sLine === sAdoptionLine
      || sLine === "This project does not use Concord."
      || sLine === "This project uses Concord."
      || sLine === "This project does not use ConcordSTC."
      || reCurrentAdoption.test( sLine )
      || /^Read @.+\/AGENTS\.md before any other work; this project uses ConcordSTC\.$/.test( sLine )
  ));
  const vsKnown = new Set([ sAdoptionLine, "This project does not use Concord." ]);
  const bHandWritten = vaCurrent.some(({ sLine }) => !vsKnown.has( sLine )
    && !/^Read @.+\/AGENTS\.md before any other work; this project uses ConcordSTC\.$/.test( sLine )
    && sLine !== "This project does not use ConcordSTC.");
  const cKnown = vsLine.filter(( sLine ) => (
    sLine === sAdoptionLine
      || /^Read @.+\/AGENTS\.md before any other work; this project uses ConcordSTC\.$/.test( sLine )
      || sLine === "This project does not use ConcordSTC."
      || sLine === "This project does not use Concord."
  )).length;
  if( bHandWritten || cKnown > 1 ){
    return { sText, bChanged: false, sProblem: "conflicting or hand-written adoption markers" };
  }
  if( vsLine.includes( sAdoptionLine )){
    return { sText, bChanged: false, sProblem: null };
  }
  let sNext = sText;
  if( vaLegacy.length === 1 ){
    vsLine.splice( vaLegacy[ 0 ].n, 1, sAdoptionLine );
    sNext = vsLine.join( sText.includes( "\r\n" ) ? "\r\n" : "\n" );
  } else {
    const sEol = sText.includes( "\r\n" ) ? "\r\n" : "\n";
    sNext = sText + ( sText === "" || sText.endsWith( sEol ) ? "" : sEol )
      + sAdoptionLine + sEol;
  }
  return { sText: sNext, bChanged: true, sProblem: null };
};

module.exports = { fasAdoptionUpdate, fWriteAdoptionLine };
