"use strict";

// @implements s-tzh195
// @implements s-nikri4
// @implements s-g8vx0p
// @implements s-0eydbi
// @implements s-zac0m4
// #im-800d43e0
// @tested-by #ut-soqx4t
// @tested-by #ut-hca001
// @tested-by #ut-hca005
const sLabelDo = "**Do:**";
const sLabelLook = "**Look for:**";

const faCheckForText = ( sText ) => {
  const nDo = sText.indexOf( sLabelDo );
  const nLook = sText.indexOf( sLabelLook );
  if( nDo < 0 || nLook < 0 ){
    return { sReason: "interactive check lacks " + sLabelDo + " or "
      + sLabelLook };
  }
  if( nLook < nDo ){
    return { sReason: sLabelLook + " before " + sLabelDo };
  }
  const sDo = sText.slice( nDo + sLabelDo.length, nLook ).trim();
  const sLook = sText.slice( nLook + sLabelLook.length ).trim();
  return sDo === "" || sLook === ""
    ? { sReason: "interactive check with no text after a label" }
    : { sReason: null, sDo, sLook };
};

// @implements s-nikri4
// @implements s-oy6kxo
// #im-1d428bb1
// @tested-by #ut-rkrpgm
// @tested-by #ut-hca006
const faCheckForMarker = ( aMarker, vaRecord, hasher ) => {
  const vaRecordNamed = aMarker.sId === null
    ? []
    : vaRecord.filter(( aRecord ) => aRecord.sId === aMarker.sId );
  const aRecordLast = vaRecordNamed.length === 0
    ? null
    : vaRecordNamed[ vaRecordNamed.length - 1 ];
  return {
    sDo: "",
    sLook: "",
    ...faCheckForText( aMarker.sText ),
    aMarker,
    sPath: aMarker.sPath,
    vaRecord: vaRecordNamed,
    aRecordLast,
    sStatus: fsStatusForRecord( aRecordLast, aMarker, hasher )
  };
};

// @implements s-oy6kxo
// @implements s-tclcd8
// @implements s-ipidyd
// #im-50c05e3c
// @tested-by #it-sge4pr
// @tested-by #it-x5zo05
// @tested-by #it-j45ymk
// @tested-by #it-c0gq7z
// @tested-by #ut-97grrw
const fasHashForRecord = ( aRecord ) => (
  aRecord.asHashForTarget !== null
  && typeof aRecord.asHashForTarget === "object"
    ? aRecord.asHashForTarget
    : {}
);

// @implements s-hgd9uo
// @implements s-bnd034
// @tested-by #ut-7n0tlw
// #im-976c0478
const fbRecordCurrent = ( aRecord, aMarker, hasher ) => {
  const asHash = fasHashForRecord( aRecord );
  const vsTarget = hasher.aModel.vaCodeRef
    .filter(( aRef ) => aRef.sKind === "checks" && aRef.sReason === null
      && aRef.sId === aMarker.sId )
    .map(( aRef ) => aRef.sPathCode || aRef.sPath );
  const vsUniqueTarget = Array.from( new Set( vsTarget )).sort();
  return aRecord.sHash === aMarker.sHash
    && Object.keys( asHash ).sort().join( "\n" ) === vsUniqueTarget.join( "\n" )
    && vsUniqueTarget.every(( sTarget ) => {
      const sHash = hasher.fsHashForCheckTarget( sTarget, aMarker.sId );
      return sHash !== null
        && Object.hasOwn( asHash, sTarget )
        && asHash[ sTarget ] === sHash;
    });
};

// @implements s-l6e4lf
// @implements s-oy6kxo
// @implements s-32o5r7
// @implements s-zunww7
// #im-a205575a
// @tested-by #it-sge4pr
// @tested-by #it-x5zo05
// @tested-by #ut-e6ocd1
// @tested-by #it-hca002
const fsStatusForRecord = ( aRecord, aMarker, hasher ) => {
  if( aRecord === null ){ return "unchecked";}
  if( aRecord.sVerdict === "pass" ){
    return fbRecordCurrent( aRecord, aMarker, hasher ) ? "passed" : "stale";
  }
  return aRecord.sVerdict === "fail" ? "failed" : "unchecked";
};

// @implements s-06uxdq
// @implements s-ddsepn
// #im-712980fa
// @tested-by #it-c0gq7z
// @tested-by #ut-zhv4yt
// @tested-by #ut-hca003
const fsNoteForRecord = ( aRecord ) => (
  typeof aRecord.sNote === "string" ? aRecord.sNote : ""
);

const faProblemForCheck = ( aCheck ) => {
  const aRecord = aCheck.vaRecord
    .filter(( aRecordNamed ) => aRecordNamed.sVerdict !== "reset" )
    .pop();
  if( aRecord === undefined ){ return null;}
  const bOpen = aRecord.sVerdict === "fail" || (
    ( aRecord.sVerdict === "pass" || aRecord.sVerdict === "unable" )
    && fsNoteForRecord( aRecord ) !== ""
  );
  return bOpen ? { ...aCheck, aRecord } : null;
};

// @implements s-06uxdq
// @implements s-ddsepn
// #im-9f22c788
// @tested-by #it-c0gq7z
// @tested-by #ut-2suzkw
// @tested-by #ut-hca007
const fvaProblemForChecks = ( vaCheck ) => (
  vaCheck.map( faProblemForCheck ).filter( Boolean )
);

// @implements s-va4f7i
// #im-9b69e9c2
// @tested-by #ut-15b3lv
// @tested-by #ut-hca004
const fvaNoCodeForChecks = ( vaCheck, vaChecks ) => vaCheck.filter(( aCheck ) => (
  !vaChecks.some(( aRef ) => aRef.sId === aCheck.aMarker.sId )
));

module.exports = {
  faCheckForText,
  faCheckForMarker,
  fbRecordCurrent,
  fsStatusForRecord,
  faProblemForCheck,
  fvaProblemForChecks,
  fvaNoCodeForChecks
};
