"use strict";

const fTypeScript = require( "../scripts/languages/typescript.js" );

// @spec specs/concord-process.md
// @proves s-ofl0ov
// @proves s-mnq4ul
/* {#ut-rp50cg} */ test( "TypeScript normalization erases type syntax and preserves runtime expressions", () => {
  const sText = [
    'import type { Input } from "./input";',
    "interface User { id: number; }",
    "type UserId = string;",
    "declare function loadUser( id: UserId ): User;",
    "const amount: number = 1;",
    "const erased = amount as number;",
    "const checked = amount satisfies number;",
    "const asserted = <number>amount;",
    "const nonNull = amount!;",
    "const generic = loadUser<User>;",
    'import type TypeOnly = require("./types");',
    'const runtime = "literal // remains";',
    'export type { User } from "./user";',
    'export { type UserId, loadUser } from "./user";'
  ].join( "\n" );
  const aReading = fTypeScript.faReadingForPath( sText, "src/types.ts" );
  const sNormalized = aReading.sSource.replace( /\s+/g, " " );

  for( const sTypeOnly of [
    "import type", "interface User", "type UserId", "declare function",
    ": number", " as number", " satisfies number", "<number>",
    "amount!", "loadUser<User>", "TypeOnly"
  ]){
    expect( sNormalized ).not.toContain( sTypeOnly );
  }
  expect( sNormalized ).not.toContain( "export type" );
  expect( sNormalized ).not.toContain( "type UserId" );
  expect( sNormalized ).toContain( "loadUser" );
  for( const sRuntime of [
    "const amount", "const erased = amount", "const checked = amount",
    "const asserted = amount", "const nonNull = amount",
    "const generic = loadUser", 'const runtime = "literal // remains"'
  ]){
    expect( sNormalized ).toContain( sRuntime );
  }
  expect( aReading.sSource ).toHaveLength( sText.length );
});
