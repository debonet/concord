"use strict";

const { fvaGateForList } = require( "../scripts/validation-policy.js" );
const { aListUnproved, aListNoImplementation } = require(
  "../../../test/diagnostic-test-api.js"
);

// @proves s-tlkzzq
/* {#ut-s3rcat} */ test( "emits only refusing entries and omits not-yet-implemented entries", () => {
  const aSelected = { sText: "missing target", bRefuses: true };
  const aPassing = { sText: "accepted target", bRefuses: false };
  const aList = {
    nList: 8,
    sKey: "vaBad",
    fsLine: ( aEntry ) => aEntry.sText
  };

  expect( fvaGateForList(
    { vaBad: [ aSelected, aPassing ] }, aList, ( aEntry ) => aEntry.bRefuses
  )).toEqual([
    { nList: 8, aPlace: aSelected, sLine: "(8) missing target" }
  ]);

  const aImplemented = {
    bNotImplemented: false,
    sId: "s-implemented",
    sPath: "specs/example.md",
    nLine: 2,
    aMarker: {
      bNotImplemented: false,
      sId: "s-implemented",
      sPath: "specs/example.md",
      nLine: 2
    }
  };
  const aPending = {
    ...aImplemented,
    bNotImplemented: true,
    sId: "s-pending",
    aMarker: { ...aImplemented.aMarker, bNotImplemented: true, sId: "s-pending" }
  };
  [ aListUnproved, aListNoImplementation ].forEach(( aPendingList ) => {
    const vaGate = fvaGateForList(
      { [ aPendingList.sKey ]: [ aImplemented, aPending ] },
      aPendingList,
      () => true
    );

    expect( vaGate ).toHaveLength( 1 );
    expect( vaGate[ 0 ].aPlace ).toEqual(
      aPendingList === aListNoImplementation ? aImplemented.aMarker : aImplemented
    );
    expect( vaGate[ 0 ].sLine ).toContain( "s-implemented" );
  });
});
