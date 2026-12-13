"use strict";

const reConfirm = new RegExp(
  "^([yn?]) +([a-z]-[a-z0-9]{6}) +hash=([0-9a-f]{7}) +(\\S+)(?:\\s.*)?$"
);

// @implements s-q2lggv
// @implements s-u6bn4k
// #im-6e22a333
// @tested-by #it-wduoqq
// @tested-by #ut-6fwz6z
const faConfirmParsed = ( sText ) => {
  const aConfirm = { vaLine: [], vaBad: []};
  sText.split( "\n" ).forEach(( sLineRaw, n ) => {
    const sLine = sLineRaw.replace( /\r$/, "" );
    if( sLine.trim() === "" || sLine.startsWith( "#" )){ return;}
    const vsGroup = sLine.match( reConfirm );
    if( vsGroup === null ){
      aConfirm.vaBad.push({ nLine: n + 1, sLine });
      return;
    }
    aConfirm.vaLine.push({
      nLine: n + 1,
      sVerdict: vsGroup[ 1 ],
      sId: vsGroup[ 2 ],
      sHash: vsGroup[ 3 ],
      sPath: vsGroup[ 4 ]
    });
  });
  return aConfirm;
};

module.exports = { faConfirmParsed };
