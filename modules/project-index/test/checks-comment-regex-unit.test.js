"use strict";

const { aFormChecks } = require(
  "../scripts/implementation-directive-syntax.js"
);

// @proves s-a5z7k9
// @proves s-5un01z
/* {#ut-xh04dj} */ test( "JavaScript check directives use exact comment syntax", () => {
  const sLine = "$$$CONCORD$$$ @checks i-abc123@abcdef1";
  const sBlock = "/* @checks i-abc123@abcdef1 */";

  expect( aFormChecks.reText.test( "@checks i-abc123@abcdef1" )).toBe( true );
  expect( aFormChecks.reLine.test( sLine )).toBe( true );
  expect( aFormChecks.reLoose.test( "@checks i-abc123@abcdef1" )).toBe( true );
  expect( Array.from( aFormChecks.reLoose.exec( "@checks i-abc123@abcdef1" )))
    .toEqual([ "@checks i-abc123@abcdef1", "i-abc123", "abcdef1" ]);

  [
    "$$$CONCORD$$$ @checks",
    "/* @checks i-abc123@abcdef1 */",
    "$$$CONCORD$$$ @checks i-abc123@abcdef1 trailing",
    "$$$CONCORD$$$ @checks i-ABC123@abcdef1",
    "$$$CONCORD$$$ @checks i-abc123@abcdef1 extra"
  ].forEach(( sText ) => expect( aFormChecks.reLine.test( sText )).toBe( false ));
  expect( aFormChecks.reLoose.test( "$$$CONCORD$$$ @checks" )).toBe( false );
  expect( aFormChecks.reText.test( "@tested-by #ut-abc123" )).toBe( false );
  expect( aFormChecks.reLine.test( sBlock )).toBe( false );
});

// @proves s-c7n91p
// @proves s-a5z7k9
/* {#ut-tfdbmj} */ test( "the checks directive form exports its declared fields", () => {
  expect( Object.keys( aFormChecks ).sort() ).toEqual([
    "bGuard", "reLine", "reLoose", "reText"
  ]);
  expect( aFormChecks.bGuard ).toBe( false );
  expect( aFormChecks.reText.test( "@checks i-abc123@abcdef1" ))
    .toBe( true );
  expect( aFormChecks.reLine.test( "$$$CONCORD$$$ @checks i-abc123@abcdef1" ))
    .toBe( true );
  expect( aFormChecks.reLoose.test( "@checks i-abc123@abcdef1" ))
    .toBe( true );
});
