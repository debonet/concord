"use strict";

const { faArgs, faSnippetForGroup, fsNodeId } = require( "../scripts/tree.js" );

// @proves s-e4hinp
/* {#ut-n7c88y} */ test( "parses help, default, explicit output, and invalid tree arguments", () => {
  expect( faArgs([ "--help" ])).toEqual({ bHelp: true });
  expect( faArgs([])).toEqual({ sOutput: "tmp/concord-tree.html" });
  expect( faArgs([ "--output", "reports/tree.html" ]))
    .toEqual({ sOutput: "reports/tree.html" });
  expect( faArgs([ "--output", " " ])).toBeNull();
  expect( faArgs([ "--output" ])).toBeNull();
  expect( faArgs([ "--output", "tree.html", "extra" ])).toBeNull();
  expect( faArgs([ "--invalid" ])).toBeNull();
});

// @proves s-x5ol0d
/* {#ut-fgysqy} */ test( "creates distinct graph node keys from the artifact type and key", () => {
  expect( fsNodeId( "m", "m-abc123" )).toBe( "m:m-abc123" );
  expect( fsNodeId( "s", "s-abc123" )).toBe( "s:s-abc123" );
  expect( fsNodeId( "c", "src/example.js" )).toBe( "c:src/example.js" );
});

// @proves s-3xlcr2
/* {#ut-fovfwv} */ test( "extracts ordinary tag text and implementation-owned source without directives", () => {
  const sMotive = "* {#m-abc123} Human intent.";
  const nTagStart = sMotive.indexOf( "{#m-abc123}" );
  const aOrdinary = faSnippetForGroup(
    { sPath: "intent/example.md", sText: sMotive },
    [{ bVirtual: false, nStart: nTagStart,
      nEnd: nTagStart + "{#m-abc123}".length, sNodeId: "m:m-abc123" }],
    0, sMotive.length, new Map([[ "m:m-abc123", { sType: "m" }]])
  );
  expect( aOrdinary.sText ).toBe( "*  Human intent." );

  const sCode = [
    "// @implements s-abc123@1234567",
    "// #im-12345678",
    "const value = 1;",
    "// @tested-by #ut-unit01",
    "const unrelated = 2;",
    ""
  ].join( "\n" );
  const aImplementation = faSnippetForGroup(
    { sPath: "src/example.js", sText: sCode },
    [{ bVirtual: false, nStart: 0, nEnd: 34, sNodeId: "impl:#im-12345678" }],
    0, sCode.length, new Map([[ "impl:#im-12345678", {
      sType: "impl", nLine: 1, nEndLine: 3
    }]])
  );
  expect( aImplementation.sText ).toBe( "const value = 1;" );
});
