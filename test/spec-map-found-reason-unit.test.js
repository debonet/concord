// @spec specs/spec-map.md
"use strict";

const { fsReasonForFound } = require( "../scripts/spec-map-index.js" );

// @proves s-mijuu3
/* {#ut-kq4rdb} */ test( "distinguishes missing, duplicate, retyped, and unique ids", () => {
  expect( fsReasonForFound({
    cPlace: 0, sIdRetyped: null, aLine: null
  }, "no such id", "duplicate id" )).toBe( "no such id" );

  expect( fsReasonForFound({
    cPlace: 2, sIdRetyped: null, aLine: null
  }, "no such id", "duplicate id" )).toBe( "duplicate id" );
  expect( fsReasonForFound({
    cPlace: 2, sIdRetyped: "s-abc123", aLine: null
  }, "no such id", "duplicate id" )).toBe( "duplicate id" );

  expect( fsReasonForFound({
    cPlace: 0, sIdRetyped: "m-abc123", aLine: null
  }, "no such id", "duplicate id" )).toMatch( /^retyped: now m-abc123/ );

  expect( fsReasonForFound({
    cPlace: 1, sIdRetyped: null, aLine: { sId: "s-abc123" }
  }, "no such id", "duplicate id" )).toBeNull();
});
