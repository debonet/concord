"use strict";

const assert = require( "assert" );
const path = require( "path" );
const fCreateBash = require( "../scripts/languages/bash.js" );

// @proves s-9fk6j3
// @proves s-sqyhjm
// @proves s-eomkj8
// @proves s-pyfix3
/* {#ut-1bl4le} */ test( "Bash code references ignore literal and here-document hashes", () => {
  let nHeaderLine = null;
  const fvnLineStart = ( vsLine ) => {
    let nOffset = 0;
    return vsLine.map(( sLine ) => {
      const nStart = nOffset;
      nOffset += sLine.length + 1;
      return nStart;
    });
  };
  const f = {
    fsPosix: path.posix.normalize,
    fvnLineStart,
    fnLineAt: ( vnStart, nOffset ) => (
      vnStart.findLastIndex(( nStart ) => nStart <= nOffset )
    ),
    fvaMisplacedForFile: ( _aFile, nLineCode ) => {
      nHeaderLine = nLineCode;
      return [];
    },
    reImplementsText: /^\s*@implements\b/,
    reImplementsLine: /^\s*\$\$\$CONCORD\$\$\$ @implements +\S+\s*$/,
    reImplementsLoose: /@implements\s+([a-z]-[a-z0-9]{6})@?([0-9a-f]{7})/,
    reTestedByText: /^\s*@tested-by\b/,
    reTestedByLine: /^\s*\$\$\$CONCORD\$\$\$ @tested-by +(\S+)\s*$/,
    reTestedByLoose: /@tested-by\s+(\S+)/,
    reChecksText: /^\s*@checks\b/,
    reChecksLine: /^\s*\$\$\$CONCORD\$\$\$ @checks +\S+\s*$/,
    reChecksLoose: /@checks\s+(\S+)/
  };
  const aReader = fCreateBash( f );
  const aFile = {
    sPath: "src/tool.sh",
    sText: "#!/usr/bin/env bash @implements s-zzzzzz@abcdef0\n"
      + "# @implements s-abc123@abcdef0\n"
      + "printf '%s' \"# @tested-by test/quoted.test.sh\"\n"
      + "printf '%s' $'text # inside ANSI C quote'\n"
      + "printf '%s' \\#escaped-word\n"
      + "# @tested-by test/run_tests.sh\n"
      + "cat <<'EOF'\n"
      + "# @checks i-deadbe\n"
      + "EOF\n"
      + "cat <<< \"$input\"\n"
      + "# @checks i-654321\n"
      + "# @implements\n"
      + "# @checks i-654321 trailing\n"
  };

  const vaReference = aReader.fvaCodeReference( aFile );
  assert.deepStrictEqual( vaReference, [
    {
      sPath: "src/tool.sh", nLine: 2, sKind: "implements",
      sTarget: "s-abc123", sStamp: "abcdef0", bWell: true,
      sText: "# @implements s-abc123@abcdef0"
    }, {
      sPath: "src/tool.sh", nLine: 6, sKind: "tested-by",
      sTarget: "test/run_tests.sh", sStamp: "", bWell: true,
      sText: "# @tested-by test/run_tests.sh"
    }, {
      sPath: "src/tool.sh", nLine: 11, sKind: "checks",
      sTarget: "i-654321", sStamp: "", bWell: true,
      sText: "# @checks i-654321"
    }, {
      sPath: "src/tool.sh", nLine: 12, sKind: "implements",
      sTarget: "", sStamp: "", bWell: false,
      sText: "# @implements"
    }, {
      sPath: "src/tool.sh", nLine: 13, sKind: "checks",
      sTarget: "i-654321", sStamp: "", bWell: false,
      sText: "# @checks i-654321 trailing"
    }
  ]);
  assert.strictEqual( nHeaderLine, 2 );
});
