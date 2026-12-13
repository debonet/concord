"use strict";

const { fsReasonForAudienceLabels } = require( "../scripts/spec-map-index.js" );

// @proves s-johg6m
/* {#ut-52ddkx} */ test( "audience labels reject empty, malformed, and duplicate labels", () => {
  expect( fsReasonForAudienceLabels([ "fixer", "architect" ])).toBe( null );
  expect( fsReasonForAudienceLabels([ "fixer-2", "v3" ])).toBe( null );
  expect( fsReasonForAudienceLabels([ "fixer", "" ])).toBe(
    "audience list holds an empty label"
  );
  expect( fsReasonForAudienceLabels([ "Fixer" ])).toBe(
    "audience list holds a label in another form"
  );
  expect( fsReasonForAudienceLabels([ "fixer_name" ])).toBe(
    "audience list holds a label in another form"
  );
  expect( fsReasonForAudienceLabels([ "fixer name" ])).toBe(
    "audience list holds a label in another form"
  );
  expect( fsReasonForAudienceLabels([ "fixer", "fixer" ])).toBe(
    "audience list names a label twice"
  );
});
