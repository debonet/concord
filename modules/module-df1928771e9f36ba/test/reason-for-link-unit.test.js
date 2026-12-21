"use strict";

const { faCreateTestProofResolution } = require(
  "../scripts/test-proof-resolution.js"
);

const { faLinkResolved } = faCreateTestProofResolution({
  faParseTest: ( aTest ) => aTest
});
const { fsReasonForLink } = require( "../scripts/test-reference-reason.js" );

// @spec specs/artifact-model.md
// @proves s-dnhtza
// @proves s-i6cch2
// @proves s-lf00bp
// @proves s-vhci8f
// @proves s-xt2qjj
/* {#ut-8s0808} */ test( "resolves a test reference only when it names one statement", () => {
  const aStatement = { sId: "s-abc123", sType: "s" };
  const fReason = ( aLink, vaId = [], vaBody = [] ) => faLinkResolved(
    aLink,
    "test/example.test.js",
    {
      avaMarkerForId: new Map([[ aLink.sId, vaId ]]),
      avaMarkerForBody: new Map([[ aLink.sId.slice( 2 ), vaBody ]])
    }
  ).sReason;

  expect( fReason({
    bWell: true, bGuard: false, sPart: null, sId: aStatement.sId
  }, [ aStatement ])).toBeNull();
  expect( fReason({
    bWell: true, bGuard: false, sPart: null, sId: aStatement.sId
  }, [ aStatement, aStatement ])).toBe( "duplicate id" );
  expect( fReason({
    bWell: true, bGuard: false, sPart: null, sId: "s-missing"
  })).toBe( "no such statement" );

  const aPart = { bWell: false, bGuard: false, sPart: "cli", sId: "s-abc123" };
  expect( fReason( aPart )).toMatch( /part/ );
  expect( fReason({ ...aPart, bGuard: true })).toBe( "malformed" );
  expect( fReason({ ...aPart, sPart: null })).toBe( "malformed" );

  const aGuard = {
    bWell: true, bGuard: true, sPart: null, sId: aStatement.sId
  };
  expect( fReason( aGuard, [ aStatement ])).toBeNull();

  const aInteractive = { sId: "i-abc123", sType: "i" };
  expect( fReason({
    bWell: true, bGuard: false, sPart: null, sId: aInteractive.sId
  }, [ aInteractive ])).toMatch( /which no test proves/ );

  const aRetyped = { sId: "m-abc123", sType: "m" };
  expect( fReason({
    bWell: true, bGuard: false, sPart: null, sId: "s-abc123"
  }, [], [ aRetyped ])).toMatch( /retyped: now m-abc123/ );
});

// @proves s-c0f8db
/* {#ut-7d4wq2} */ test( "rejects hash-qualified statement references after the migration cutoff", () => {
  jest.useFakeTimers().setSystemTime( new Date( "2027-03-12T00:00:00Z" ));
  try{
    const aStatement = { sId: "s-abc123", sType: "s" };
    const sReason = fsReasonForLink({
      bWell: true, bGuard: false, sPart: null,
      sId: "s-abc123", sHash: "1234567"
    }, { avaMarkerForId: new Map([[ "s-abc123", [ aStatement ] ]]) });
    expect( sReason ).toMatch( /no longer supported/ );
  }
  finally{
    jest.useRealTimers();
  }
});
