"use strict";

const {
  faResolvedForCodeRef,
  faResolvedForTestedByRef,
  fvaCodeReferenceResolved
} = require( "../modules/module-df1928771e9f36ba/project-index/scripts/implementation-reference-resolution.js" );
const { faImplementationReferenceParsing } = require(
  "../modules/module-df1928771e9f36ba/project-index/scripts/implementation-reference-parsing.js"
);
const { fvaRegionScope } = require(
  "../modules/module-df1928771e9f36ba/project-index/scripts/implementation-region-index.js"
);

const fvaRawReference = ( aFile ) => aFile.sText.split( "\n" )
  .flatMap(( sLine, nLine ) => {
    const vsDirective = /^\s*\/\/\s*@(implements|tested-by|checks)\s+(\S+)\s*$/.exec(
      sLine
    );
    if( vsDirective === null ){ return [];}
    const [ , sKind, sTargetRaw ] = vsDirective;
    const sTarget = sKind === "tested-by"
      ? sTargetRaw : sTargetRaw.split( "@" )[ 0 ];
    const sStamp = sKind === "tested-by"
      ? "" : sTargetRaw.split( "@" )[ 1 ] || "";
    const bWell = sKind === "implements"
      ? /^s-[a-z0-9]{6}(?:@[0-9a-f]{7})?$/.test( sTargetRaw )
      : sKind === "checks"
        ? /^i-[a-z0-9]{6}@[0-9a-f]{7}$/.test( sTargetRaw )
        : /^(?:#(?:ut|it|t)-[a-z0-9]{6}|\S+)$/.test( sTargetRaw );
    return [{
      sPath: aFile.sPath,
      nLine: nLine + 1,
      sKind,
      sTarget,
      sStamp,
      bWell,
      sText: sLine.trim()
    }];
  });

const fvaCodeReferenceForFile = faImplementationReferenceParsing({
  faLanguageForPath: () => ({ fvaCodeReference: fvaRawReference }),
  fvaRegionScope,
  fsPosix: ( sPath ) => sPath.replaceAll( "\\", "/" )
}).fvaCodeReferenceForFile;

const fvaResolvedCodeReference = ( aModel ) => fvaCodeReferenceResolved(
  aModel,
  {
    fvaCodeReferenceForFile,
    faResolvedForCodeRef,
    faResolvedForTestedByRef
  }
);

module.exports = {
  fvaCodeReferenceForFile,
  fvaResolvedCodeReference
};
