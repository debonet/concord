"use strict";

// @implements s-aosgdr
// @implements s-omuiw4
// @implements s-zsvqnc
// @implements s-dawgi9
// @implements s-5d2kk8
// @implements s-mlemao
// @implements s-70oy5k
// @implements s-fculuf
// @implements s-cvcvj4
// @implements s-91be28
// @implements s-8e5lcx
// @implements s-ydk97y
// @implements s-a6m648
// #im-2129240b
// @tested-by #it-lhxklu
// @tested-by #ut-elf1gk
const fvsLineStrictGate = ({
  fsPlace, fsRegion, fsLineForObsoleteSpec, fvaGateEntry
}) => ( aMap, aOptions ) => {
  const asException = new Set( aOptions.vsPathFileWideExceptions || [] );
  return [
    ...( aOptions.bAllowFileWide ? [] : aMap.vaFileWide.map(( aRef ) => ({
      sLine: `(42) ${fsPlace( aRef )}${fsRegion( aRef )}  @${aRef.sKind} ${aRef.sTarget}`
        + "; run concord migrate link-refine --next",
      bRefuses: !asException.has( aRef.sPathCode || aRef.sPath )
    }))),
    ...( aOptions.bAllowUncoveredCode ? [] : aMap.vaNoTestUnit.map(( aRef ) => ({
      sLine: `(43) ${fsPlace( aRef )}${fsRegion( aRef )}  @implements ${aRef.sId}`
        + "; run concord migrate test-refine --next",
      bRefuses: true
    }))),
    ...aMap.vaObsoleteSpec.map(( aEntry ) => ({
      sLine: `(44) ${fsLineForObsoleteSpec( aEntry )}`
        + "; remove this obsolete spec, then retarget or remove its code and tests",
      bRefuses: true
    })),
    ...aMap.vaImplementationIdentityBad.map(( aEntry ) => ({
      sLine: `(45) ${aEntry.sPath}:${aEntry.nLine}  ${aEntry.sProblem}`
        + "; run concord remap",
      bRefuses: true
    })),
    ...fvaGateEntry({
      sProblem: aOptions.sModularizationProblem || null,
      vaOpen: aOptions.vaModularizationOpen || []
    })
  ];
};

module.exports = { fvsLineStrictGate };
