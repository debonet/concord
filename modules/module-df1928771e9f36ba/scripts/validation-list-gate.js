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

// @implements s-5558fm
// @implements s-omuiw4
// @tested-by #ut-z5ar1p
// #im-afec48c3
const fvsLineGate = ({
  vtListRefusing, vaListFence, fbAlways
}) => ( aMapTree, vaMapComplete ) => Array.from( new Map(
  vtListRefusing
    .flatMap(( tList ) => fvaGateForList( aMapTree, tList[ 0 ], tList[ 1 ]))
    .concat( vaMapComplete.flatMap(( aMap ) => vaListFence.flatMap(( aList ) => (
      fvaGateForList( aMap, aList, fbAlways )
    ))))
    .map(( aGate ) => [ aGate.sLine, aGate ])
).values())
  .sort( fzCompareGate )
  .map(( aGate ) => aGate.sLine );

module.exports = { fvaGateForList, fvsLineGate };
