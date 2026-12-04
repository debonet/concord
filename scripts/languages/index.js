"use strict";

// @implements s-p54hx2@dfa5570
// @tested-by #t-tybit5
const fCreateRust = require( "./rust" );
const afCreateReader = [
  require( "./javascript" ),
  require( "./typescript" ),
  require( "./css" ),
  require( "./html" ),
  fCreateRust,
  require( "./bash" )
];

const asLanguageName = afCreateReader.map(( fCreate ) => (
  fCreate.sLanguageName
));

const faReaders = ( f ) => new Map(
  afCreateReader.map(( fCreate ) => {
    const aReader = fCreate( f );
    return [ aReader.sName, aReader ];
  })
);

const faProgramForPath = ( sText, sPath ) => {
  const fCreate = afCreateReader.find(( fModule ) => (
    typeof fModule.fbCanReadPath === "function"
      && fModule.fbCanReadPath( sPath, sText )
  ));
  return fCreate === undefined ? null : fCreate.faProgramForPath( sText, sPath );
};

// @implements s-5sx69i@8713b08
// @tested-by #t-zkm850
const fvaNamedFunctionForPath = ( sText, sPath ) => {
  const fCreate = afCreateReader.find(( fModule ) => (
    typeof fModule.fbCanReadPath === "function"
      ? fModule.fbCanReadPath( sPath, sText )
      : ( fModule.vsExtension || []).some(( sExt ) => sPath.endsWith( sExt ))
  ));
  return typeof fCreate?.fvaNamedFunctionForPath === "function"
    ? fCreate.fvaNamedFunctionForPath( sText, sPath ) : [];
};

module.exports = {
  faReaders,
  asLanguageName,
  faProgramForPath,
  fvaNamedFunctionForPath,
  ftMaskRust: fCreateRust.ftMaskRust,
  fvsClassRust: fCreateRust.fvsClassRust,
  fnRustBlockEnd: fCreateRust.fnRustBlockEnd,
  fvaCallForRust: fCreateRust.fvaCallForRust
};
