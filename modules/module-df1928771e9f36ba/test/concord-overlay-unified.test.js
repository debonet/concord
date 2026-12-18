"use strict";

const { faUnified, fnTargetLineForVirtual } = require(
  "../scripts/concord-overlay.js"
);

// @proves s-n6yjkn
// @proves s-wt7bpq
// @proves s-n8f4qx
// @proves s-t5x4n8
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

  const aSeparated = faUnified(
    "inconcord.dev\n", "site/CNAME", "site/CNAME.concord", [
      "--- a/site/CNAME",
      "+++ b/site/CNAME",
      "@@ -0,0 +1,4 @@",
      "+@------",
      "+@implements s-abcdef@1234567",
      "+@tested-by #ut-bbb222",
      "+#im-12345678",
      ""
    ].join( "\n" )
  );
  expect( aSeparated ).toMatchObject({
    bOk: true,
    sText: "@------\n@implements s-abcdef@1234567\n"
      + "@tested-by #ut-bbb222\n#im-12345678\ninconcord.dev\n",
    vnLineMap: [ null, null, null, null, 1 ],
    vaScopeSeparator: [
      { sText: "@------", nSidecarLine: 4, nVirtualLine: 1 }
    ],
    vaDirective: [
      { sText: "@implements s-abcdef@1234567", nSidecarLine: 5,
        nVirtualLine: 2 },
      { sText: "@tested-by #ut-bbb222", nSidecarLine: 6,
        nVirtualLine: 3 },
      { sText: "#im-12345678", nSidecarLine: 7, nVirtualLine: 4 }
    ]
  });
  expect( faUnified(
    "inconcord.dev\n", "site/CNAME", "site/CNAME.concord", [
      "--- a/site/CNAME",
      "+++ b/site/CNAME",
      "@@ -0,0 +1,1 @@",
      "+@------",
      ""
    ].join( "\n" )
  )).toMatchObject({ bOk: false,
    sReason: "diff sidecar adds no Concord directives" });
});

// @proves s-c6h3r9
/* {#ut-xgyc2a} */ test( "maps virtual source lines to original target identities", () => {
  const aOverlay = { vnLineMap: [ null, 1, null, 2 ] };

  expect( fnTargetLineForVirtual( aOverlay, 1 )).toBe( null );
  expect( fnTargetLineForVirtual( aOverlay, 2 )).toBe( 1 );
  expect( fnTargetLineForVirtual( aOverlay, 3 )).toBe( null );
  expect( fnTargetLineForVirtual( aOverlay, 4 )).toBe( 2 );
});
