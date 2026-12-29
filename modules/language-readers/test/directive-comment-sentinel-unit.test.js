"use strict";

// @proves s-pyfix3
/* {#ut-psen1t} */ test( "the directive sentinel and its pattern are stable parser tokens", () => {
  const { sDirectiveSentinel, sDirectiveSentinelPattern } = require(
    "../scripts/directive-comment-sentinel.js"
  );
  expect( sDirectiveSentinel ).toBe( "$$$CONCORD$$$" );
  expect( new RegExp( `^${sDirectiveSentinelPattern}$` ).test( sDirectiveSentinel ))
    .toBe( true );
});

// @proves s-pyfix3
/* {#ut-pse2nt} */ test( "recognized comment openers become one parser-only token", () => {
  const { fsDirectiveLine } = require( "../scripts/directive-comment-sentinel.js" );
  expect( fsDirectiveLine( "  # @proves s-abc123", 2 )).toBe(
    "  $$$CONCORD$$$ @proves s-abc123"
  );
  expect( fsDirectiveLine( "// @spec specs/a.md", 0 )).toBe(
    "$$$CONCORD$$$ @spec specs/a.md"
  );
  expect( fsDirectiveLine( "/* @implements s-abc123 */", 0 )).toBe(
    "$$$CONCORD$$$ @implements s-abc123"
  );
  expect( fsDirectiveLine( "<!-- @follows g-abc123 -->", 0 )).toBe(
    "$$$CONCORD$$$ @follows g-abc123"
  );
  expect( fsDirectiveLine( "// ordinary comment", 0 )).toBe(
    "$$$CONCORD$$$ ordinary comment"
  );
  expect( fsDirectiveLine( "# explanation @proves s-abc123", 0 )).toBe(
    "$$$CONCORD$$$ explanation @proves s-abc123"
  );
});
