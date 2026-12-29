// @spec modules/concord-core/specs/test-source-parser.md
"use strict";

const { faTestSourceParser } = require(
  "../scripts/test-source-parser.js"
);
const { fvnLineStart, fnLineAt } = require(
  "../../artifact-model/scripts/source-text-utilities.js"
);

const faForm = ( sDirective, bGuard = false ) => ({
  reText: new RegExp( "^\\s*@" + sDirective ),
  reLine: new RegExp(
    "^\\s*\\$\\$\\$CONCORD\\$\\$\\$ @" + sDirective
      + " +([a-z]-[a-z0-9]{6})(?:@([0-9a-f]{7}))?\\s*$"
  ),
  reLoose: new RegExp(
    "@" + sDirective + "\\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)"
  ),
  bGuard
});

const aFormLink = faForm( "proves" );
const aFormImplements = faForm( "implements" );
const aFormGuard = faForm( "guards", true );
const aParser = faTestSourceParser({
  ftMaskForPath: () => [ "", new Set() ],
  fvnLineStart,
  faLanguageForPath: () => null,
  fnLineAt,
  aFormLink,
  aFormGuard,
  aFormImplements,
  fvaRegionScope: ( vaRef ) => vaRef,
  reRunLine: /^$/,
  reOwnerText: /^@spec/,
  reOwnerLine: /^\$\$\$CONCORD\$\$\$ @spec\s+(\S+)\s*$/,
  reLinkPart: /^\s*\$\$\$CONCORD\$\$\$ @proves\s+(\S+)\s+(part=(\S+))\s*$/,
  vtKindMisplacedInTest: [],
  fsPosix: ( sPath ) => sPath
});
const { fvaLinkForForm } = aParser;

const faCommentSource = ( sText, sPath ) => {
  const vsLine = sText.split( "\n" );
  const vnLineStart = [];
  let nOffset = 0;
  vsLine.forEach(( sLine ) => {
    vnLineStart.push( nOffset );
    nOffset += sLine.length + 1;
  });
  const asnComment = new Set(vsLine.flatMap(( sLine, nLine ) => (
    /^\s*(?:\/\/|#)/.test( sLine ) ? [ vnLineStart[ nLine ]] : []
  )));
  return { sText, sPath, vsLine, vnLineStart, asnComment };
};

// @proves s-eawgvu
// @proves s-lf00bp
// @proves s-trdu1m
// @proves s-bnd032
// @proves s-5un01z
/* {#ut-mfvwhc} */ test( "reads proof links from language comments and rejects part links", () => {
  const aJavaScript = faCommentSource([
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

  const aBash = faCommentSource(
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

// @proves s-bnd032
/* {#ut-7d3c9a} */ test( "reads bare statement ids in proof, guard and implementation links", () => {
  [
    [ "proves", aFormLink, false ],
    [ "guards", aFormGuard, true ],
    [ "implements", aFormImplements, false ]
  ].forEach(([ sDirective, aForm, bGuard ]) => {
    const aSource = faCommentSource(
      "// @" + sDirective + " s-abcdef\n", "test/links.test.js"
    );
    expect( fvaLinkForForm(
      aSource, Array.from( aSource.asnComment ), aForm
    )).toMatchObject([
      { sId: "s-abcdef", sHash: "", bWell: true, bGuard }
    ]);
  });
});
