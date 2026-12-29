"use strict";

const { faTestSourceParser } = require(
  "../scripts/test-source-parser.js"
);
const { aFormLink } = require( "../scripts/test-directive-syntax.js" );
const { fvnLineStart, fnLineAt } = require(
  "../../artifact-model/scripts/source-text-utilities.js"
);
const aParser = faTestSourceParser({
  ftMaskForPath: ( sText ) => [ sText, new Set() ],
  fvnLineStart,
  faLanguageForPath: () => null,
  fnLineAt,
  aFormLink,
  aFormGuard: { ...aFormLink, bGuard: true },
  aFormImplements: aFormLink,
  fvaRegionScope: ( vaRef ) => vaRef,
  reRunLine: /^$/,
  reOwnerText: /^@spec/,
  reOwnerLine: /^\$\$\$CONCORD\$\$\$ @spec\s+(\S+)\s*$/,
  reLinkPart: /^\s*\$\$\$CONCORD\$\$\$ @proves\s+(\S+)\s+(part=(\S+))\s*$/,
  vtKindMisplacedInTest: [],
  fsPosix: ( sPath ) => sPath
});

const faCommentSource = ( sText ) => {
  const vsLine = sText.split( "\n" );
  const vnLineStart = [];
  let nOffset = 0;
  vsLine.forEach(( sLine ) => {
    vnLineStart.push( nOffset );
    nOffset += sLine.length + 1;
  });
  const anComment = new Set(vsLine.flatMap(( sLine, nLine ) => (
    /^\s*\/\//.test( sLine ) ? [ vnLineStart[ nLine ]] : []
  )));
  return { sText, sPath: "test/a.test.js", vsLine, vnLineStart, anComment };
};

// @spec specs/artifact-model.md
// @proves s-eawgvu
// @proves s-5un01z
/* {#ut-pfui6m} */ test( "proof links use the supported comment form", () => {
  const aSource = faCommentSource([
    "// @proves s-abcdef@1234567",
    "test( \"the comment link\", () => {} );",
    "const text = \"// @proves s-abcdef@bad\";",
    "// @proves malformed",
    ""
  ].join( "\n" ));
  const vaLink = aParser.fvaLinkForForm(
    aSource, Array.from( aSource.anComment ), aFormLink
  );

  expect( vaLink.map(( aLink ) => ({
    sId: aLink.sId,
    sHash: aLink.sHash,
    bWell: aLink.bWell
  }))).toEqual([
    { sId: "s-abcdef", sHash: "1234567", bWell: true },
    { sId: null, sHash: "", bWell: false }
  ]);
});
