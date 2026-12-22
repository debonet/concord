"use strict";

const { TargetHasher } = require( "../scripts/artifact-target-hashing.js" );
const { fsHashForText } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { faCreateLanguageRegistry } = require(
  "../../../module-4a54c738331d3656/scripts/language-registry.js"
);
const { fsCodeNormal } = require( "../scripts/code-text-normalization.js" );
const { fsNormal } = require( "../../artifact-model/scripts/source-text-normalization.js" );
const { fvnLineStart, fnLineAt } = require( "../../artifact-model/scripts/source-text-utilities.js" );
const path = require( "path" );
const { aFormImplements, aFormTestedBy, aFormChecks } = require(
  "../scripts/implementation-directive-syntax.js"
);
const { aFormLink, aFormGuard } = require(
  "../scripts/test-directive-syntax.js"
);

const faModel = ( vaMarker, vaSpecParsed = [] ) => {
  const avaMarkerForId = new Map();
  const avaMarkerForBody = new Map();
  vaMarker.forEach(( aMarker ) => {
    const vaId = avaMarkerForId.get( aMarker.sId ) || [];
    avaMarkerForId.set( aMarker.sId, vaId.concat([ aMarker ]));
    const sBody = aMarker.sId.slice( 2 );
    const vaBody = avaMarkerForBody.get( sBody ) || [];
    avaMarkerForBody.set( sBody, vaBody.concat([ aMarker ]));
  });
  return { vaMarker, avaMarkerForId, avaMarkerForBody, vaSpecParsed };
};

// @proves s-zqlnzb
/* {#ut-uy4l4m} */ test( "hashes a uniquely resolved pointer target and rejects missing or duplicate ids", () => {
  const aTarget = {
    sId: "p-abcdef", sType: "p", sTargets: null, bMalformed: false,
    sHash: "1234567"
  };
  const aEnv = { aFiles: {} };

  expect( new TargetHasher( faModel([ aTarget ]), aEnv ).fsHash( "p-abcdef" ))
    .toBe( "1234567" );
  expect( new TargetHasher( faModel([]), aEnv ).fsHash( "p-abcdef" ))
    .toBeNull();
  expect( new TargetHasher( faModel([ aTarget, aTarget ]), aEnv )
    .fsHash( "p-abcdef" )).toBeNull();
});

// @proves s-a4iq36
/* {#ut-q3h7ka} */ test( "hashes target files, directories and indexed statement targets", () => {
  const aStatement = {
    sId: "s-aaaaaa", sBody: "aaaaaa", sPath: "specs/target.md",
    nLine: 4, sType: "s", sHash: "7654321", bMalformed: false
  };
  const aModel = {
    vaMarker: [ aStatement ],
    vaCode: [],
    vaCodeRef: [],
    vaSpecParsed: [],
    avaMarkerForId: new Map([[ "s-aaaaaa", [ aStatement ] ]]),
    avaMarkerForBody: new Map([[ "aaaaaa", [ aStatement ] ]])
  };
  const aFiles = {
    fbPathInSpec: ( sPath ) => sPath.startsWith( "specs/" ),
    fvaSpecCollection: () => ({ vsPath: [], sReason: null }),
    fsKind: ( sPath ) => sPath === "src/a.js" ? "file"
      : sPath === "src" ? "dir" : null,
    fsTextAt: jest.fn(() => "const value = 1;\n"),
    fyBytesAt: jest.fn(() => Buffer.from( "const value = 1;\n" )),
    fvsPathFile: jest.fn(() => [ "src/a.js" ])
  };
  const fvaTargetForModel = jest.fn(() => []);
  const aHasher = new TargetHasher( aModel, {
    aFiles,
    fbExists: () => true,
    fvaTargetForModel,
    fsNormalForFile: ( sPath, sText ) => sText
  });

  expect( aHasher.fsHash( "s-aaaaaa" )).toBe( "7654321" );
  const aResolvedHasher = new TargetHasher( aModel, {
    aFiles,
    fbExists: () => true,
    fvaTargetForModel: () => [{ sTarget: "s-aaaaaa", sReason: null }]
  });
  expect( aResolvedHasher.fsHash( "s-aaaaaa" )).toBe( "7654321" );
  expect( aHasher.fsHash( "src/a.js" )).toBe(
    fsHashForText( "const value = 1;\n" )
  );
  expect( aHasher.fsHash( "src" )).toBe(fsHashForText(
    "a.js " + fsHashForText( "const value = 1;\n" )
  ));
  expect( aFiles.fsTextAt ).toHaveBeenCalledTimes( 1 );
  expect( aFiles.fvsPathFile ).toHaveBeenCalledTimes( 1 );
  expect( fvaTargetForModel ).toHaveBeenCalledTimes( 1 );
  expect( fvaTargetForModel ).toHaveBeenCalledWith( aModel, expect.any( Object ));
});

const fRegexesFor = ( aForm, sPrefix ) => ({
  [ sPrefix + "Text" ]: aForm.reText,
  [ sPrefix + "Line" ]: aForm.reLine,
  [ sPrefix + "Loose" ]: aForm.reLoose
});
const { fsNormalForFile } = faCreateLanguageRegistry({
  fsNormal, fsCodeNormal, fvnLineStart, fnLineAt,
  fsPosix: path.posix.normalize,
  ftCommentAt: () => [],
  fvaCallForRe: () => [],
  fvaFollowsForCommentReader: () => [],
  ...fRegexesFor( aFormImplements, "reImplements" ),
  ...fRegexesFor( aFormTestedBy, "reTestedBy" ),
  ...fRegexesFor( aFormChecks, "reChecks" ),
  reProvesText: aFormLink.reText,
  reProvesLine: aFormLink.reLine,
  reProvesLoose: aFormLink.reLoose,
  reGuardsText: aFormGuard.reText,
  reGuardsLine: aFormGuard.reLine,
  reGuardsLoose: aFormGuard.reLoose
});

// @proves s-wp3dpp
/* {#ut-qc7n21} */ test( "checked-source hashes ignore comments and outside-literal whitespace", () => {
  const sPath = "src/check.js";
  const fHash = ( sText ) => new TargetHasher({
    vaCode: [{ sPath, sText }],
    vaCodeRef: [{ sKind: "checks", sReason: null, sId: "i-abc123",
      sPathCode: sPath, nSourceStartLine: 1,
      nSourceEndLine: sText.split( "\n" ).length }]
  }, { aFiles: {}, fsNormalForFile }).fsHashForCheckTarget( sPath, "i-abc123" );
  const sOriginal = 'const answer = "two  spaces"; // original comment\n  answer ++;\n';
  const sCommentAndWhitespaceChanged = 'const answer="two  spaces"; // changed comment\nanswer++;\n';
  const sLiteralChanged = 'const answer="three  spaces";answer++;\n';

  expect( fHash( sCommentAndWhitespaceChanged )).toBe( fHash( sOriginal ));
  expect( fHash( sLiteralChanged )).not.toBe( fHash( sOriginal ));
});
