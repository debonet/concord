"use strict";

const { faLineForId } = require( "../scripts/artifact-target-resolution.js" );

// @spec modules/concord-core/specs/artifact-target-resolution.md
// @proves s-udgvnc
// @proves s-rmpj20
// @proves s-bnd062
/* {#ut-4ogzfr} */ test( "lookup distinguishes exact ids from one retyped marker", () => {
  const aSpecMarker = { sId: "s-abc123", sText: "A specification." };
  const aMotiveMarker = { sId: "m-abc123", sText: "A motive." };
  const aIndex = {
    avaMarkerForId: new Map([[ "s-abc123", [ aSpecMarker ] ]]),
    avaMarkerForBody: new Map([[ "abc123", [ aMotiveMarker ] ]])
  };

  expect( faLineForId( aIndex, "s-abc123" )).toEqual({
    aLine: aSpecMarker,
    cPlace: 1,
    sIdRetyped: null,
    aNamed: aMotiveMarker
  });
  expect( faLineForId({
    avaMarkerForId: new Map(),
    avaMarkerForBody: new Map([[ "abc123", [ aMotiveMarker ] ]])
  }, "s-abc123" )).toEqual({
    aLine: null,
    cPlace: 0,
    sIdRetyped: "m-abc123",
    aNamed: aMotiveMarker
  });
  expect( faLineForId({
    avaMarkerForId: new Map([[ "s-abc123", [ aSpecMarker, aSpecMarker ] ]]),
    avaMarkerForBody: new Map()
  }, "s-abc123" )).toEqual({
    aLine: null,
    cPlace: 2,
    sIdRetyped: null,
    aNamed: null
  });
  expect( faLineForId({
    avaMarkerForId: new Map(),
    avaMarkerForBody: new Map()
  }, "s-missing" )).toEqual({
    aLine: null,
    cPlace: 0,
    sIdRetyped: null,
    aNamed: null
  });
});
