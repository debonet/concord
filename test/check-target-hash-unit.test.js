"use strict";

const assert = require( "assert" );
const { TargetHasher } = require(
  "../modules/module-df1928771e9f36ba/project-index/scripts/artifact-target-hashing.js"
);
const { fsHashForBytes } = require( "../modules/module-df1928771e9f36ba/artifact-model/scripts/artifact-byte-identity.js" );
const { fsHashForText, fsNormal } = require(
  "../modules/module-df1928771e9f36ba/artifact-model/scripts/artifact-text-identity.js"
);
const { fsCodeNormal } = require(
  "../modules/module-df1928771e9f36ba/project-index/scripts/code-text-normalization.js"
);
const fCreateJavaScript = require( "../modules/module-4a54c738331d3656/scripts/languages/javascript.js" );

const aJavaScript = fCreateJavaScript({ fsCodeNormal });
const fsNormalForFile = ( sPath, sText ) => sPath.endsWith( ".js" )
  ? aJavaScript.fsNormal( sPath, sText )
  : fsNormal( sText );

const sCheckId = "i-abc123";
const faRef = ( sPath, nStart, nEnd, aOverride = {} ) => ({
  sKind: "checks", sReason: null, sId: sCheckId,
  sPath, sPathCode:sPath, nSourceStartLine:nStart, nSourceEndLine:nEnd,
  bFileWide:false, ...aOverride
});

const faHasher = ( aModel, aFiles = {} ) => new TargetHasher(
  aModel, { aFiles, fsNormalForFile }
);

// @proves s-tclcd8
// @proves s-g8r0ur
// @proves s-zcb6gq
// @proves s-3bftr3
// @proves s-wp3dpp
/* {#it-tum7tq} */ test( "hashes only resolving check regions with artifact-specific normalization", () => {
  const sPath = "src/checked.js";
  const sSource = [
    "// header comment",
    "const alpha = 1; // inline comment",
    "const ignored = 0;",
    "const bravo = 2;",
    ""
  ].join( "\n" );
  const aFile = { sPath, sText:sSource, bSide:false };

  assert.strictEqual(
    faHasher({ vaCode:[], vaCodeRef:[] }).fsHashForCheckTarget( sPath, sCheckId ),
    null
  );
  assert.strictEqual(
    faHasher({ vaCode:[ aFile ], vaCodeRef:[] })
      .fsHashForCheckTarget( sPath, sCheckId ),
    null
  );
  assert.strictEqual(
    faHasher({ vaCode:[ aFile ], vaCodeRef:[ faRef(
      sPath, 2, 5, { sReason:"stale" }
    )] }).fsHashForCheckTarget( sPath, sCheckId ),
    null
  );

  const aDisjoint = faHasher({
    vaCode:[ aFile ],
    vaCodeRef:[ faRef( sPath, 4, 5 ), faRef( sPath, 2, 3 ) ]
  });
  const sDisjointSource = fsNormalForFile( sPath, "const alpha = 1; // inline comment" )
    + fsNormalForFile( sPath, "const bravo = 2;" );
  const sDisjointHash = aDisjoint.fsHashForCheckTarget( sPath, sCheckId );
  assert.strictEqual( sDisjointHash, fsHashForText( sDisjointSource ));

  const aMerged = faHasher({
    vaCode:[ aFile ],
    vaCodeRef:[ faRef( sPath, 3, 5 ), faRef( sPath, 2, 4 ) ]
  });
  assert.strictEqual(
    aMerged.fsHashForCheckTarget( sPath, sCheckId ),
    fsHashForText( fsNormalForFile( sPath,
      "const alpha = 1; // inline comment\nconst ignored = 0;\nconst bravo = 2;"
    ))
  );

  const sCommentWhitespaceEdit = [
    "// changed header",
    "const   alpha=1; // edited comment",
    "const ignored = 0;",
    "const bravo=2;",
    ""
  ].join( "\n" );
  const aCommentEdit = faHasher({
    vaCode:[{ ...aFile, sText:sCommentWhitespaceEdit }],
    vaCodeRef:[ faRef( sPath, 2, 5 ) ]
  });
  assert.strictEqual(
    aCommentEdit.fsHashForCheckTarget( sPath, sCheckId ),
    faHasher({ vaCode:[ aFile ], vaCodeRef:[ faRef( sPath, 2, 5 ) ] })
      .fsHashForCheckTarget( sPath, sCheckId )
  );
  const aChangedLiteral = faHasher({
    vaCode:[{ ...aFile, sText:sSource.replace( "alpha = 1", "alpha = 9" ) }],
    vaCodeRef:[ faRef( sPath, 2, 5 ) ]
  });
  assert.notStrictEqual(
    aChangedLiteral.fsHashForCheckTarget( sPath, sCheckId ),
    faHasher({ vaCode:[ aFile ], vaCodeRef:[ faRef( sPath, 2, 5 ) ] })
      .fsHashForCheckTarget( sPath, sCheckId )
  );

  const sOtherPath = "assets/region.json";
  const sOtherText = "{\n  \"value\": 1\n}\n";
  const aOther = faHasher({
    vaCode:[{ sPath:sOtherPath, sText:sOtherText }],
    vaCodeRef:[ faRef( sOtherPath, 1, 5 ) ]
  });
  assert.strictEqual(
    aOther.fsHashForCheckTarget( sOtherPath, sCheckId ),
    fsHashForText( fsNormal( sOtherText ))
  );

  const sSidePath = "assets/sidecar.json";
  const sTargetText = "first\n  selected   region\nlast\n";
  const aSide = faHasher({
    vaCode:[{
      sPath:sSidePath, bSide:true, sText:"virtual directives",
      sTextTarget:sTargetText
    }],
    vaCodeRef:[ faRef( sSidePath, 2, 3 ) ]
  });
  assert.strictEqual(
    aSide.fsHashForCheckTarget( sSidePath, sCheckId ),
    fsHashForText( fsNormal( "  selected   region\n" ))
  );

  const yBytes = Buffer.from([ 0x00, 0xff, 0x20 ]);
  const aLegacySide = faHasher({
    vaCode:[{ sPath:sSidePath, bSide:true, sTextTarget:sTargetText }],
    vaCodeRef:[ faRef( sSidePath, 1, 4, { bFileWide:true } ) ]
  }, { fyBytesAt: () => yBytes });
  assert.strictEqual(
    aLegacySide.fsHashForCheckTarget( sSidePath, sCheckId ),
    fsHashForBytes( yBytes )
  );

});
