"use strict";

const { faTestSourceParser } = require( "../scripts/test-source-parser.js" );
const { aFormLink } = require( "../scripts/test-directive-syntax.js" );
const { fvnLineStart, fnLineAt } = require(
  "../../artifact-model/scripts/source-text-utilities.js"
);

const aParser = faTestSourceParser({
  ftMaskForPath: ( sText ) => [ sText, new Set([ 0 ]) ],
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
  reLinkPart: /^\s*\$\$\$CONCORD\$\$\$ @proves\s+\S+\s+part=(\S+)\s*$/,
  vtKindMisplacedInTest: [],
  fsPosix: ( sPath ) => sPath
});

// @proves s-bnd032
/* {#ut-dhk6vz} */ test( "reads a bare proof-link id without a content hash", () => {
  const aParsed = aParser.faParseTest({
    sPath: "test/example.test.js",
    sText: "// @proves s-abcdef\n test( 'example', () => {} );\n"
  });

  expect( aParsed.vaLink ).toMatchObject([
    { sId: "s-abcdef", sHash: "", bWell: true, bGuard: false }
  ]);
});
