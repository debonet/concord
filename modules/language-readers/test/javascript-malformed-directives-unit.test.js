"use strict";

const path = require( "node:path" );
const fCreateJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-v87gpm
/* {#ut-hsv2vf} */ test( "JavaScript reader recognizes malformed implementation directives", () => {
  const aReader = fCreateJavaScript({
    fsPosix: ( sPath ) => path.posix.normalize( sPath ),
    fvaMisplacedForFile: () => [],
    reImplementsText: /@implements\b/,
    reImplementsLine: /^\s*\$\$\$CONCORD\$\$\$ @implements [a-z]-[a-z0-9]{6}@[0-9a-f]{7}\s*$/,
    reImplementsLoose: /@implements\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/,
    reTestedByText: /@tested-by\b/,
    reTestedByLine: /^\s*\$\$\$CONCORD\$\$\$ @tested-by \S+\s*$/,
    reTestedByLoose: /@tested-by\s+(\S+)/,
    reChecksText: /@checks\b/,
    reChecksLine: /^\s*\$\$\$CONCORD\$\$\$ @checks [a-z]-[a-z0-9]{6}@[0-9a-f]{7}\s*$/,
    reChecksLoose: /@checks\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/
  });
  const aFile = {
    sPath: "src/main.js",
    sText: [
      'const sIgnored = "// @implements not-a-directive";',
      "// @implements not-a-statement",
      "// @tested-by",
      "// @checks not-a-check"
    ].join( "\n" )
  };

  const vaReference = aReader.fvaCodeReference( aFile );

  expect( vaReference.map(({ sKind, nLine, bWell }) => ({ sKind, nLine, bWell })))
    .toEqual([
      { sKind: "implements", nLine: 2, bWell: false },
      { sKind: "tested-by", nLine: 3, bWell: false },
      { sKind: "checks", nLine: 4, bWell: false }
    ]);
  expect( vaReference.every(( aReference ) => aReference.sTarget === "" )).toBe( true );
});
