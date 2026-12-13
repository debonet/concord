"use strict";

const {
  aFormLink, aFormImplements, faSourceForText, fvaLinkForForm
} = require( "../scripts/spec-map-index.js" );
const { aFormGuard } = require( "../scripts/spec-map-guard-form.js" );

// @proves s-eawgvu
// @proves s-lf00bp
// @proves s-trdu1m
// @proves s-5un01z
// @proves s-7feec8
/* {#ut-mfvwhc} */ test( "reads proof links from language comments and rejects part links", () => {
  const aJavaScript = faSourceForText([
    "// @proves s-abcdef@1234567",
    "// @proves s-fedcba@7654321 part=cli",
    "// ordinary comment",
    "const sText = \"// @proves s-xxxxxx@0000000\";",
    ""
  ].join( "\n" ), "test/links.test.js" );
  const vaJavaScript = fvaLinkForForm(
    aJavaScript, Array.from( aJavaScript.asnComment ), aFormLink
  );

  expect( vaJavaScript ).toEqual([
    {
      nLine: 1,
      sText: "// @proves s-abcdef@1234567",
      sId: "s-abcdef",
      sHash: "1234567",
      sPart: null,
      bWell: true,
      bGuard: false
    },
    {
      nLine: 2,
      sText: "// @proves s-fedcba@7654321 part=cli",
      sId: "s-fedcba",
      sHash: "7654321",
      sPart: "cli",
      bWell: false,
      bGuard: false
    }
  ]);

  const aBash = faSourceForText(
    "# @proves s-abcdef@1234567\n", "src/links.sh"
  );
  expect( fvaLinkForForm(
    aBash, Array.from( aBash.asnComment ), aFormLink
  )).toMatchObject([
    {
      nLine: 1,
      sId: "s-abcdef",
      sHash: "1234567",
      bWell: true,
      bGuard: false
    }
  ]);
});

// @proves s-7feec8
// @proves s-0y4x9b
/* {#ut-7d3c9a} */ test( "reads bare statement ids in proof, guard and implementation links", () => {
  [
    [ "proves", aFormLink, false ],
    [ "guards", aFormGuard, true ],
    [ "implements", aFormImplements, false ]
  ].forEach(([ sDirective, aForm, bGuard ]) => {
    const aSource = faSourceForText(
      "// @" + sDirective + " s-abcdef\n", "test/links.test.js"
    );
    expect( fvaLinkForForm(
      aSource, Array.from( aSource.asnComment ), aForm
    )).toMatchObject([
      { sId: "s-abcdef", sHash: "", bWell: true, bGuard }
    ]);
  });
});
