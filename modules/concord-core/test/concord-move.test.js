"use strict";

const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );
const crypto = require( "crypto" );
const { fzMain, faGroups, fzAtomicReplace, faTestPayloadBytes,
  faProjectedIntegrity, faSpanForEntry, fsHeaderSeparatorForPath,
  fsRestoreFiles } = require( "../scripts/concord-move.js" );

const sDirTmp = path.resolve( __dirname, "../../../tmp" );
fs.mkdirSync( sDirTmp, { recursive: true });

const faProject = () => {
  const sRoot = fs.mkdtempSync( path.join( sDirTmp, "concord-move-" ));
  const maEntry = new Map();
  const fzIndex = () => ({
    aCache: { vaById: new Map( maEntry ) },
    sProblem: null
  });
  const faAdd = ( sId, sPath, sText, nStart, nEnd, aMore = {}) => {
    const sFull = path.join( sRoot, sPath );
    fs.mkdirSync( path.dirname( sFull ), { recursive: true });
    fs.writeFileSync( sFull, sText );
    maEntry.set( sId, [{
      sId, sPath, nLine: sText.slice( 0, nStart ).split( "\n" ).length,
      nEndLine: sText.slice( 0, nEnd ).trimEnd().split( "\n" ).length,
      sArtifactKind: "marker", nStartOffset: nStart, nEndOffset: nEnd,
      bSide: false, ...aMore
    }]);
  };
  const fz = ( vsArg, aDeps = {}) => {
    let sOut = "", sErr = "";
    const nExit = fzMain(
      vsArg, sRoot, ( s ) => { sOut += s;}, ( s ) => { sErr += s;},
      { faLookupIndex: fzIndex,
        faProjectedIntegrity: () => ({ sProblem: null }), ...aDeps }
    );
    return { nExit, sOut, sErr };
  };
  return { sRoot, maEntry, faAdd, fz };
};

const fClean = ({ sRoot }) => fs.rmSync( sRoot, { recursive: true, force: true });







// @proves s-k8m2vx
// @proves s-7c4a91
/* {#ut-qq77tc} */ test( "refuses when projected parsing retains a removed identity", () => {
  const a = faProject();
  try{
    fs.mkdirSync( path.join( a.sRoot, "spec" ), { recursive: true });
    const sFile = path.join( a.sRoot, "spec/markers.md" );
    fs.writeFileSync( sFile, "{#s-aaaaaa} first\n{#s-bbbbbb} second\n" );
    const faMarker = ( sId, nOffset ) => ({
      sId, sPath: "spec/markers.md", sType: "s", sTextRaw: " marker",
      nLine: nOffset === 0 ? 1 : 2, nOffset,
      sToken: `{#${sId}}`, bMalformed: false
    });
    const aBeforeModel = { vaMarker: [ faMarker( "s-aaaaaa", 0 ),
      faMarker( "s-bbbbbb", 19 ) ], vaSpecParsed: [], aRootRefs: {} };
    const aAfterModel = { ...aBeforeModel,
      vaMarker: [ faMarker( "s-aaaaaa", 0 ) ] };
    const fModel = ( sRoot ) => ({ sProblem: null,
      aModel: sRoot === a.sRoot ? aBeforeModel : aAfterModel,
      reader: { sDirRoot: sRoot }
    });
    const aBefore = { vaById: [ "#s-aaaaaa", "#s-bbbbbb" ].map(( sId ) => [
      sId, [{ sId, sPath: "spec/markers.md", sArtifactKind: "marker" }]
    ]) };
    const aResult = faProjectedIntegrity( a.sRoot, new Map([[ sFile, Buffer.from(
      "{#s-aaaaaa} first\n"
    ) ]]), aBefore, [], {
      asRemoveTag: new Set([ "#s-aaaaaa" ]), faContextModel: fModel
    });
    expect( aResult.sProblem ).toBe(
      "projected files retain removed identity #s-aaaaaa"
    );

    const faMarkerVariant = ( sId, sTextRaw = " marker" ) => ({
      sId, sPath: "spec/markers.md", sType: "s", sTextRaw,
      nLine: 1, nOffset: 0, sToken: `{#${sId}}`, bMalformed: false
    });
    let aBeforeModelVariant = { vaMarker: [ faMarkerVariant( "s-aaaaaa" ) ],
      vaSpecParsed: [], aRootRefs: {} };
    let aAfterModelVariant = { ...aBeforeModelVariant };
    const fModelVariant = ( sRoot ) => ({ sProblem: null,
      aModel: sRoot === a.sRoot ? aBeforeModelVariant : aAfterModelVariant,
      reader: { sDirRoot: sRoot }
    });
    const fCheck = ( aBeforeEntry ) => faProjectedIntegrity( a.sRoot,
      new Map([[ sFile, Buffer.from( "projected" ) ]]),
      { vaById: [[ "#s-aaaaaa", [ aBeforeEntry ] ]] }, [],
      { faContextModel: fModelVariant }
    );
    const aMarkerEntry = { sId: "#s-aaaaaa", sPath: "spec/markers.md",
      sArtifactKind: "marker", sText: " marker" };

    aAfterModelVariant = { vaMarker: [ faMarkerVariant( "s-bbbbbb" ) ],
      vaSpecParsed: [], aRootRefs: {} };
    expect( fCheck( aMarkerEntry ).sProblem ).toBe(
      "projected files change the parsed identity #s-aaaaaa"
    );

    aAfterModelVariant = { vaMarker: [ faMarkerVariant( "s-aaaaaa" ) ],
      vaSpecParsed: [], aRootRefs: {} };
    expect( fCheck({ ...aMarkerEntry, sArtifactKind: "implementation" })
      .sProblem ).toBe( null );

    aBeforeModelVariant = { vaMarker: [ faMarkerVariant( "s-aaaaaa", " old" ) ],
      vaSpecParsed: [], aRootRefs: {} };
    aAfterModelVariant = { vaMarker: [ faMarkerVariant( "s-aaaaaa", " changed" ) ],
      vaSpecParsed: [], aRootRefs: {} };
    expect( fCheck({ ...aMarkerEntry, sText: " old" }).sProblem ).toBe(
      "projected files change the immutable marker hash s-aaaaaa"
    );

    aBeforeModelVariant = { vaMarker: [ faMarkerVariant( "s-aaaaaa", " marker" ) ],
      vaSpecParsed: [], aRootRefs: {} };
    aAfterModelVariant = { vaMarker: [ faMarkerVariant( "s-aaaaaa", " marker\n" ) ],
      vaSpecParsed: [], aRootRefs: {} };
    expect( fCheck( aMarkerEntry ).sProblem ).toBe( null );

    const sImplementation = "src/implementation.js";
    fs.mkdirSync( path.join( a.sRoot, "src" ), { recursive: true });
    fs.writeFileSync( path.join( a.sRoot, sImplementation ), "before\n" );
    const aImplementation = { sId: "#im-aaaaaaaa", sPath: sImplementation,
      sArtifactKind: "implementation", sText: "before" };
    const aModelWithImplementation = ( sText ) => ({
      vaMarker: [],
      vaCode: [{ sPath: sImplementation, sText }],
      aLines: { vaImplements: [] }
    });
    const fImplementationModel = ( sRoot ) => ({ sProblem: null,
      aModel: aModelWithImplementation( sRoot === a.sRoot ? "before" : "after" ),
      reader: { sDirRoot: sRoot }
    });
    const aImplementationTree = ( aModel ) => ({ vaNode: [{
      sType: "impl", sKey: "#im-aaaaaaaa", sPath: sImplementation,
      nLine: 1, nEndLine: 1, nSnippetStart: 0, nSnippetEnd: 6,
      sText: aModel.vaCode[ 0 ].sText
    }] });
    expect( faProjectedIntegrity( a.sRoot,
      new Map([[ path.join( a.sRoot, sImplementation ), Buffer.from( "after\n" ) ]]),
      { vaById: [[ "#im-aaaaaaaa", [ aImplementation ]]] }, [], {
        faContextModel: fImplementationModel, faTreeData: aImplementationTree
      }
    ).sProblem ).toBe(
      "projected files change the parsed payload of #im-aaaaaaaa"
    );
  }
  finally{ fClean( a );}
});

// @proves s-j2w8rd
/* {#ut-w6lwr6} */ test( "rejects a source that becomes non-regular after indexing", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Source.\n";
    a.faAdd( "#s-aaaaaa", "spec/source.md", sText, 0, sText.length );
    const fOriginal = fs.lstatSync;
    let nCalls = 0;
    const fSpy = jest.spyOn( fs, "lstatSync" ).mockImplementation(( ...vaArg ) => {
      const aStat = fOriginal( ...vaArg );
      if( vaArg[ 0 ] === path.join( a.sRoot, "spec/source.md" )
        && ++nCalls === 2
      ){
        return { isFile: () => false, isSymbolicLink: () => false };
      }
      return aStat;
    });
    const aEntry = a.maEntry.get( "#s-aaaaaa" )[ 0 ];
    const aSpan = faSpanForEntry({ ...aEntry, nEndOffset: sText.length }, a.sRoot );
    fSpy.mockRestore();
    expect( aSpan ).toEqual({
      sProblem: "source is not a regular file: spec/source.md"
    });
  }
  finally{ fClean( a );}
});

// @proves s-bnd021
// @proves s-a9c4bw
/* {#ut-rm2c4d} */ test( "invalidates changed parse entries and queues the moved tag", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa} A statement.\n";
    a.faAdd( "#s-aaaaaa", "spec/source.md", sText, 0, sText.length );
    let cInvalidated = 0, aDirty;
    const aResult = a.fz([ "#s-aaaaaa", "spec/destination.md" ], {
      fInvalidateCachedFiles: ( sRoot, vsPath ) => {
        expect( vsPath ).toEqual(expect.arrayContaining([
          "spec/source.md", "spec/destination.md"
        ]));
        cInvalidated++;
      },
      faAddDirty: ( sRoot, aValue ) => { aDirty = aValue; return {
        sProblem: null, aDirty: aValue
      }; }
    });
    expect( aResult.nExit ).toBe( 0 );
    expect( cInvalidated ).toBe( 1 );
    expect( aDirty.vaTag ).toEqual([ "#s-aaaaaa" ]);
  }
  finally{ fClean( a );}
});

// @proves s-v8m2qf
// @proves s-m3b8qp
/* {#ut-zz943h} */ test( "parses grouped tags and destination boundaries", () => {
  expect( faGroups([
    "#s-aaaaaa", "#p-bbbbbb", "foo.md", "#im-1234abcd", "bar.js"
  ])).toMatchObject({
    sProblem: null,
    vaGroup: [
      { vsTag: [ "#s-aaaaaa", "#p-bbbbbb" ], sDestination: "foo.md" },
      { vsTag: [ "#im-1234abcd" ], sDestination: "bar.js" }
    ]
  });
})

// @proves s-r9d4vx
// @proves s-f4d8qy
/* {#ut-9n4s0m} */ test.each([
  [[]], [[ "#s-aaaaaa" ]], [[ "foo.md" ]],
  [[ "#s-aaaaaa", "foo.md", "bar.md" ]], [[ "#not-a-tag", "foo.md" ]],
  [[ "#s-aaaaaa", "--bad" ]]
])( "rejects malformed group arguments %j", ( vsArg ) => {
  expect( faGroups( vsArg ).sProblem ).not.toBeNull();
})

// @proves s-c7f3ab
// @proves s-h4t6cp
// @proves s-x8m4q2
/* {#ut-9tapyi} */ test( "moves consecutive marker payloads byte-for-byte in one batch", () => {
  const a = faProject();
  try{
    const sText = "heading\n{#s-aaaaaa <m-111111} First statement.\n"
      + "{#p-bbbbbb >other.md} Pointer payload.\n";
    const nS = sText.indexOf( "{#s-aaaaaa" );
    const nP = sText.indexOf( "{#p-bbbbbb" );
    a.faAdd( "#s-aaaaaa", "spec/source.md", sText, nS, nP );
    a.maEntry.set( "#p-bbbbbb", [{
      sId: "#p-bbbbbb", sPath: "spec/source.md", nLine: 3, nEndLine: 3,
      sArtifactKind: "marker", nStartOffset: nP, nEndOffset: sText.length,
      bSide: false
    }]);
    const sFirst = sText.slice( nS, nP );
    const sSecond = sText.slice( nP );
    const aResult = a.fz([
      "#s-aaaaaa", "#p-bbbbbb", "spec/moved.md"
    ]);
    expect( aResult.nExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/moved.md" ), "utf8" ))
      .toBe( sFirst + sSecond );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/source.md" ), "utf8" ))
      .toBe( "heading\n" );
    expect( aResult.sOut ).toContain( "#s-aaaaaa spec/source.md:L2-L2 -> spec/moved.md:L1-L1" );
    expect( crypto.createHash( "sha1" ).update( sFirst ).digest( "hex" ) )
      .toHaveLength( 40 );
  }
  finally{ fClean( a );}

})

// @proves s-x8m4q2
/* {#ut-nq91vq} */ test( "keeps Markdown list markers with their own moved identities", () => {
  const a = faProject();
  try{
    const sText = "* {#s-aaaaaa <m-111111} First.\n"
      + "* {#p-bbbbbb >target.md} Second.\n";
    const nFirst = sText.indexOf( "{#s-aaaaaa" );
    const nSecond = sText.indexOf( "{#p-bbbbbb" );
    a.faAdd( "#s-aaaaaa", "spec/source.md", sText, nFirst, nSecond );
    a.maEntry.set( "#p-bbbbbb", [{
      sId: "#p-bbbbbb", sPath: "spec/source.md", nLine: 2, nEndLine: 2,
      sArtifactKind: "marker", nStartOffset: nSecond,
      nEndOffset: sText.length, bSide: false
    }]);
    const aResult = a.fz([
      "#s-aaaaaa", "#p-bbbbbb", "spec/moved.md"
    ]);
    expect( aResult.nExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/moved.md" ), "utf8" ))
      .toBe( sText );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/source.md" ), "utf8" ))
      .toBe( "" );
  }
  finally{ fClean( a );}
})

// @proves s-b9v5cz
// @proves s-b6f3k9
/* {#ut-k8d5yw} */ test( "separates adjacent marker payloads only when a line break is needed", () => {
  const a = faProject();
  try{
    const sOne = "{#p-bbbbbb >target.md} First.";
    const sTwo = "{#g-cccccc} Second.";
    a.faAdd( "#p-bbbbbb", "spec/one.md", sOne, 0, sOne.length, {
      sMarkerType: "p"
    });
    a.faAdd( "#g-cccccc", "spec/two.md", sTwo, 0, sTwo.length, {
      sMarkerType: "g"
    });
    const aResult = a.fz([
      "#p-bbbbbb", "#g-cccccc", "spec/moved.md"
    ]);
    expect( aResult.nExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/moved.md" ), "utf8" ))
      .toBe( sOne + "\n" + sTwo );
  }
  finally{ fClean( a );}
})



// @proves s-e3q7mk
// @proves s-g6p3b8
/* {#ut-ijybz9} */ test( "moves several groups to distinct destinations in command order", () => {
  const a = faProject();
  try{
    const sOne = "{#s-aaaaaa <m-111111} One.\n";
    const sTwo = "{#p-bbbbbb >target.md} Two.\n";
    const sThree = "{#g-cccccc} Three.\n";
    a.faAdd( "#s-aaaaaa", "src/one.md", sOne, 0, sOne.length );
    a.faAdd( "#p-bbbbbb", "src/two.md", sTwo, 0, sTwo.length );
    a.faAdd( "#g-cccccc", "src/three.md", sThree, 0, sThree.length );
    const aResult = a.fz([
      "#s-aaaaaa", "#p-bbbbbb", "out/first.md",
      "#g-cccccc", "out/second.md"
    ]);
    expect( aResult.nExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( a.sRoot, "out/first.md" ), "utf8" ))
      .toBe( sOne + sTwo );
    expect( fs.readFileSync( path.join( a.sRoot, "out/second.md" ), "utf8" ))
      .toBe( sThree );
    expect( aResult.sOut ).toContain( "#p-bbbbbb src/two.md:L1-L1 -> out/first.md:L2-L2" );
  }
  finally{ fClean( a );}
})

// @proves s-b9v5cz
/* {#ut-7nyeno} */ test( "appends to existing files and creates destination directories", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Moved.\n";
    a.faAdd( "#s-aaaaaa", "spec/a.md", sText, 0, sText.length );
    fs.mkdirSync( path.join( a.sRoot, "out" ));
    fs.writeFileSync( path.join( a.sRoot, "out/existing.md" ), "Existing.\n" );
    const aExisting = a.fz([ "#s-aaaaaa", "out/existing.md" ]);
    expect( aExisting.nExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( a.sRoot, "out/existing.md" ), "utf8" ))
      .toBe( "Existing.\n\n" + sText );
    const sTwo = "{#p-bbbbbb >target.md} Moved pointer.\n";
    a.faAdd( "#p-bbbbbb", "spec/b.md", sTwo, 0, sTwo.length );
    expect( a.fz([ "#p-bbbbbb", "nested/new.md" ]).nExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( a.sRoot, "nested/new.md" ), "utf8" ))
      .toBe( sTwo );
  }
  finally{ fClean( a );}
})

// @proves s-x5n9qw
// @proves s-8v2n6c
/* {#ut-q0vxv2} */ test.each([
  [ "#im-1234abcd", "implementation" ], [ "#ut-aaaaaa", "test" ]
])( "moves the exact %s payload span", ( sTag, sKind ) => {
  const a = faProject();
  try{
    const sText = sKind === "implementation"
      ? "// @implements s-aaaaaa\n// #im-1234abcd\nfunction a(){ return 1; }\n"
      : "/* {#ut-aaaaaa} */ test( \"works\", () => {} );\n";
    const aKind = sKind === "implementation" ? "implementation" : "test";
    a.faAdd( sTag, "src/source.js", sText, 0, sText.length, {
      sArtifactKind: aKind
    });
    const aResult = a.fz([ sTag, "src/moved.js" ]);
    expect( aResult.nExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( a.sRoot, "src/moved.js" ), "utf8" ))
      .toBe(( sKind === "test" ? "// @------\n\n" : "" ) + sText);
    expect( fs.readFileSync( path.join( a.sRoot, "src/source.js" ), "utf8" ))
      .toBe( "" );
  }
  finally{ fClean( a );}
})

// @proves s-x5n9qw
/* {#ut-mv13a1} */ test( "moves a test call's trailing semicolon with its declaration", () => {
  const a = faProject();
  try{
    const sText = "/* {#ut-bbbbbb} */ test( \"works\", () => {} );\n"
      + "const helperForFollowingTests = true;\n";
    const nEnd = sText.indexOf( ";" );
    a.faAdd( "#ut-bbbbbb", "src/source.js", sText, 0, nEnd, {
      sArtifactKind: "test"
    });

    const aResult = a.fz([ "#ut-bbbbbb", "src/moved.js" ]);
    expect( aResult.nExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( a.sRoot, "src/moved.js" ), "utf8" ))
      .toBe( "// @------\n\n" + sText.slice( 0, nEnd + 1 ));
    expect( fs.readFileSync( path.join( a.sRoot, "src/source.js" ), "utf8" ))
      .toBe( "\nconst helperForFollowingTests = true;\n" );
    expect( faTestPayloadBytes({ nStartOffset: 0, nEndOffset: nEnd }, sText )
      .toString( "utf8" )).toBe( sText.slice( 0, nEnd + 1 ));
  }
  finally{ fClean( a );}
})

// @proves s-a43d91
/* {#ut-9d0c1f} */ test( "moves the @proves group immediately before a test unit with its identity", () => {
  const a = faProject();
  try{
    const sText = "// preceding comment\n// @proves s-aaaaaa\n\n"
      + "/* {#ut-bbbbbb} */ test( \"works\", () => {} );\n";
    fs.mkdirSync( path.join( a.sRoot, "test" ), { recursive: true });
    fs.writeFileSync( path.join( a.sRoot, "test/source.js" ), sText );
    const nStart = sText.indexOf( "/* {#ut-bbbbbb}" );
    const aSpan = faSpanForEntry({
      sId: "#ut-bbbbbb", sPath: "test/source.js", nLine: 2, nEndLine: 2,
      sArtifactKind: "test", nStartOffset: nStart, nEndOffset: sText.length,
      bSide: false
    }, a.sRoot );
    expect( aSpan.sProblem ).toBeUndefined();
    expect( aSpan.sPayload.toString( "utf8" )).toBe(
      sText.slice( sText.indexOf( "// @proves" ))
    );
  }
  finally{ fClean( a );}
});

// @proves s-a43d93
/* {#ut-n2f7x4} */ test( "keeps a moved implementation group region-scoped at a new file header", () => {
  const a = faProject();
  try{
    expect( fsHeaderSeparatorForPath( "src/file.sh" )).toBe( "# @------\n" );
    expect( fsHeaderSeparatorForPath( "src/file.bash" )).toBe( "# @------\n" );
    expect( fsHeaderSeparatorForPath( "src/file.css" )).toBe( "/* @------ */\n" );
    expect( fsHeaderSeparatorForPath( "src/file.html" )).toBe( "<!-- @------ -->\n" );
    expect( fsHeaderSeparatorForPath( "src/file.htm" )).toBe( "<!-- @------ -->\n" );
    expect( fsHeaderSeparatorForPath( "src/file.json" )).toBe( null );
    const sText = "// @implements s-aaaaaa\nfunction work() {}\n";
    a.faAdd( "#im-aaaaaaaa", "src/source.js", sText, 0, sText.length, {
      sArtifactKind: "implementation", bFileWide: false
    });
    const aResult = a.fz([ "#im-aaaaaaaa", "src/moved.js" ]);
    expect( aResult.nExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( a.sRoot, "src/moved.js" ), "utf8" ))
      .toBe( "// @------\n\n" + sText );
  }
  finally{ fClean( a );}
});





// @proves s-36fbc1
// @proves s-9011d6
/* {#ut-e3760f} */ test( "moves identical co-owned spans once and reports every tag", () => {
  const a = faProject();
  try{
    const sText = "// shared implementation bytes\nfunction f() { return 1; }\n";
    const sPath = "src/shared.js";
    fs.mkdirSync( path.dirname( path.join( a.sRoot, sPath )), { recursive: true });
    fs.writeFileSync( path.join( a.sRoot, sPath ), sText );
    const faEntry = ( sId ) => ({
      sId, sPath, nLine: 1, nEndLine: 2,
      sArtifactKind: "implementation", nStartOffset: 0,
      nEndOffset: sText.length, bSide: false, bFileWide: true
    });
    a.maEntry.set( "#im-11111111", [ faEntry( "#im-11111111" ) ]);
    a.maEntry.set( "#im-22222222", [ faEntry( "#im-22222222" ) ]);
    let vaChecked = [], vaDirty = [];
    const aResult = a.fz([
      "#im-11111111", "#im-22222222", "src/moved.js"
    ], {
      faProjectedIntegrity: ( _sRoot, _maOutput, _aCache, vaMove ) => {
        vaChecked = vaMove.map(( aMove ) => aMove.sTag );
        return { sProblem: null };
      },
      fInvalidateCachedFiles: () => {},
      faAddDirty: ( _sRoot, aDirty ) => {
        vaDirty = aDirty.vaTag;
        return { sProblem: null };
      }
    });
    expect( aResult.nExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( a.sRoot, "src/moved.js" ), "utf8" ))
      .toBe( sText );
    expect( vaChecked.sort()).toEqual([ "#im-11111111", "#im-22222222" ]);
    expect( vaDirty.sort()).toEqual([ "#im-11111111", "#im-22222222" ]);
    expect( aResult.sOut ).toContain( "#im-11111111 src/shared.js:L1-L2" );
    expect( aResult.sOut ).toContain( "#im-22222222 src/shared.js:L1-L2" );

    const sNested = "function f() {\n  return 1;\n}\n";
    const nInnerStart = sNested.indexOf( "  return 1;" );
    fs.writeFileSync( path.join( a.sRoot, "src/nested.js" ), sNested );
    const faNestedEntry = ( sId, nStartOffset, nEndOffset, nLine, nEndLine ) => ({
      sId, sPath: "src/nested.js", nLine, nEndLine,
      sArtifactKind: "implementation", nStartOffset, nEndOffset, bSide: false
    });
    a.maEntry.set( "#im-33333333", [ faNestedEntry(
      "#im-33333333", 0, sNested.length, 1, 3
    ) ]);
    a.maEntry.set( "#im-44444444", [ faNestedEntry(
      "#im-44444444", nInnerStart, nInnerStart + "  return 1;".length, 2, 2
    ) ]);
    vaChecked = [];
    const aNested = a.fz([
      "#im-33333333", "#im-44444444", "src/nested-moved.js"
    ], {
      faProjectedIntegrity: ( _sRoot, _maOutput, _aCache, vaMove ) => {
        vaChecked = vaMove.map(( aMove ) => aMove.sTag );
        return { sProblem: null };
      },
      fInvalidateCachedFiles: () => {},
      faAddDirty: () => ({ sProblem: null })
    });
    expect( aNested.nExit ).toBe( 0 );
    expect( fs.readFileSync(
      path.join( a.sRoot, "src/nested-moved.js" ), "utf8"
    )).toBe( sNested );
    expect( vaChecked.sort()).toEqual([ "#im-33333333", "#im-44444444" ]);
    expect( aNested.sOut ).toContain(
      "#im-33333333 src/nested.js:L1-L3 -> src/nested-moved.js:L1-L3"
    );
    expect( aNested.sOut ).toContain(
      "#im-44444444 src/nested.js:L2-L2 -> src/nested-moved.js:L2-L2"
    );
  }
  finally{ fClean( a );}
})

// @proves s-j2w8rd
/* {#ut-kc4l7b} */ test.each([
  [ "spec/a.md", "move to same file" ],
  [ "../outside.md", "invalid path" ]
])( "rejects %s before writing", ( sDestination ) => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep.\n";
    a.faAdd( "#s-aaaaaa", "spec/a.md", sText, 0, sText.length );
    expect( a.fz([ "#s-aaaaaa", sDestination ]).nExit ).toBe( 1 );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/a.md" ), "utf8" ))
      .toBe( sText );
  }
  finally{ fClean( a );}
})

// @proves s-d5w8ka
/* {#ut-nqrkua} */ test( "reports original and destination line ranges", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Report location.\n";
    a.faAdd( "#s-aaaaaa", "spec/a.md", sText, 0, sText.length );
    const aResult = a.fz([ "#s-aaaaaa", "spec/moved.md" ]);
    expect( aResult.nExit ).toBe( 0 );
    expect( aResult.sOut ).toContain(
      "#s-aaaaaa spec/a.md:L1-L1 -> spec/moved.md:L1-L1"
    );
  }
  finally{ fClean( a );}
})

// @proves s-k8m2vx
// @proves s-cm7d2e
/* {#ut-p0z0kl} */ test( "refuses a batch when projected parsing changes a payload", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep exactly.\n";
    a.faAdd( "#s-aaaaaa", "spec/a.md", sText, 0, sText.length );
    const aResult = a.fz([ "#s-aaaaaa", "spec/moved.md" ], {
      faProjectedIntegrity: () => ({
        sProblem: "projected files change the parsed payload of #s-aaaaaa"
      })
    });
    expect( aResult.nExit ).toBe( 1 );
    expect( aResult.sErr ).toContain( "projected files change the parsed payload" );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/a.md" ), "utf8" ))
      .toBe( sText );
    expect( fs.existsSync( path.join( a.sRoot, "spec/moved.md" ))).toBe( false );

    const aParseFailure = faProjectedIntegrity(
      a.sRoot, new Map(), new Map(), [], {
        faContextModel: () => { throw new Error( "source parse failed" ); }
      }
    );
    expect( aParseFailure.sProblem )
      .toContain( "could not validate projected files: source parse failed" );
    const aSourceParseProblem = faProjectedIntegrity(
      a.sRoot, new Map(), new Map(), [], {
        faContextModel: () => ({ sProblem: "source parse failed" })
      }
    );
    expect( aSourceParseProblem.sProblem )
      .toBe( "source files cannot be parsed: source parse failed" );

    fs.symlinkSync( "a.md", path.join( a.sRoot, "spec/a-link.md" ));
    let nContextCalls = 0;
    const aProjectedParseFailure = faProjectedIntegrity(
      a.sRoot, new Map(), new Map(), [], {
        faContextModel: () => ++nContextCalls === 1
          ? { sProblem: null } : { sProblem: "projected parse failed" }
      }
    );
    expect( aProjectedParseFailure.sProblem )
      .toBe( "projected files cannot be parsed: projected parse failed" );

  }
  finally{ fClean( a );}
})

// @proves s-cm7d2e
/* {#ut-6q3pn8} */ test( "uses freshly parsed payloads instead of stale lookup entries", () => {
  const a = faProject();
  try{
    const sTarget = "spec/target.md";
    const sTest = "test/neon.test.js";
    fs.mkdirSync( path.join( a.sRoot, "spec" ), { recursive: true });
    fs.mkdirSync( path.join( a.sRoot, "test" ), { recursive: true });
    fs.writeFileSync( path.join( a.sRoot, sTarget ), "{#s-aaaaaa} remove\n" );
    const sTestText = "// {#ut-n30n01}\ntest_neon()\n";
    fs.writeFileSync( path.join( a.sRoot, sTest ), sTestText );
    const aTarget = {
      sId: "s-aaaaaa", sPath: sTarget, sTextRaw: " remove", sType: "s",
      nLine: 1, nOffset: 0, sToken: "{#s-aaaaaa}", bMalformed: false
    };
    const aNeonTest = {
      sPath: sTest, sText: sTestText,
      vaCall: [{ sUnitId: "ut-n30n01", nStart: 0, nEnd: sTestText.length,
        nFirstLine: 1, nLastLine: 2, sBody: "test_neon()" }],
      vaTestIdentity: [{ sId: "ut-n30n01", nStart: 3, bSide: false }]
    };
    const fModel = ( sRoot ) => ({
      sProblem: null,
      aModel: { vaMarker: sRoot === a.sRoot ? [ aTarget ] : [],
        vaSpecParsed: [], vaTestParsed: [ aNeonTest ], aRootRefs: {} },
      reader: { sDirRoot: sRoot }
    });
    const aStaleNeon = {
      sId: "#ut-n30n01", sPath: sTest, sArtifactKind: "test",
      sText: " stale Neon payload",
      nStartOffset: 1, nEndOffset: sTestText.length
    };
    const aBefore = { vaById: [
      [ "#s-aaaaaa", [{ sId: "#s-aaaaaa", sPath: sTarget,
        sArtifactKind: "marker", sMarkerType: "s", sText: " remove" }]],
      [ "#ut-n30n01", [ aStaleNeon ] ]
    ] };
    const aResult = faProjectedIntegrity( a.sRoot, new Map([[
      path.join( a.sRoot, sTarget ), Buffer.from( "" )
    ]]), aBefore, [], {
      asRemoveTag: new Set([ "#s-aaaaaa" ]), faContextModel: fModel
    });
    expect( aResult.sProblem ).toBe( null );
  }
  finally{ fClean( a );}
});

// @proves s-cm7d2e
/* {#ut-v5k2m8} */ test( "refuses when a current artifact unexpectedly changes location", () => {
  const a = faProject();
  try{
    const aMarker = ( sPath ) => ({
      sId: "s-aaaaaa", sPath, sTextRaw: " payload", sType: "s",
      nLine: 1, nOffset: 0, sToken: "{#s-aaaaaa}", bMalformed: false
    });
    fs.mkdirSync( path.join( a.sRoot, "spec" ), { recursive: true });
    fs.writeFileSync( path.join( a.sRoot, "spec/a.md" ), "original\n" );
    const fModel = ( sRoot ) => ({
      sProblem: null,
      aModel: { vaMarker: [ aMarker( sRoot === a.sRoot
        ? "spec/a.md" : "spec/b.md" ) ], vaSpecParsed: [], aRootRefs: {} },
      reader: { sDirRoot: sRoot }
    });
    const aResult = faProjectedIntegrity( a.sRoot, new Map([
      [ path.join( a.sRoot, "spec/a.md" ), Buffer.from( "changed\n" ) ]
    ]), { vaById: [] }, [], { faContextModel: fModel });
    expect( aResult.sProblem )
      .toBe( "projected files change the parsed payload of #s-aaaaaa" );
  }
  finally{ fClean( a );}
});

// @proves s-u4j7da
/* {#ut-w207af} */ test( "refuses a sidecar-backed tag without changing either file", () => {
  const a = faProject();
  try{
    fs.writeFileSync( path.join( a.sRoot, "source.json" ), "{}\n" );
    fs.writeFileSync( path.join( a.sRoot, "source.json.concord" ), "+@implements s-aaaaaa\n" );
    a.maEntry.set( "#im-1234abcd", [{
      sId: "#im-1234abcd", sPath: "source.json", nLine: 1, nEndLine: 1,
      sArtifactKind: "implementation", nStartOffset: 0, nEndOffset: 1,
      bSide: true
    }]);
    const aResult = a.fz([ "#im-1234abcd", "destination.json" ]);
    expect( aResult.nExit ).toBe( 1 );
    expect( fs.readFileSync( path.join( a.sRoot, "source.json" ), "utf8" ))
      .toBe( "{}\n" );
    expect( fs.readFileSync( path.join( a.sRoot, "source.json.concord" ), "utf8" ))
      .toBe( "+@implements s-aaaaaa\n" );
    expect( fs.existsSync( path.join( a.sRoot, "destination.json" ))).toBe( false );
  }
  finally{ fClean( a );}
})

// @proves s-n6x4tw
/* {#ut-cnrx5a} */ test( "rolls back earlier replacements when a later rename fails", () => {
  const a = faProject();
  try{
    const sOne = path.join( a.sRoot, "one.txt" );
    const sTwo = path.join( a.sRoot, "two.txt" );
    const sThree = path.join( a.sRoot, "new/deep/three.txt" );
    fs.writeFileSync( sOne, "old one" );
    fs.writeFileSync( sTwo, "old two" );
    let cRename = 0;
    const aFs = new Proxy( fs, {
      get( aTarget, sKey ){
        if( sKey === "renameSync" ){
          return ( ...vaArg ) => {
            cRename++;
            if( cRename === 4 ){ throw new Error( "simulated rename failure" );}
            return fs.renameSync( ...vaArg );
          };
        }
        const xValue = Reflect.get( aTarget, sKey );
        return typeof xValue === "function" ? xValue.bind( aTarget ) : xValue;
      }
    });
    const aResult = fzAtomicReplace( new Map([
      [ sOne, Buffer.from( "new one" ) ], [ sTwo, Buffer.from( "new two" ) ],
      [ sThree, Buffer.from( "new three" ) ]
    ]), aFs );
    expect( aResult.sProblem ).toContain( "simulated rename failure" );
    expect( fs.readFileSync( sOne, "utf8" )).toBe( "old one" );
    expect( fs.readFileSync( sTwo, "utf8" )).toBe( "old two" );
    expect( fs.readdirSync( a.sRoot ).sort()).toEqual([ "one.txt", "two.txt" ]);
  }
  finally{ fClean( a );}
})

// @proves s-8q1m3f
/* {#ut-c9j54o} */ test( "reports and retains a backup when rollback restoration fails", () => {
  const a = faProject();
  try{
    const sOne = path.join( a.sRoot, "one.txt" );
    const sTwo = path.join( a.sRoot, "two.txt" );
    fs.writeFileSync( sOne, "old one" );
    fs.writeFileSync( sTwo, "old two" );
    let cRename = 0;
    const aFs = new Proxy( fs, {
      get( aTarget, sKey ){
        if( sKey === "renameSync" ){
          return ( ...vaArg ) => {
            cRename++;
            if( cRename === 4 ){ throw new Error( "replacement denied" );}
            if( cRename === 5 ){ throw new Error( "restore denied" );}
            return fs.renameSync( ...vaArg );
          };
        }
        const xValue = Reflect.get( aTarget, sKey );
        return typeof xValue === "function" ? xValue.bind( aTarget ) : xValue;
      }
    });
    const aResult = fzAtomicReplace( new Map([
      [ sOne, Buffer.from( "new one" ) ], [ sTwo, Buffer.from( "new two" ) ]
    ]), aFs );
    expect( aResult.sProblem ).toContain( "replacement denied" );
    const asBackup = fs.readdirSync( a.sRoot )
      .filter(( sName ) => sName.endsWith( ".bak" ));
    expect( asBackup ).toHaveLength( 1 );
    expect( aResult.sProblem ).toContain(
      `original ${sTwo} is retained at ${path.join( a.sRoot, asBackup[ 0 ] )}`
    );
    expect( fs.readFileSync( path.join( a.sRoot, asBackup[ 0 ] ), "utf8" ))
      .toBe( "old two" );
    expect( fs.readFileSync( sOne, "utf8" )).toBe( "old one" );
  }
  finally{ fClean( a );}

  const b = faProject();
  try{
    const sOne = path.join( b.sRoot, "created-one.txt" );
    const sTwo = path.join( b.sRoot, "created-two.txt" );
    let bFailSecondInstall = true;
    const aFs = new Proxy( fs, {
      get( aTarget, sKey ){
        if( sKey === "renameSync" ){
          return ( sFrom, sTo ) => {
            if( bFailSecondInstall && sTo === sTwo && sFrom.endsWith( ".tmp" )){
              bFailSecondInstall = false;
              throw new Error( "second install denied" );
            }
            return fs.renameSync( sFrom, sTo );
          };
        }
        if( sKey === "rmSync" ){
          return ( sPath, aOptions ) => {
            if( sPath === sOne ){
              throw new Error( "created destination cleanup denied" );
            }
            return fs.rmSync( sPath, aOptions );
          };
        }
        const xValue = Reflect.get( aTarget, sKey );
        return typeof xValue === "function" ? xValue.bind( aTarget ) : xValue;
      }
    });
    const aRestoreFailure = fzAtomicReplace( new Map([
      [ sOne, Buffer.from( "new one" ) ], [ sTwo, Buffer.from( "new two" ) ]
    ]), aFs );
    expect( aRestoreFailure.sProblem ).toContain( "second install denied" );
    expect( aRestoreFailure.sProblem ).toContain(
      `could not restore ${sOne}: created destination cleanup denied`
    );
    expect( fs.readFileSync( sOne, "utf8" )).toBe( "new one" );
  }
  finally{ fClean( b );}
})

// @proves s-j2w8rd
/* {#ut-z1p4q7} */ test( "rejects an absolute destination without changing the source", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep unchanged.\n";
    a.faAdd( "#s-aaaaaa", "spec/a.md", sText, 0, sText.length );
    const sAbsolute = path.join( a.sRoot, "outside.md" );
    expect( a.fz([ "#s-aaaaaa", sAbsolute ]).nExit ).toBe( 1 );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/a.md" ), "utf8" ))
      .toBe( sText );
    expect( fs.existsSync( path.join( a.sRoot, "outside.md" ))).toBe( false );
  }
  finally{ fClean( a );}
})

// @proves s-x5n9qw
/* {#ut-z5p8r1} */ test( "rejects an invalid parsed span without changing the source", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep unchanged.\n";
    a.faAdd( "#s-aaaaaa", "spec/a.md", sText, 0, sText.length );
    a.maEntry.get( "#s-aaaaaa" )[ 0 ].nEndOffset = sText.length + 1;
    const aResult = a.fz([ "#s-aaaaaa", "spec/moved.md" ]);
    expect( aResult.nExit ).toBe( 1 );
    expect( aResult.sErr ).toContain( "parsed source span is missing or ambiguous" );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/a.md" ), "utf8" ))
      .toBe( sText );
    expect( fs.existsSync( path.join( a.sRoot, "spec/moved.md" ))).toBe( false );
  }
  finally{ fClean( a );}
})

// @proves s-bnd021
// @proves s-a9c4bw
/* {#ut-z6p9r2} */ test( "a successful move invalidates changed file parses and queues dirty work", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Move and refresh indexes.\n";
    a.faAdd( "#s-aaaaaa", "spec/a.md", sText, 0, sText.length );
    let cInvalidated = 0;
    const aResult = a.fz([ "#s-aaaaaa", "spec/moved.md" ], {
      fInvalidateCachedFiles(){ cInvalidated++; }
    });
    expect( aResult.nExit ).toBe( 0 );
    expect( cInvalidated ).toBe( 1 );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/moved.md" ), "utf8" ))
      .toBe( sText );
  }
  finally{ fClean( a );}
})

// @proves s-bnd021
/* {#ut-z2p5q8} */ test( "does not invalidate or move files when atomic replacement fails", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep unchanged.\n";
    a.faAdd( "#s-aaaaaa", "spec/a.md", sText, 0, sText.length );
    const aResult = a.fz([ "#s-aaaaaa", "spec/moved.md" ], {
      fzAtomicReplace: () => ({ sProblem: "simulated replacement failure" })
    });
    expect( aResult.nExit ).toBe( 1 );
    expect( aResult.sErr ).toContain( "simulated replacement failure" );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/a.md" ), "utf8" ))
      .toBe( sText );
    expect( fs.existsSync( path.join( a.sRoot, "spec/moved.md" ))).toBe( false );
  }
  finally{ fClean( a );}
})







// @proves s-j2w8rd
// @proves s-e3q7mk
/* {#ut-z3p6q9} */ test( "rejects directory and symlink destinations and a symlink source", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep unchanged.\n";
    a.faAdd( "#s-aaaaaa", "spec/a.md", sText, 0, sText.length );
    fs.mkdirSync( path.join( a.sRoot, "out/directory" ), { recursive: true });
    fs.writeFileSync( path.join( a.sRoot, "out/not-directory" ), "file\n" );
    fs.writeFileSync( path.join( a.sRoot, "out/target.md" ), "target\n" );
    fs.symlinkSync( "target.md", path.join( a.sRoot, "out/link.md" ));
    expect( a.fz([ "#s-aaaaaa", "out/directory" ]).nExit ).toBe( 1 );
    expect( a.fz([ "#s-aaaaaa", "out/not-directory/child.md" ]).nExit )
      .toBe( 1 );
    expect( a.fz([ "#s-aaaaaa", "out/link.md" ]).nExit ).toBe( 1 );
    fs.symlinkSync( "a.md", path.join( a.sRoot, "spec/source-link.md" ));
    a.maEntry.set( "#p-bbbbbb", [{
      ...a.maEntry.get( "#s-aaaaaa" )[ 0 ],
      sId: "#p-bbbbbb", sPath: "spec/source-link.md"
    }]);
    expect( a.fz([ "#p-bbbbbb", "out/moved.md" ]).nExit ).toBe( 1 );
    const aInvalidUtf8 = Buffer.from([ 0xff, 0xfe, 0x00 ]);
    fs.writeFileSync( path.join( a.sRoot, "spec/invalid.md" ), aInvalidUtf8 );
    a.maEntry.set( "#s-cccccc", [{
      sId: "#s-cccccc", sPath: "spec/invalid.md", nLine: 1, nEndLine: 1,
      sArtifactKind: "marker", nStartOffset: 0, nEndOffset: 1, bSide: false
    }]);
    expect( a.fz([ "#s-cccccc", "out/invalid.md" ]).nExit ).toBe( 1 );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/a.md" ), "utf8" ))
      .toBe( sText );
    expect( fs.readFileSync( path.join( a.sRoot, "out/target.md" ), "utf8" ))
      .toBe( "target\n" );
    expect( fs.existsSync( path.join( a.sRoot, "out/moved.md" ))).toBe( false );

    const sRacePath = path.join( a.sRoot, "out/race.md" );
    const fOriginalExists = fs.existsSync;
    let bInsertedSymlink = false;
    fs.existsSync = ( sPath ) => {
      const bExists = fOriginalExists.call( fs, sPath );
      if( sPath === sRacePath && !bInsertedSymlink ){
        bInsertedSymlink = true;
        fs.symlinkSync( "target.md", sRacePath );
        return false;
      }
      return bExists;
    };
    let aRacedDestination;
    try{
      aRacedDestination = a.fz([ "#s-aaaaaa", "out/race.md" ]);
    }
    finally{ fs.existsSync = fOriginalExists;}
    expect( aRacedDestination.nExit ).toBe( 1 );
    expect( aRacedDestination.sErr ).toContain( "symbolic links are not supported" );
  }
  finally{ fClean( a );}
})

// @proves s-j2w8rd
// @proves s-e3q7mk
/* {#ut-z4p7r0} */ test( "rejects missing and non-regular source paths without changing destinations", () => {
  const a = faProject();
  try{
    fs.mkdirSync( path.join( a.sRoot, "spec/directory" ), { recursive: true });
    const sDirectoryText = "{#s-bbbbbb <m-111111} Directory is not a file.\n";
    fs.writeFileSync( path.join( a.sRoot, "spec/directory/content.md" ), sDirectoryText );
    a.maEntry.set( "#s-aaaaaa", [{
      sId: "#s-aaaaaa", sPath: "spec/missing.md", nLine: 1, nEndLine: 1,
      sArtifactKind: "marker", nStartOffset: 0, nEndOffset: 1, bSide: false
    }]);
    expect( a.fz([ "#s-aaaaaa", "out/missing.md" ]).nExit ).toBe( 1 );
    a.maEntry.set( "#p-bbbbbb", [{
      sId: "#p-bbbbbb", sPath: "spec/directory", nLine: 1, nEndLine: 1,
      sArtifactKind: "marker", nStartOffset: 0, nEndOffset: 1, bSide: false
    }]);
    expect( a.fz([ "#p-bbbbbb", "out/directory.md" ]).nExit ).toBe( 1 );
    expect( fs.existsSync( path.join( a.sRoot, "out/missing.md" ))).toBe( false );
    expect( fs.existsSync( path.join( a.sRoot, "out/directory.md" ))).toBe( false );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/directory/content.md" ), "utf8" ))
      .toBe( sDirectoryText );
  }
  finally{ fClean( a );}
})

// @proves s-5y3brj
/* {#ut-464h5w} */ test( "prints usage for help without looking up or changing files", () => {
  const a = faProject();
  try{
    let nLookup = 0;
    const aResult = a.fz([ "--help" ], {
      faLookupIndex: () => { nLookup++; throw new Error( "must not load index" );}
    });
    expect( aResult.nExit ).toBe( 0 );
    expect( aResult.sOut ).toMatch( /^usage: concord move / );
    expect( aResult.sErr ).toBe( "" );
    expect( nLookup ).toBe( 0 );
    expect( fs.readdirSync( a.sRoot )).toEqual([]);
  }
  finally{ fClean( a );}
});

// @proves s-r9d4vx
/* {#ut-04kquz} */ test( "rejects malformed move arguments before reading project files", () => {
  const a = faProject();
  try{
    let nLookup = 0;
    const aResult = a.fz([ "#invalid", "spec/destination.md" ], {
      faLookupIndex: () => { nLookup++; throw new Error( "must not load index" );}
    });
    expect( aResult.nExit ).toBe( 2 );
    expect( aResult.sOut ).toBe( "" );
    expect( aResult.sErr ).toContain( "usage: concord move" );
    expect( nLookup ).toBe( 0 );
    expect( fs.readdirSync( a.sRoot )).toEqual([]);
  }
  finally{ fClean( a );}
});

// @proves s-rm0010
/* {#ut-q74mi4} */ test( "reports atomic replacement failure without claiming success", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Source.\n";
    a.faAdd( "#s-aaaaaa", "spec/source.md", sText, 0, sText.length );
    let bCacheInvalidated = false;
    const aResult = a.fz([ "#s-aaaaaa", "spec/destination.md" ], {
      fInvalidateCachedFiles: () => { bCacheInvalidated = true; },
      fzAtomicReplace: () => ({ sProblem: "simulated staging error" })
    });
    expect( aResult.nExit ).toBe( 1 );
    expect( aResult.sErr ).toContain(
      "batch was not applied: simulated staging error"
    );
    expect( bCacheInvalidated ).toBe( false );
    expect( aResult.sOut ).toBe( "" );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/source.md" ), "utf8" ))
      .toBe( sText );
    expect( fs.existsSync( path.join( a.sRoot, "spec/destination.md" )))
      .toBe( false );
  }
  finally{ fClean( a );}
});

// @proves s-a43d94
/* {#ut-4f62ab} */ test( "adds no bytes after an immutable marker payload", () => {
  const a = faProject();
  try{
    const sOne = "{#s-aaaaaa <m-111111} First.";
    const sTwo = "{#p-bbbbbb >target.md} Second.";
    a.faAdd( "#s-aaaaaa", "spec/one.md", sOne, 0, sOne.length, {
      sMarkerType: "s"
    });
    a.faAdd( "#p-bbbbbb", "spec/two.md", sTwo, 0, sTwo.length, {
      sMarkerType: "p"
    });
    const aResult = a.fz([ "#s-aaaaaa", "#p-bbbbbb", "spec/moved.md" ]);
    expect( aResult.nExit ).toBe( 0 );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/moved.md" ), "utf8" ))
      .toBe( sOne + sTwo );
  }
  finally{ fClean( a );}
});

// @proves s-z8t5q2
/* {#ut-z8t5q2} */ test( "refuses a scoped move when the destination has no known header separator", () => {
  const a = faProject();
  try{
    const sText = "// @implements s-aaaaaa\nfunction work() {}\n";
    a.faAdd( "#im-aaaaaaaa", "src/source.js", sText, 0, sText.length, {
      sArtifactKind: "implementation", bFileWide: false
    });
    const aResult = a.fz([ "#im-aaaaaaaa", "src/moved.json" ]);
    expect( aResult.nExit ).toBe( 1 );
    expect( aResult.sErr ).toContain( "cannot preserve region scope" );
    expect( fs.existsSync( path.join( a.sRoot, "src/moved.json" ))).toBe( false );
    expect( fs.readFileSync( path.join( a.sRoot, "src/source.js" ), "utf8" ))
      .toBe( sText );
  }
  finally{ fClean( a );}
});

// @proves s-p6k2nw
// @proves s-e3q7mk
// @proves s-f2d816
/* {#ut-i8l6dd} */ test( "rejects invalid tags and safely appends into an existing tagged destination", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep.\n";
    a.faAdd( "#s-aaaaaa", "spec/a.md", sText, 0, sText.length );
    expect( a.fz([ "#s-zzzzzz", "out.md" ]).nExit ).toBe( 1 );
    expect( a.fz([ "#s-aaaaaa", "out.md", "#s-aaaaaa", "other.md" ]).nExit )
      .toBe( 1 );
    const aIndexFailure = a.fz([ "#s-aaaaaa", "out.md" ], {
      faLookupIndex: () => ({ aCache: null, sProblem: "index unavailable" })
    });
    expect( aIndexFailure.nExit ).toBe( 1 );
    expect( aIndexFailure.sErr ).toContain( "index unavailable" );
    a.maEntry.set( "#p-bbbbbb", [
      { ...a.maEntry.get( "#s-aaaaaa" )[0], sId: "#p-bbbbbb" },
      { ...a.maEntry.get( "#s-aaaaaa" )[0], sId: "#p-bbbbbb" }
    ]);
    expect( a.fz([ "#p-bbbbbb", "out.md" ]).nExit ).toBe( 1 );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/a.md" ), "utf8" ))
      .toBe( sText );
    expect( fs.existsSync( path.join( a.sRoot, "out.md" ))).toBe( false );

    const b = faProject();
    try{
      const sDestinationText = "{#p-bbbbbb >target.md} Already tagged.\n";
      b.faAdd( "#s-aaaaaa", "spec/source.md", sText, 0, sText.length );
      b.faAdd( "#p-bbbbbb", "out.md", sDestinationText, 0,
        sDestinationText.length );
      const aTaggedDestination = b.fz([ "#s-aaaaaa", "out.md" ]);
      expect( aTaggedDestination.nExit ).toBe( 0, aTaggedDestination.sErr );
      expect( fs.readFileSync( path.join( b.sRoot, "spec/source.md" ), "utf8" ))
        .toBe( "" );
      expect( fs.readFileSync( path.join( b.sRoot, "out.md" ), "utf8" ))
        .toContain( sText.trim() );
      expect( fs.readFileSync( path.join( b.sRoot, "out.md" ), "utf8" ))
        .toContain( sDestinationText.trim() );
      b.faAdd( "#s-aaaaaa", "spec/source.md", sText, 0, sText.length );
      const sPriorAndSelected = "{#s-cccccc <m-111111} Prior.\n"
        + "{#p-dddddd >target.md} Selected.\n";
      b.faAdd( "#s-cccccc", "spec/pair.md", sPriorAndSelected, 0,
        sPriorAndSelected.indexOf( "{#p-dddddd" ));
      b.maEntry.set( "#p-dddddd", [{
        sId: "#p-dddddd", sPath: "spec/pair.md", nLine: 2, nEndLine: 2,
        sArtifactKind: "marker",
        nStartOffset: sPriorAndSelected.indexOf( "{#p-dddddd" ),
        nEndOffset: sPriorAndSelected.length, bSide: false
      }]);
      const aPrior = b.fz([ "#p-dddddd", "spec/new.md" ]);
      expect( aPrior.nExit ).toBe( 1 );
      expect( aPrior.sErr ).toContain( "preceding #s-cccccc" );

      const sOther = "{#p-eeeeee >target.md} Other.\n";
      b.faAdd( "#p-eeeeee", "spec/other.md", sOther, 0, sOther.length );
      const aMoveIntoSource = b.fz([
        "#s-aaaaaa", "spec/other.md", "#p-eeeeee", "spec/end.md"
      ]);
      expect( aMoveIntoSource.sErr ).toContain( "also a source in this batch" );

      const sMixed = "// implementation content\n";
      fs.mkdirSync( path.join( b.sRoot, "src" ), { recursive: true });
      fs.writeFileSync( path.join( b.sRoot, "src/implementation.js" ), sMixed );
      b.maEntry.set( "#im-1234abcd", [{
        sId: "#im-1234abcd", sPath: "src/implementation.js",
        nLine: 1, nEndLine: 1, sArtifactKind: "implementation",
        nStartOffset: 0, nEndOffset: sMixed.length, bSide: false
      }]);
      const aMixedDestination = b.fz([
        "#s-aaaaaa", "spec/mixed.md", "#im-1234abcd", "spec/mixed.md"
      ]);
      expect( aMixedDestination.sErr ).toContain( "cannot mix marker payloads" );
    }
    finally{ fClean( b );}

    const c = faProject();
    try{
      const sOverlap = "{#s-cccccc <m-111111} First.\n"
        + "{#p-dddddd >target.md} Second.\n";
      c.faAdd( "#s-cccccc", "spec/overlap.md", sOverlap, 0,
        sOverlap.indexOf( "{#p-dddddd" ));
      c.maEntry.set( "#p-dddddd", [{
        sId: "#p-dddddd", sPath: "spec/overlap.md", nLine: 1,
        nEndLine: 2, sArtifactKind: "marker", nStartOffset: 10,
        nEndOffset: sOverlap.length, bSide: false
      }]);
      const aOverlap = c.fz([ "#s-cccccc", "#p-dddddd", "out.md" ]);
      expect( aOverlap.nExit ).toBe( 1 );
      expect( aOverlap.sErr ).toContain( "overlapping spans" );
      const sAnother = "{#p-eeeeee >target.md} Other.\n";
      c.faAdd( "#p-eeeeee", "spec/other.md", sAnother, 0, sAnother.length );
      const aBatchCycle = c.fz([
        "#s-cccccc", "spec/other.md", "#p-eeeeee", "spec/end.md"
      ]);
      expect( aBatchCycle.nExit ).toBe( 1 );
      expect( aBatchCycle.sErr ).toContain( "also a source in this batch" );
    }
    finally{ fClean( c );}
  }
  finally{ fClean( a );}
})

// @proves s-8q1m3f
/* {#ut-r8m4vc} */ test( "reports dirty-worklist failure and rollback failure after replacement", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep unchanged.\n";
    a.faAdd( "#s-aaaaaa", "spec/a.md", sText, 0, sText.length );
    let bRestoreCalled = false;
    const aResult = a.fz([ "#s-aaaaaa", "spec/moved.md" ], {
      faAddDirty: () => ({ sProblem: "simulated worklist failure" }),
      fsRestoreFiles: () => {
        bRestoreCalled = true;
        return "spec/a.md: simulated restore failure";
      }
    });
    expect( aResult.nExit ).toBe( 1 );
    expect( aResult.sErr ).toContain( "dirty worklist update failed" );
    expect( aResult.sErr ).toContain( "rollback failed" );
    expect( bRestoreCalled ).toBe( true );
    expect( aResult.sOut ).toBe( "" );
  }
  finally{ fClean( a );}
})

// @proves s-8q1m3f
/* {#ut-r8m4vd} */ test( "reports cache-update failure and rollback failure after replacement", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep unchanged.\n";
    a.faAdd( "#s-aaaaaa", "spec/a.md", sText, 0, sText.length );
    const aResult = a.fz([ "#s-aaaaaa", "spec/moved.md" ], {
      fInvalidateCachedFiles: () => { throw new Error( "simulated cache failure" );},
      fsRestoreFiles: () => "spec/a.md: simulated restore failure"
    });
    expect( aResult.nExit ).toBe( 1 );
    expect( aResult.sErr ).toContain( "cache update failed" );
    expect( aResult.sErr ).toContain( "simulated cache failure" );
    expect( aResult.sErr ).toContain( "rollback failed" );
    expect( aResult.sOut ).toBe( "" );
  }
  finally{ fClean( a );}
})

// @proves s-8q1m3f
/* {#ut-r8m4ve} */ test( "reports failure to remove a newly-created file during rollback", () => {
  const sPath = path.join( sDirTmp, "concord-move-rollback-new-file" );
  const fRemove = jest.spyOn( fs, "rmSync" ).mockImplementationOnce(() => {
    throw new Error( "simulated unlink failure" );
  });
  try{
    expect( fsRestoreFiles( new Map([[ sPath, null ]] ))).toBe(
      `${sPath}: simulated unlink failure`
    );
  }
  finally{
    fRemove.mockRestore();
  }
})
