"use strict";

const assert = require( "node:assert/strict" );
const path = require( "node:path" );
const fCreateJavaScript = require( "../scripts/languages/javascript.js" );

// @proves s-rv4wbq
/* {#ut-u5ymhm} */ test( "JavaScript code-reference reader extracts comment directives", () => {
  let nHeaderEnd = null;
  const aReader = fCreateJavaScript({
    fsPosix: ( sPath ) => path.posix.normalize( sPath ),
    fvaMisplacedForFile: ( aFile, nLineHeaderEnd ) => {
      nHeaderEnd = nLineHeaderEnd;
      return [];
    },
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
  const sText = [
    "#!/usr/bin/env node",
    "// @implements s-abc123@1234567",
    "// @tested-by #ut-abc123",
    "",
    'const note = "// @checks h-ignored";',
    "function run(){}",
    "// @checks i-abc123@7654321",
    "// @implements invalid"
  ].join( "\n" );

  const vaReference = aReader.fvaCodeReference({ sPath: "src/main.js", sText });

  assert.equal( nHeaderEnd, 4 );
  assert.deepEqual( vaReference, [
    {
      sPath: "src/main.js", nLine: 2, sKind: "implements",
      sTarget: "s-abc123", sStamp: "1234567", bWell: true,
      sText: "// @implements s-abc123@1234567"
    },
    {
      sPath: "src/main.js", nLine: 3, sKind: "tested-by",
      sTarget: "#ut-abc123", sStamp: "", bWell: true,
      sText: "// @tested-by #ut-abc123"
    },
    {
      sPath: "src/main.js", nLine: 7, sKind: "checks",
      sTarget: "i-abc123", sStamp: "7654321", bWell: true,
      sText: "// @checks i-abc123@7654321"
    },
    {
      sPath: "src/main.js", nLine: 8, sKind: "implements",
      sTarget: "", sStamp: "", bWell: false,
      sText: "// @implements invalid"
    }
  ]);
});

// @proves s-v8q2n5
// @proves s-pyfix3
// @proves s-pyfix3
/* {#ut-v8q2n5} */ test( "JavaScript code-reference reader advances past multiline block comments", () => {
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
    sText: "/* comment begins\n * and ends here */\n"
      + "// @implements s-abc123@1234567\n"
  };
  const vaReference = aReader.fvaCodeReference( aFile );
  assert.equal( vaReference.length, 1 );
  assert.equal( vaReference[ 0 ].nLine, 3 );
  assert.equal( vaReference[ 0 ].sTarget, "s-abc123" );
});
