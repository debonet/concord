"use strict";

const { fsReasonForForm } = require( "../scripts/specification-roots.js" );

// @proves s-8f2n5x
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
