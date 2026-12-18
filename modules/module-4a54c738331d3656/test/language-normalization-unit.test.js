"use strict";

const { faCreateLanguageRegistry } = require(
  "../scripts/language-registry.js"
);

// @proves s-88af36
/* {#ut-dryuhw} */ test( "normalizes a file with its language reader or the generic fallback", () => {
  const fsNormal = jest.fn(( sText ) => `generic:${sText}`);
  const fsCodeNormal = jest.fn(( sText ) => `code:${sText}`);
  const aRegistry = faCreateLanguageRegistry({
    ftCommentAt: () => [ 0, "// note", " note" ],
    fsNormal,
    fsCodeNormal
  });

  expect( aRegistry.fsNormalForFile( "src/file.js", "const x = 1;" ))
    .toBe( "code:const x = 1;" );
  expect( aRegistry.fsNormalForFile( "data/file.unknown", " A  B " ))
    .toBe( "generic: A  B " );
  expect( fsNormal ).toHaveBeenCalledWith( " A  B " );
  expect( fsCodeNormal ).toHaveBeenCalled();
});
