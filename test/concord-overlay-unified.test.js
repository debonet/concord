"use strict";

const { faUnified } = require( "../scripts/concord-overlay.js" );

// @proves s-n6yjkn
// @proves s-wt7bpq
/* {#ut-fqcnf8} */ test( "unified sidecar additions retain target line identity", () => {
  const sTarget = "alpha\nbeta\n";
  const sPatch = [
    "--- a/src/config.json",
    "+++ b/src/config.json",
    "@@ -0,0 +1,3 @@",
    "+@implements s-abcdef@1234567",
    "+@tested-by #ut-bbb222",
    "+#im-12345678",
    "@@ -1,0 +5,4 @@",
    "+@implements s-fed321@7654321",
    "+@tested-by #ut-ccc333",
    "+#im-87654321",
    "+@checks #i-abcdef",
    ""
  ].join( "\n" );

  const aOverlay = faUnified(
    sTarget, "src/config.json", "src/config.json.concord", sPatch
  );

  expect( aOverlay ).toMatchObject({
    bOk: true,
    bLegacy: false,
    sText: "@implements s-abcdef@1234567\n"
      + "@tested-by #ut-bbb222\n"
      + "#im-12345678\n"
      + "alpha\n"
      + "@implements s-fed321@7654321\n"
      + "@tested-by #ut-ccc333\n"
      + "#im-87654321\n"
      + "@checks #i-abcdef\n"
      + "beta\n",
    vnLineMap: [ null, null, null, 1, null, null, null, null, 2 ],
    vaDirective: [
      expect.objectContaining({
        sText: "@implements s-abcdef@1234567",
        nSidecarLine: 4,
        nVirtualLine: 1
      }),
      expect.objectContaining({
        sText: "@tested-by #ut-bbb222",
        nSidecarLine: 5,
        nVirtualLine: 2
      }),
      expect.objectContaining({
        sText: "#im-12345678",
        nSidecarLine: 6,
        nVirtualLine: 3
      }),
      expect.objectContaining({
        sText: "@implements s-fed321@7654321",
        nSidecarLine: 8,
        nVirtualLine: 5
      }),
      expect.objectContaining({
        sText: "@tested-by #ut-ccc333",
        nSidecarLine: 9,
        nVirtualLine: 6
      }),
      expect.objectContaining({
        sText: "#im-87654321",
        nSidecarLine: 10,
        nVirtualLine: 7
      }),
      expect.objectContaining({
        sText: "@checks #i-abcdef",
        nSidecarLine: 11,
        nVirtualLine: 8
      })
    ]
  });
  expect( sTarget ).toBe( "alpha\nbeta\n" );
});
