"use strict";

// @implements s-otgk79
// @implements s-kixod1
// @implements s-7wpvln
// @tested-by #ut-9x3vwd
// #im-486c533b
const fvaOverlapRelation = ( aTestUnits, aGroups ) => (
  aTestUnits.flatMap(( aTestUnit ) => aGroups
    .filter(( aGroup ) => (
      aGroup.nRegionStart < aTestUnit.nEnd
      && aGroup.nRegionEnd > aTestUnit.nStart
    ))
    .map(( aGroup ) => ({ aTestUnit, aGroup })))
);

const faTestSourceRelations = ({
  aTestUnits, aProofGroups, aTestImplementationGroups
}) => ({
  vaTestProofRelation: fvaOverlapRelation( aTestUnits, aProofGroups ),
  vaTestImplementationRelation: fvaOverlapRelation(
    aTestUnits, aTestImplementationGroups
  )
});

module.exports = { faTestSourceRelations };
