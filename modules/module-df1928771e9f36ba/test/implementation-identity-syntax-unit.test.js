"use strict";

const { faImplementationIdentityLine } = require(
  "../scripts/implementation-identity-syntax.js"
);

// @spec modules/module-df1928771e9f36ba/specs/implementation-identity-syntax.md
// @proves s-83jz6m
/* {#ut-61cifn} */ test( "parses recognized comment and sidecar identity markers", () => {
  expect( faImplementationIdentityLine( "  // #im-1234abcd" )).toEqual({
    sId: "1234abcd", bPlaceholder: false, bMalformed: false, nIndent: 2
  });
  expect( faImplementationIdentityLine( "\t/* #im-abcdef12 */" )).toEqual({
    sId: "abcdef12", bPlaceholder: false, bMalformed: false, nIndent: 8
  });
  expect( faImplementationIdentityLine( "<!-- #im-87654321 -->" ))
    .toMatchObject({ sId: "87654321", bMalformed: false });
  expect( faImplementationIdentityLine( "# #im-aaaaaaaa" ))
    .toMatchObject({ sId: "aaaaaaaa", bMalformed: false });

  expect( faImplementationIdentityLine( "#im-bbbbbbbb" )).toBeNull();
  expect( faImplementationIdentityLine( "#im-bbbbbbbb", true ))
    .toMatchObject({ sId: "bbbbbbbb", bMalformed: false });
  expect( faImplementationIdentityLine( "// a note #im-1234abcd" ))
    .toBeNull();
  expect( faImplementationIdentityLine( "// #im-?" )).toMatchObject({
    sId: null, bPlaceholder: true, bMalformed: false
  });
  expect( faImplementationIdentityLine( "// #im-not-valid" ))
    .toMatchObject({ sId: null, bPlaceholder: false, bMalformed: true });
});
