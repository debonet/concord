"use strict";

// @implements s-65x8qd
// @tested-by #ut-z2yli4
// #im-20f816d5
const fCreateRust = require( "./rust.js" );
const afCreateReader = [
  require( "./javascript.js" ),
  require( "./typescript.js" ),
  require( "./css.js" ),
  require( "./html.js" ),
  fCreateRust,
  require( "./bash.js" ),
  require( "./python.js" )
];

const asLanguageName = afCreateReader.map(( fCreate ) => (
  fCreate.sLanguageName
));

const faReaders = ( f ) => new Map(
  afCreateReader.map(( fCreate ) => {
    const aReader = fCreate( f );
    aReader.fbCanReadPath = fCreate.fbCanReadPath;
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

// @implements s-5sx69i
// @tested-by #it-zkm850
// @tested-by #ut-mwqd6g
// #im-400d104f
const fvaNamedFunctionForPath = ( sText, sPath ) => {
  const fCreate = afCreateReader.find(( fModule ) => (
    typeof fModule.fbCanReadPath === "function"
      ? fModule.fbCanReadPath( sPath, sText )
      : ( fModule.vsExtension || []).some(( sExt ) => sPath.endsWith( sExt ))
  ));
  return typeof fCreate?.fvaNamedFunctionForPath === "function"
    ? fCreate.fvaNamedFunctionForPath( sText, sPath ) : [];
};

const faDependenciesForPath = ( sText, sPath ) => {
  const fCreate = afCreateReader.find(( fModule ) => (
    typeof fModule.fbCanReadPath === "function"
      ? fModule.fbCanReadPath( sPath, sText )
      : ( fModule.vsExtension || []).some(( sExt ) => sPath.endsWith( sExt ))
  ));
  return typeof fCreate?.faDependenciesForPath === "function"
    ? fCreate.faDependenciesForPath( sText, sPath )
    : { bParsed: false, vaDependency: [], vaUnexamined: [{
      nLine: 1, sReason: `unsupported source language for ${sPath}`
    }] };
};

module.exports = {
  faReaders,
  asLanguageName,
  faProgramForPath,
  fvaNamedFunctionForPath,
  faDependenciesForPath,
  ftMaskRust: fCreateRust.ftMaskRust,
  fvsClassRust: fCreateRust.fvsClassRust,
  fnRustBlockEnd: fCreateRust.fnRustBlockEnd,
  fvaCallForRust: fCreateRust.fvaCallForRust
};
