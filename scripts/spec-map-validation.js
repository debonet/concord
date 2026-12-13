"use strict";

// @implements s-tlkzzq
// @tested-by #ut-s3rcat
// #im-5bf2bd69
const fvaGateForList = ( aMap, aList, fbRefuses ) => aMap[ aList.sKey ]
  .filter(( aEntry ) => !(
    ( aList.sKey === "vaUnproved" || aList.sKey === "vaNoImplementation" )
    && aEntry.bNotImplemented
  ))
  .filter( fbRefuses )
  .map(( aEntry ) => ({
    nList: aList.nList,
    aPlace: aList.faPlace === undefined ? aEntry : aList.faPlace( aEntry ),
    sLine: "(" + aList.nList + ") " + aList.fsLine( aEntry )
  }));

const fzCompareGate = ( aA, aB ) => (
  aA.nList - aB.nList
  || Number(( aA.aPlace || {}).sPath > ( aB.aPlace || {}).sPath )
  - Number(( aA.aPlace || {}).sPath < ( aB.aPlace || {}).sPath )
  || (( aA.aPlace || {}).nLine || 0 ) - (( aB.aPlace || {}).nLine || 0 )
);

const faValidationPolicy = ({
  fsPlace, fsRegion, fsLineForObsoleteSpec, fvaGateEntry,
  vtListRefusing, vaListFence, fbAlways
}) => {

// @implements s-5558fm
// @tested-by #ut-z5ar1p
// #im-afec48c3
const fvsLineGate = ( aMapTree, vaMapComplete ) => Array.from( new Map(
  vtListRefusing
    .flatMap(( tList ) => fvaGateForList( aMapTree, tList[ 0 ], tList[ 1 ]))
    .concat( vaMapComplete.flatMap(( aMap ) => vaListFence.flatMap(( aList ) => (
      fvaGateForList( aMap, aList, fbAlways )
    ))))
    .map(( aGate ) => [ aGate.sLine, aGate ])
).values())
  .sort( fzCompareGate )
  .map(( aGate ) => aGate.sLine );
// @implements s-0i6dss
// @implements s-aosgdr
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
// #im-2129240b
// @tested-by #it-lhxklu
// @tested-by #ut-elf1gk

const fvsLineStrictGate = ( aMap, aOptions ) => {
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


  return { fvaGateForList, fvsLineGate, fvsLineStrictGate };
};

module.exports = { faValidationPolicy, fvaGateForList };
