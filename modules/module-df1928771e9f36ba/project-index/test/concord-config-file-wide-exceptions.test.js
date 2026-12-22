"use strict";

const { faConfigForText } = require( "../scripts/concord-config.js" );
const { fsConcordJson } = require( "../../../../test/concord-fixture.js" );

// @spec specs/concord-process.md
// @proves s-p0hy2x
// @proves s-z5kxid
/* {#ut-wz99wo} */ test.each([
  [ "wildcard paths", "site/*" ],
  [ "absolute paths", "/outside/CNAME" ],
  [ "parent paths", "../outside/CNAME" ],
  [ "embedded parent segments", "site/../CNAME" ],
  [ "backslash paths", "site\\CNAME" ]
])( "file-wide exceptions reject %s", ( _sCase, sPath ) => {
  const aRead = faConfigForText( fsConcordJson({
    file_wide_relationship_exceptions: [ sPath ]
  }));
  expect( aRead.aConfig ).toBeNull();
  expect( aRead.sProblem ).toContain( "file_wide_relationship_exceptions" );
});

// @proves s-od2axj
/* {#ut-lc95mr} */ test.each([
  [ "an absent setting", undefined, null ],
  [ "an empty array", [], "is not a non-empty array" ],
  [ "a non-array value", "site/CNAME", "is not a non-empty array" ],
  [ "a non-empty array", [ "site/CNAME" ], null ]
])( "file-wide exceptions handle %s", ( _sCase, vSetting, sProblem ) => {
  const aRead = faConfigForText( fsConcordJson(
    vSetting === undefined ? {} : { file_wide_relationship_exceptions: vSetting }
  ));
  if( sProblem === null ){
    expect( aRead.sProblem ).toBeNull();
  } else {
    expect( aRead.aConfig ).toBeNull();
    expect( aRead.sProblem ).toContain( sProblem );
  }
});
