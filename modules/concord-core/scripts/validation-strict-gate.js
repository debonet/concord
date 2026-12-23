"use strict";

// @implements s-6c6fce
// @implements s-6e627b
// @implements s-zsvqnc
// @implements s-6e627b
// @implements s-6e627b
// @implements s-70oy5k
// @implements s-fculuf
// @implements s-cvcvj4
// @implements s-91be28
// @implements s-8e5lcx
// @implements s-bnd079
// @implements s-6e627b
// #im-2129240b
// @tested-by #it-lhxklu
// @tested-by #ut-elf1gk
// @tested-by #ut-bnd079
const fvsLineStrictGate = ({
  fsPlace, fsRegion, fsLineForObsoleteSpec
}) => ( aMap, aOptions ) => {
  const asException = new Set( aOptions.vsPathFileWideExceptions || [] );
  return [
    ...aMap.vaFileWide.map(( aRef ) => ({
      sLine: `(42) ${fsPlace( aRef )}${fsRegion( aRef )}  @${aRef.sKind} ${aRef.sTarget}`
        + "; run concord migrate link-refine --next",
      bRefuses: !asException.has( aRef.sPathCode || aRef.sPath )
    })),
    ...aMap.vaNoTestUnit.map(( aRef ) => ({
      sLine: `(43) ${fsPlace( aRef )}${fsRegion( aRef )}  @implements ${aRef.sId}`
        + "; run concord migrate test-refine --next",
      bRefuses: true
    })),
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
  ];
};

module.exports = { fvsLineStrictGate };
