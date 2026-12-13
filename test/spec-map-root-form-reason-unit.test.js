"use strict";

const { fsReasonForForm } = require( "../scripts/spec-map-index.js" );

// @proves s-6or7az
// @proves s-l2muht
/* {#ut-1fgzjl} */ test( "accepts root-list entries in the defined form", () => {
  expect( fsReasonForForm([ "arch" ])).toBeNull();
  expect( fsReasonForForm([ "s-abc123" ])).toBeNull();
  expect( fsReasonForForm([ "s-abc123@e9133ce" ])).toBeNull();
  expect( fsReasonForForm([ "s-?root" ])).toBeNull();
  expect( fsReasonForForm([ "arch", "s-abc123" ])).toBeNull();
  expect( fsReasonForForm([ "s-abc123", "arch" ])).toBeNull();
  expect( fsReasonForForm([ "arch", "arch" ])).toBe( "arch written twice" );
  expect( fsReasonForForm([ "not a reference" ])).toBe( "not a root list" );
});
