"use strict";

const { aListNoImplementation } = require( "../../../test/diagnostic-test-api.js" );

// @proves s-es3q0i
// @proves s-i6rjuw
/* {#ut-av6khh} */ test( "missing-implementation list maps list 31 to its statement findings", () => {
  const aMarker = {
    sPath: "specs/example.md", nLine: 14, sId: "s-missing",
    sText: "An obligation without an implementation."
  };
  const aEntry = { aMarker };

  expect( aListNoImplementation.nList ).toBe( 31 );
  expect( aListNoImplementation.sKey ).toBe( "vaNoImplementation" );
  expect( aListNoImplementation.bComplete ).toBe( true );
  expect( aListNoImplementation.fsLine( aMarker )).toBe(
    "specs/example.md:14  s-missing"
  );
  expect( aListNoImplementation.fsLine({
    ...aMarker, sId: "s-pending", bNotImplemented: true
  })).toBe( "specs/example.md:14  s-pending  not-yet-implemented" );
  expect( aListNoImplementation.faPlace( aEntry )).toBe( aMarker );
});
