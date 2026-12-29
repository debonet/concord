"use strict";

const path = require( "node:path" );
const fCreateCss = require( "../scripts/languages/css.js" );

// @proves s-v87gpm
// @proves s-pyfix3
// @proves s-rv4wbq
/* {#ut-if90o9} */ test( "CSS reader recognizes malformed directives only in CSS comments", () => {
  const aReader = fCreateCss({
    fsCodeNormal: ( sText, vsClass ) => ({ sText, vsClass }),
    fsPosix: ( sPath ) => path.posix.normalize( sPath ),
    fvaMisplacedForFile: () => [],
    reImplementsText: /@implements\b/,
    reImplementsLine: /^\s*\$\$\$CONCORD\$\$\$ @implements [a-z]-[a-z0-9]{6}@[0-9a-f]{7}\s*$/,
    reImplementsLoose: /@implements\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/,
    reTestedByText: /@tested-by\b/,
    reTestedByLine: /^\s*\$\$\$CONCORD\$\$\$ @tested-by \S+\s*$/,
    reTestedByLoose: /@tested-by\s+(\S+)/,
    reChecksText: /@checks\b/,
    reChecksLine: /^\s*\$\$\$CONCORD\$\$\$ @checks \S+\s*$/,
    reChecksLoose: /@checks\s+(\S+)/
  });
  const sText = [
    '.x { content: "/* @implements literal */"; }',
    "/* @implements malformed */",
    "/* @tested-by malformed */",
    "/* @checks malformed */",
    ""
  ].join( "\n" );

  const vaReference = aReader.fvaCodeReference({
    sPath: "src/page.css", sText
  });

  expect( vaReference.map(({ sKind, nLine, sTarget, bWell }) => ({
    sKind, nLine, sTarget, bWell
  })))
    .toEqual([
      { sKind: "implements", nLine: 2, sTarget: "", bWell: false },
      { sKind: "tested-by", nLine: 3, sTarget: "malformed", bWell: true },
      { sKind: "checks", nLine: 4, sTarget: "malformed", bWell: true }
    ]);
});
