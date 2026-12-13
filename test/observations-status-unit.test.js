"use strict";

const { fsStatusForHold } = require(
  "../scripts/spec-map-observations.js"
);

// @proves s-h8n2vf
/* {#ut-0kzpur} */ test( "observation status distinguishes placeholders, open, retirable, and pending entries", () => {
  expect( fsStatusForHold({ bPlaceholder: true, bTargets: true }, [ {} ]))
    .toBe( "placeholder" );
  expect( fsStatusForHold({ bPlaceholder: false, bTargets: false }, [ {} ]))
    .toBe( "open" );
  expect( fsStatusForHold({ bPlaceholder: false, bTargets: true }, []))
    .toBe( "retirable" );
  expect( fsStatusForHold({ bPlaceholder: false, bTargets: true }, [ {} ]))
    .toBe( "pending" );
});

// @proves s-h8n2vf
/* {#ut-9w2ifn} */ test( "entry status aggregates target holds and citation count", () => {
  const { faStatusForEntry } = require(
    "../scripts/spec-map-observations.js"
  );
  const fTarget = ({ sType = "s", sStamp = null } = {}) => ({
    sId: "s-abc123",
    sType,
    sStamp,
    aMarker: { sHash: "abcdef1" }
  });
  const fEntry = ( aOverrides = {}) => ({
    sId: "o-abc123",
    bPlaceholder: false,
    bTargets: true,
    vaTarget: [ fTarget( "abcdef1" )],
    ...aOverrides
  });
  const vaCase = [
    [ "placeholder", fEntry({ bPlaceholder: true }), true, "placeholder" ],
    [ "open", fEntry({ bTargets: false, vaTarget: [] }), true, "open" ],
    [ "retirable statement", fEntry(), true, "retirable" ],
    [ "current passed check", fEntry({
      vaTarget: [ fTarget({ sType: "i", sStamp: "abcdef1" })]
    }), true, "retirable" ],
    [ "unstamped check", fEntry({
      vaTarget: [ fTarget({ sType: "i" })]
    }), true, "pending" ],
    [ "stale check", fEntry({
      vaTarget: [ fTarget({ sType: "i", sStamp: "0000000" })]
    }), true, "pending" ],
    [ "unsatisfied target", fEntry(), false, "pending" ]
  ];

  vaCase.forEach(([ sName, aEntry, bSatisfied, sStatus ]) => {
    const aResult = faStatusForEntry(
      aEntry, [{ sId: "o-abc123", bRules: false }], {
        fbSatisfied: () => bSatisfied
      }
    );
    expect( aResult.sStatus ).toBe( sStatus );
    expect( aResult.cCited ).toBe( 1 );
    if( sName === "unsatisfied target" ){
      expect( aResult.vaHold ).toEqual([
        { sId: "s-abc123", vsWhy: [ "unproved" ] }
      ]);
    }
  });
});
