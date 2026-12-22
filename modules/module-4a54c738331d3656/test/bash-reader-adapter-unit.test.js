"use strict";

const fCreate = require( "../scripts/languages/bash.js" );
const { fsCodeNormal } = require(
  "../../module-df1928771e9f36ba/project-index/scripts/code-text-normalization.js"
);

// @proves s-k9xdwy
// @proves s-xp3ei7
/* {#ut-qp5eul} */ test( "Bash reader declares its language and supported suffixes", () => {
  const aReader = fCreate({});

  expect( aReader.sName ).toBe( "bash" );
  expect( aReader.vsExtension ).toEqual([ ".sh", ".bash" ]);
  expect( aReader.vsTestSuffix ).toEqual([ "sh", "bash" ]);
  expect( aReader.fbRequiresExecutable ).toBe( true );
});

// @proves s-wqmdfn
/* {#ut-sha7h2} */ test( "Bash test paths match each documented filename pattern", () => {
  const aReader = fCreate({});

  for( const sPath of [
    "test/first.test.sh",
    "test/second.test.bash",
    "test/test_third.sh",
    "test/fourth_test.sh",
    "test/run_tests.sh"
  ]){
    expect( aReader.fbIsTestPath( sPath )).toBe( true );
  }
  for( const sPath of [
    "test/first.test.js",
    "test/test_second.bash",
    "test/run-tests.sh"
  ]){
    expect( aReader.fbIsTestPath( sPath )).toBe( false );
  }
});

// @proves s-k3nfhj
/* {#ut-ph590x} */ test( "Bash reader accepts its declared source suffixes", () => {
  const aReader = fCreate({});

  expect( aReader.fbCanReadPath( "src/tool.sh", "" )).toBe( true );
  expect( aReader.fbCanReadPath( "src/tool.bash", "" )).toBe( true );
  expect( aReader.fbCanReadPath( "src/tool.js", "" )).toBe( false );
});

// @proves s-g76ukd
// @proves s-ytxfg0
/* {#ut-t4tkhf} */ test( "Bash normalizer classifies shell comments and literals", () => {
  const fReader = fCreate({ fsCodeNormal });
  const sText = [
    "echo 'literal # kept' # trailing comment",
    "# whole-line comment",
    "printf '%s' done"
  ].join( "\n" );

  const sNormalized = fReader.fsNormal( "src/tool.sh", sText );

  expect( sNormalized ).toContain( "'literal # kept'" );
  expect( sNormalized ).toContain( "printf'%s'done" );
  expect( sNormalized ).not.toContain( "trailing comment" );
  expect( sNormalized ).not.toContain( "whole-line comment" );
});
