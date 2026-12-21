// @spec modules/module-df1928771e9f36ba/specs/implementation-region-index.md

"use strict";

const { fvaRegionScope } = require(
  "../scripts/implementation-region-index.js"
);

// @proves s-01nsp8
// @proves s-7tlfzo
// @proves s-0hg5qn
// @proves s-coib03
// @proves s-5pv92m
/* {#ut-w6c4aj} */ test( "keeps a shebang and implementation identity inside the header group", () => {
  const sText = [
    "#!/usr/bin/env node",
    "// @implements s-a@hash",
    "// #im-12345678",
    "// @tested-by #ut-abc123",
    "const value = 1;",
    ""
  ].join( "\n" );
  const vaRef = [
    { sKind: "implements", nLine: 2 },
    { sKind: "tested-by", nLine: 4 }
  ];

  expect( fvaRegionScope( vaRef, sText, true )).toMatchObject([
    { nSourceStartLine: 1, nSourceEndLine: 6, bFileWide: true },
    { nSourceStartLine: 1, nSourceEndLine: 6, bFileWide: true }
  ]);
});

// @proves s-p3w9kd
// @proves s-a6c2vz
/* {#ut-q7m4xp} */ test( "header separators leave following links body-scoped", () => {
  const sText = [
    "// @implements s-header@1234567",
    "// #im-11111111",
    "// @------",
    "// @implements s-first@1234567",
    "// #im-22222222",
    "foo();",
    ""
  ].join( "\n" );
  const vaRef = [
    { sKind: "implements", nLine: 1 },
    { sKind: "implements", nLine: 4 }
  ];

  expect( fvaRegionScope( vaRef, sText, true )).toMatchObject([
    { nSourceStartLine: 1, nSourceEndLine: 7, bFileWide: true },
    { nSourceStartLine: 6, nSourceEndLine: 7, bFileWide: false }
  ]);
});

// @proves s-5pv92m
/* {#ut-9m2q7x} */ test( "a directive group owns consecutive indented link directives", () => {
  const sText = [
    "// @implements s-first1",
    "// @tested-by #ut-one01",
    "// @tested-by #ut-two02",
    "first();",
    ""
  ].join( "\n" );
  const vaRef = [
    { sKind: "implements", nLine: 1, nIndent: 0 },
    { sKind: "tested-by", nLine: 2, nIndent: 0 },
    { sKind: "tested-by", nLine: 3, nIndent: 0 }
  ];
  expect( fvaRegionScope( vaRef, sText )).toMatchObject([
    { nSourceStartLine: 4, nSourceEndLine: 5 },
    { nSourceStartLine: 4, nSourceEndLine: 5 },
    { nSourceStartLine: 4, nSourceEndLine: 5 }
  ]);

  const vaImplementationRef = [ vaRef[ 0 ] ];
  expect( fvaRegionScope( vaImplementationRef, sText, false, vaRef ))
    .toMatchObject([
      { nSourceStartLine: 4, nSourceEndLine: 5 }
    ]);
});

// @proves s-fbqdbv
// @proves s-8c68b8
// @proves s-lm68rf
// @proves s-9ho983
// @proves s-obz7rg
// @proves s-44d684
// @proves s-kp5s9z
// @proves s-cs9i6p
// @proves s-5qkgm9
// @proves s-k6laav
// @proves s-5pv92m
/* {#ut-w41tcv} */ test( "scopes nested link groups independently by indentation", () => {
  const sText = [
    "function f() {",
    "// @link outer",
    "const outer = 1;",
    "  // @link nested",
    "  const nested = 2;",
    "// @link replacement",
    "const replacement = 3;",
    "}"
  ].join( "\n" );
  const vaRef = [
    { sKind: "tested-by", nLine: 2, sId: "ut-outer" },
    { sKind: "tested-by", nLine: 4, sId: "ut-nested" },
    { sKind: "tested-by", nLine: 6, sId: "ut-outer" }
  ];

  expect( fvaRegionScope( vaRef, sText )).toMatchObject([
    { nSourceStartLine: 3, nSourceEndLine: 6, bFileWide: false },
    { nSourceStartLine: 5, nSourceEndLine: 6, bFileWide: false },
    { nSourceStartLine: 7, nSourceEndLine: 9, bFileWide: false }
  ]);

  [ "proves", "guards", "checks" ].forEach(( sKind ) => {
    const vaByKind = vaRef.map(( aRef ) => ({ ...aRef, sKind }));
    expect( fvaRegionScope( vaByKind, sText ).map(( aRef ) => [
      aRef.nSourceStartLine, aRef.nSourceEndLine
    ])).toEqual([ [ 3, 6 ], [ 5, 6 ], [ 7, 9 ] ]);
  });

  const sIdentityText = [
    "const before = true;",
    "// @implements s-first1",
    "// @tested-by #ut-abc123",
    "// #im-12345678",
    "const owned = true;",
    "// @implements s-next01",
    "const after = true;"
  ].join( "\n" );
  const vaIdentityRef = [
    { sKind: "implements", nLine: 2 },
    { sKind: "tested-by", nLine: 3 },
    { sKind: "implements", nLine: 6 }
  ];
  expect( fvaRegionScope( vaIdentityRef, sIdentityText )).toMatchObject([
    { nSourceStartLine: 5, nSourceEndLine: 6 },
    { nSourceStartLine: 5, nSourceEndLine: 6 },
    { nSourceStartLine: 7, nSourceEndLine: 8 }
  ]);
});

// @proves s-3m6dwj
// @proves s-lgrhug
// @proves s-5pv92m
// @proves s-m544u1
/* {#ut-2vicrm} */ test( "assigns checks only to the body region that owns each reference", () => {
  const sText = [
    "const setup = true;",
    "// @checks i-first@1234567",
    "checkFirst();",
    "  // @checks i-second@abcdef0",
    "  checkSecond();",
    "// @checks i-third@7654321",
    "checkThird();",
    ""
  ].join( "\n" );
  const vaRef = [
    { sKind: "checks", nLine: 2, sId: "i-first" },
    { sKind: "checks", nLine: 4, sId: "i-second" },
    { sKind: "checks", nLine: 6, sId: "i-third" }
  ];

  expect( fvaRegionScope( vaRef, sText )).toMatchObject([
    { nSourceStartLine: 3, nSourceEndLine: 6, bFileWide: false },
    { nSourceStartLine: 5, nSourceEndLine: 6, bFileWide: false },
    { nSourceStartLine: 7, nSourceEndLine: 8, bFileWide: false }
  ]);

  const sHeaderText = "#!/usr/bin/env node\n"
    + "// @checks i-header@1234567\nconst value = 1;\n";
  expect( fvaRegionScope([
    { sKind: "checks", nLine: 2, sId: "i-header" }
  ], sHeaderText, true )).toMatchObject([{
    nSourceStartLine: 1, nSourceEndLine: 4, bFileWide: true
  }]);
});
