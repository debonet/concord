"use strict";

const { fvaIdentityForCall } = require(
  "../scripts/test-identity-for-call.js"
);

const faCall = ( aOverride = {}) => ({
  sKind: "test",
  nLine: 4,
  nIdentityLine: 4,
  nStart: 20,
  nEnd: 50,
  ...aOverride
});

const faMarker = ( aOverride = {}) => ({
  nLine: 4,
  nStart: 10,
  bSide: false,
  ...aOverride
});

const faTest = ( vaCall, vaTestIdentity ) => ({
  sPath: "test/identity.test.js",
  sText: " ".repeat( 100 ),
  vaCall, vaTestIdentity,
  vaLink: [], vaGuard: [], vaImplements: []
});

// @proves s-ai27le
// @proves s-pg0vpb
/* {#ut-oym2kl} */ test( "test identity markers associate only with their declared call position", () => {
  const aCall = faCall();
  const aBefore = faMarker({ nStart: 5 });
  const aAfterInsideCall = faMarker({ nStart: 49 });
  const aWrongLine = faMarker({ nLine: 5 });
  const aTestInput = faTest(
    [ aCall ], [ aBefore, aAfterInsideCall, aWrongLine ]
  );
  expect( fvaIdentityForCall( aTestInput, aCall )).toEqual([
    aBefore, aAfterInsideCall
  ]);
  expect( fvaIdentityForCall( aTestInput, faCall({ sKind: "call" }))).toEqual([]);

  const aFallbackCall = faCall({ nIdentityLine: undefined, nLine: 7 });
  const aFallbackMarker = faMarker({ nLine: 8 });
  expect( fvaIdentityForCall(
    faTest([ aFallbackCall ], [ aFallbackMarker ]), aFallbackCall
  )).toEqual([ aFallbackMarker ]);

  const aFirst = faCall({ nStart: 10, nEnd: 30 });
  const aSecond = faCall({ nStart: 40, nEnd: 60 });
  const aBetween = faMarker({ nStart: 35 });
  const aSameLine = faTest([ aFirst, aSecond ], [ aBetween ]);
  expect( fvaIdentityForCall( aSameLine, aFirst )).toEqual([]);
  expect( fvaIdentityForCall( aSameLine, aSecond )).toEqual([ aBetween ]);

  const aInlineCall = faCall({ nStart: 10, nEnd: 20,
    nIdentityLine: 4, nInlineIdentityLine: 5 });
  const aInlineMarker = faMarker({ nLine: 5, nStart: 80 });
  expect( fvaIdentityForCall(
    faTest([ aInlineCall ], [ aInlineMarker ]), aInlineCall
  )).toEqual([ aInlineMarker ]);

  const aEarlierMarker = faMarker({ nStart: 5 });
  const aInterveningCall = faCall({ nStart: 20, nEnd: 30 });
  const aLaterCall = faCall({ nStart: 40, nEnd: 60 });
  expect( fvaIdentityForCall(
    faTest([ aInterveningCall, aLaterCall ], [ aEarlierMarker ]), aLaterCall
  )).toEqual([]);

  const aSideCall = faCall({ nLine: 5, nIdentityLine: 6 });
  const aBeforeLine = faMarker({ nLine: 5, nStart: -1, bSide: true });
  const aOnLine = faMarker({ nLine: 6, nStart: -1, bSide: true });
  const aSideWrongLine = faMarker({ nLine: 4, nStart: -1, bSide: true });
  expect( fvaIdentityForCall(
    faTest([ aSideCall ], [ aBeforeLine, aOnLine, aSideWrongLine ]), aSideCall
  )).toEqual([ aBeforeLine, aOnLine ]);
});
