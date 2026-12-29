"use strict";

const { aFormLink } = require( "../modules/project-index/scripts/test-directive-syntax.js" );
const { reText: reLinkText, reLine: reLinkLine, reLoose: reLinkLoose } = aFormLink;
const { faTestSourceParser } = require( "../modules/project-index/scripts/test-source-parser.js" );

// @proves s-eawgvu
// @proves s-pyfix2
// @proves s-5un01z
/* {#it-vi3904} */ test( "proof-link patterns recognize complete comments and split parts", () => {
  expect( aFormLink ).toEqual({
    reText: /^\s*@proves/,
    reLine: /^\s*\$\$\$CONCORD\$\$\$ @proves +([a-z]-[a-z0-9]{6})(?:@([0-9a-f]{7}))?\s*$/,
    reLoose: /@proves\s+([a-z]-[a-z0-9]*)@?(\S*)/,
    bGuard: false
  });
  const sLink = "$$$CONCORD$$$ @proves s-abc123@abcdef1";
  expect( reLinkText.test( "  @proves" )).toBe( true );
  expect( reLinkText.test( "@guards" )).toBe( false );
  expect( Array.from( reLinkLine.exec( sLink ))).toEqual([
    sLink, "s-abc123", "abcdef1"
  ]);
  expect( reLinkLine.test( sLink + " trailing" )).toBe( false );
  expect( Array.from( reLinkLoose.exec( "@proves s-abc123@bad" ))).toEqual([
    "@proves s-abc123@bad", "s-abc123", "bad"
  ]);
});

// @proves s-pyfix1
// @proves s-pyfix3
/* {#it-pyfix1} */ test( "shared parser reads Python owner and proof directives through the sentinel", () => {
  const aPython = require(
    "../modules/language-readers/scripts/languages/python.js"
  )({});
  const { fvnLineStart, fnLineAt } = require(
    "../modules/artifact-model/scripts/source-text-utilities.js"
  );
  const { aFormGuard } = require(
    "../modules/project-index/scripts/guard-form.js"
  );
  const { aFormImplements } = require(
    "../modules/project-index/scripts/implementation-directive-syntax.js"
  );
  const { fvaRegionScope } = require(
    "../modules/project-index/scripts/implementation-region-index.js"
  );
  const aParser = faTestSourceParser({
    ftMaskForPath: ( sText, sPath ) => {
      const aSource = aPython.faSource( sText, sPath );
      return [ aSource.sMasked, aSource.asnComment ];
    },
    fvnLineStart,
    faLanguageForPath: () => aPython,
    fnLineAt,
    reRunLine: /^\s*\$\$\$CONCORD\$\$\$\s*@(?:spec|proves|guards|implements)/,
    aFormLink,
    aFormGuard,
    aFormImplements,
    fvaRegionScope,
    reOwnerText: /^\s*@spec/,
    reOwnerLine: /^\s*\$\$\$CONCORD\$\$\$ @spec +(\S+\.md)\s*$/,
    reLinkPart: /^(\s*\$\$\$CONCORD\$\$\$ @(?:proves|guards) +)(\S+?)\s+part=(\S*)/,
    vtKindMisplacedInTest: [],
    fsPosix: ( sPath ) => sPath
  });
  const aParsed = aParser.faParseTest({
    sPath: "test/test_python.py",
    sText: "# @spec specs/sample.md\n# @proves s-abc123\n"
      + "# {#ut-py1234}\ndef test_answer():\n    assert 42 == 42\n"
  });

  expect( aParsed.vaOwner ).toContainEqual(
    expect.objectContaining({ sPathOwner: "specs/sample.md", sPlace: "file" })
  );
  expect( aParsed.vaLink ).toContainEqual(
    expect.objectContaining({ sId: "s-abc123", bWell: true })
  );
  expect( aParsed.vaTestIdentity ).toContainEqual(
    expect.objectContaining({ sId: "ut-py1234", bWell: true })
  );
});
