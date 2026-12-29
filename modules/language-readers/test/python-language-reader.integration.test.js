"use strict";

// @proves s-qx8v2b
// @proves s-qx8v2z
// @proves s-qx8v2a
/* {#ut-77f628} */ test( "Python reader recognizes .py files and reports unreadable syntax", () => {
  const fCreatePython = require( "../scripts/languages/python.js" );
  expect( fCreatePython.sLanguageName ).toBe( "python" );
  expect( fCreatePython.fbCanReadPath( "src/app.py" )).toBe( true );
  expect( fCreatePython.fbCanReadPath( "src/app.js" )).toBe( false );
  expect( fCreatePython.faProgramForPath( "def broken(:\n", "src/bad.py" ))
    .toBe( null );
  const aPython = fCreatePython({});
  expect( aPython.fbHasTestFiles()).toBe( true );
  expect( aPython.fvaFollows({ sPath: "src/app.py", sText: "" })).toEqual([]);
  expect( aPython.ftComments({ sPath: "src/app.py", sText: "value = 1 # note\n" })[ 0 ])
    .toEqual([ 10 ]);
  expect( aPython.faHeader({ sMasked: "\nvalue = 1\n" })).toEqual({
    nLineCode: 1, nLineDoc: 0
  });
  expect( aPython.freCallWrapper()).toBe( null );
  expect( aPython.fbDirectiveGapLine()).toBe( false );
  const fvaFollowsForCommentReader = jest.fn(() => [ { sPath: "src/next.py" } ]);
  expect( fCreatePython({ fvaFollowsForCommentReader }).fvaFollows({
    sPath: "src/app.py", sText: ""
  })).toEqual([ { sPath: "src/next.py" } ]);
  expect( aPython.fvaNamedFunction({
    sPath: "test/test_bad.py", sText: "def broken(:\n"
  })).toEqual([]);
  expect( aPython.fvaTestUnit({
    sPath: "test/test_bad.py", sText: "def broken(:\n", bExplicitTest: false
  })).toEqual([]);
  expect( aPython.fvaDependencies({
    sPath: "test/test_bad.py", sText: "def broken(:\n"
  }).bParsed).toBe( false );
});

// @proves s-qx8v2d
// @proves s-qx8v2e
// @proves s-qx8v2f
// @proves s-qx8v2g
// @proves s-pyfix3
/* {#ut-d0ec04} */ test( "Python source masks real comments but preserves strings and original offsets", () => {
  const fCreatePython = require( "../scripts/languages/python.js" );
  const aPython = fCreatePython({});
  const sText = [
    "text = '# not a comment'  # trailing comment",
    "value = 1  # @tested-by #ut-abcdef",
    "# @implements s-qx8v2b",
    "def ready():",
    "    return text"
  ].join( "\r\n" );
  const aSource = aPython.faSource( sText, "src/app.py" );
  const nDirective = sText.indexOf( "# @implements" );
  expect( aSource.asnComment.has( nDirective )).toBe( true );
  expect( aSource.sMasked.slice( 0, sText.indexOf( "  # trailing comment" )))
    .toContain( "'# not a comment'" );
  expect( aSource.sMasked.length ).toBe( sText.length );
  expect( aSource.sMasked.split( "\n" )).toHaveLength( 5 );
  expect( aSource.asnComment.has( sText.indexOf( "# trailing comment" )))
    .toBe( true );
  const fvaMisplacedForFile = jest.fn(() => []);
  const {
    aFormImplements, aFormTestedBy, aFormChecks
  } = require( "../../project-index/scripts/implementation-directive-syntax.js" );
  const aReader = fCreatePython({
    fvaMisplacedForFile, fsPosix: ( sPath ) => sPath,
    reImplementsLine: aFormImplements.reLine,
    reTestedByLine: aFormTestedBy.reLine,
    reChecksLine: aFormChecks.reLine
  });
  const vaReference = aReader.fvaCodeReference({ sPath: "src/app.py", sText });
  expect( vaReference ).toHaveLength( 1 );
  expect( vaReference ).toContainEqual(
    expect.objectContaining({
      sPath: "src/app.py", nLine: 3, sKind: "implements",
      sTarget: "s-qx8v2b", bWell: true
    })
  );
  expect( fvaMisplacedForFile ).toHaveBeenCalledWith(
    { sPath: "src/app.py", sText }, 0
  );
});

// @proves s-qx8v2h
/* {#ut-3ffd48} */ test( "Python normalization removes comments and spacing but preserves literal contents", () => {
  const { fsCodeNormal } = require( "../../project-index/scripts/code-text-normalization.js" );
  const aPython = require( "../scripts/languages/python.js" )({ fsCodeNormal });
  expect( aPython.fsNormal( "src/app.py",
    "value = 'a  b'  # note\nnext = value\n" )).toBe(
    "value='a  b'next=value"
  );
});

// @proves s-qx8v2i
// @proves s-qx8v2j
// @proves s-qx8v2c
// @proves s-qx8v2m
// @proves s-qx8v2n
// @proves s-qx8v2r
/* {#ut-56e707} */ test( "Python reader returns nested function regions and only recognized pytest and unittest units", () => {
  const aPython = require( "../scripts/languages/python.js" )({});
  const sText = [
    "# café: keep AST byte offsets aligned",
    "@pytest.mark.parametrize('x', [1, 2])",
    "def test_top(x):",
    "    def test_nested(): pass",
    "    return 'café'",
    "class TestGroup:",
    "    @pytest.mark.asyncio",
    "    async def test_method(self): pass",
    "class Cases(unittest.TestCase):",
    "    def testcase(self): pass",
    "def helper(): pass",
    "def test_ordinary_function(fn): return fn"
  ].join( "\n" );
  const aSource = { sText, sPath: "test/test_python.py" };
  const vaFunction = aPython.fvaNamedFunction( aSource );
  expect( vaFunction.map(( aFn ) => aFn.sName )).toEqual([
    "test_top", "test_nested", "test_method", "testcase", "helper", "test_ordinary_function"
  ]);
  expect( vaFunction.every(( aFn ) => aFn.nStart >= 0 && aFn.nEnd <= sText.length ))
    .toBe( true );
  expect( sText.slice( vaFunction[ 0 ].nStart, vaFunction[ 0 ].nEnd )).toMatch(/return 'café'$/);
  expect( aPython.fvaTestUnit({ ...aSource, bExplicitTest: true })
    .map(( aCall ) => aCall.sName )).toEqual([
    "test_top", "TestGroup.test_method", "Cases.testcase", "test_ordinary_function"
  ]);
  expect( aPython.fvaTestUnit({
    ...aSource, sPath: "src/explicit.py", bExplicitTest: true
  }).map(( aCall ) => aCall.sName )).toEqual([
    "test_top", "TestGroup.test_method", "Cases.testcase", "test_ordinary_function"
  ]);
});

// @proves s-pycv03
// @proves s-qx8v2g
/* {#ut-15bb58} */ test( "Python identity insertion precedes decorators and preserves CRLF", () => {
  const aPython = require( "../scripts/languages/python.js" )({});
  const sText = "@pytest.mark.asyncio\r\nasync def test_go(): pass\r\n";
  const [ aCall ] = aPython.fvaTestUnit({ sText, sPath: "test/test_go.py" });
  expect( aPython.fInsertTestIdentity( sText, aCall, "it-abc123" )).toBe(
    "# {#it-abc123}\r\n" + sText
  );
});

// @proves s-pycv04
// @proves s-pycv06
// @proves s-pycv07
/* {#ut-pyline} */ test( "Python test units expose declaration and identity lines separately", () => {
  const aPython = require( "../scripts/languages/python.js" )({});
  const sText = [
    "# {#ut-pyline2}",
    "@pytest.mark.parametrize('value', [1])",
    "async def test_value(value): pass"
  ].join( "\n" );
  const [ aCall ] = aPython.fvaTestUnit({
    sText, sPath: "test/test_python.py", bExplicitTest: true
  });
  const { fvaIdentityForCall } = require(
    "../../project-index/scripts/test-identity-for-call.js"
  );

  expect( aCall ).toMatchObject({ nLine: 2, nFirstLine: 2,
    nLastLine: 3, nIdentityLine: 1, nInlineIdentityLine: 3 });
  expect( fvaIdentityForCall({ vaTestIdentity: [
    { sId: "ut-abc123", sKind: "unit", nLine: 1, nStart: 0 }
  ], vaCall: [ aCall ] }, aCall ).map(( aId ) => aId.sId )).toEqual([ "ut-abc123" ]);

  const sInlineText = "def test_inline(): # {#it-def456}\n    pass\n";
  const [ aInlineCall ] = aPython.fvaTestUnit({
    sText: sInlineText, sPath: "test/test_python.py", bExplicitTest: true
  });
  const aInlineMarker = {
    sId: "it-def456", sKind: "integration", nLine: 1,
    nStart: sInlineText.indexOf( "{#it-def456}" ), bWell: true
  };
  expect( aInlineCall ).toMatchObject({ nInlineIdentityLine: 1 });
  expect( fvaIdentityForCall({ vaTestIdentity: [ aInlineMarker ],
    vaCall: [ aInlineCall ] }, aInlineCall )).toEqual([ aInlineMarker ]);
});

// @proves s-qx8v2o
// @proves s-qx8v2q
// @proves s-qx8v2y
/* {#ut-d18f7e} */ test( "Python dependency reader finds imports and reports dynamic import targets", () => {
  const aPython = require( "../scripts/languages/python.js" )({});
  const aResult = aPython.fvaDependencies({
    sPath: "src/app.py",
    sText: [
      "import os, pathlib as paths",
      "from .child import work",
      "importlib.import_module('local.plugin')",
      "other.import_module('not.a.python-importlib-call')",
      "__import__(module_name)"
    ].join( "\n" )
  });
  expect( aResult.vaDependency.map(( aDep ) => aDep.sSpecifier )).toEqual([
    "os", "pathlib", ".child", "local.plugin"
  ]);
  expect( aResult.vaUnexamined ).toEqual([{
    nLine: 5, sReason: "Python import target is dynamic"
  }]);
  expect( aResult.vaDependency.some(( aDep ) => (
    aDep.sSpecifier === "not.a.python-importlib-call"
  ))).toBe( false );
});

