"use strict";

const { fasTagInventory, faGeneratedOutput } = require(
  "../scripts/generated-output-exclusion.js"
);

// @proves s-n4r8v1
// @proves s-6b1d9f
/* {#ut-g0nllg} */ test( "compares copied Concord marker and relationship tags as a sorted inventory", () => {
  expect( fasTagInventory(
    "{#s-a1b2c3 <m-d4e5f6} statement\n"
      + "// @implements s-a1b2c3\n"
      + "// @tested-by #ut-z9y8x7\n"
      + "// #im-abc123\n"
  )).toEqual([
    "#im-abc123", "#m-d4e5f6", "#s-a1b2c3",
    "@implements s-a1b2c3", "@tested-by ut-z9y8x7"
  ]);
});

// @proves s-j9w4c2
// @proves s-k6b2p8
// @proves s-5a7c2e
/* {#ut-2zoygl} */ test( "recognizes generated comments and excludes only one output whose source tags match", () => {
  const sSource = "// @implements s-a1b2c3\n// #im-abc123\n";
  const fsTextAt = jest.fn(( sPath ) => (
    sPath === "modules/core/source.js" ? sSource : null
  ));
  const aValid = faGeneratedOutput(
    "site/generated.js",
    "// @concord-generated-from modules/core/source.js\n" + sSource,
    fsTextAt
  );

  expect( aValid.source_path ).toBe( "modules/core/source.js" );
  expect( aValid.marker_lines ).toEqual([ 1 ]);
  expect( aValid.tags_match ).toBe( true );
  expect( aValid.bExcludeFromIndexes ).toBe( true );
  expect( fsTextAt ).toHaveBeenCalledWith( "modules/core/source.js" );

  const aMismatch = faGeneratedOutput(
    "site/generated.js",
    "<!-- @concord-generated-from modules/core/source.js -->\n"
      + "// @implements s-different\n",
    fsTextAt
  );
  expect( aMismatch.tags_match ).toBe( false );
  expect( aMismatch.bExcludeFromIndexes ).toBe( false );

  const aMissing = faGeneratedOutput(
    "site/generated.js",
    "# @concord-generated-from modules/missing.js\n",
    fsTextAt
  );
  expect( aMissing.source_path ).toBe( "modules/missing.js" );
  expect( aMissing.tags_match ).toBe( false );
  expect( aMissing.bExcludeFromIndexes ).toBe( false );

  const aDuplicate = faGeneratedOutput(
    "site/generated.js",
    "// @concord-generated-from modules/core/source.js\n"
      + "// @concord-generated-from modules/core/source.js\n"
      + sSource,
    fsTextAt
  );
  expect( aDuplicate.bExcludeFromIndexes ).toBe( false );
});
