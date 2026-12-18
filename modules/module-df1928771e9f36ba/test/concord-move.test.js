"use strict";

const fs = require( "fs" );
const os = require( "os" );
const path = require( "path" );
const crypto = require( "crypto" );
const { fzMain, faGroups, fzAtomicReplace, faTestPayloadBytes } = require(
  "../scripts/concord-move.js"
);

const sDirTmp = path.resolve( __dirname, "../../../tmp" );
fs.mkdirSync( sDirTmp, { recursive: true });

const faProject = () => {
  const sRoot = fs.mkdtempSync( path.join( sDirTmp, "concord-move-" ));
  const maEntry = new Map();
  const fzIndex = () => ({
    aCache: { vaById: Array.from( maEntry, ([ sId, va ]) => [ sId, va ]) },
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

// @proves s-rm0012
// @proves s-rm0013
// @proves s-rm0017
/* {#ut-rm2c4d} */ test( "invalidates Concord indexes after a successful move", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa} A statement.\n";
    a.faAdd( "#s-aaaaaa", "spec/source.md", sText, 0, sText.length );
    let cInvalidated = 0;
    const aResult = a.fz([ "#s-aaaaaa", "spec/destination.md" ], {
      fClearCache: () => { cInvalidated++; }
    });
    expect( aResult.nExit ).toBe( 0 );
    expect( cInvalidated ).toBe( 1 );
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
    const sOne = "{#s-aaaaaa <m-111111} First.";
    const sTwo = "{#p-bbbbbb >target.md} Second.";
    a.faAdd( "#s-aaaaaa", "spec/one.md", sOne, 0, sOne.length );
    a.faAdd( "#p-bbbbbb", "spec/two.md", sTwo, 0, sTwo.length );
    const aResult = a.fz([
      "#s-aaaaaa", "#p-bbbbbb", "spec/moved.md"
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
      .toBe( sText );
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
      .toBe( sText.slice( 0, nEnd + 1 ));
    expect( fs.readFileSync( path.join( a.sRoot, "src/source.js" ), "utf8" ))
      .toBe( "\nconst helperForFollowingTests = true;\n" );
    expect( faTestPayloadBytes({ nStartOffset: 0, nEndOffset: nEnd }, sText )
      .toString( "utf8" )).toBe( sText.slice( 0, nEnd + 1 ));
  }
  finally{ fClean( a );}
})

// @proves s-p6k2nw
// @proves s-e3q7mk
/* {#ut-i8l6dd} */ test( "rejects missing, duplicate and ambiguous tags without changes", () => {
  const a = faProject();
  try{
    const sText = "{#s-aaaaaa <m-111111} Keep.\n";
    a.faAdd( "#s-aaaaaa", "spec/a.md", sText, 0, sText.length );
    expect( a.fz([ "#s-zzzzzz", "out.md" ]).nExit ).toBe( 1 );
    expect( a.fz([ "#s-aaaaaa", "out.md", "#s-aaaaaa", "other.md" ]).nExit )
      .toBe( 1 );
    a.maEntry.set( "#p-bbbbbb", [
      { ...a.maEntry.get( "#s-aaaaaa" )[0], sId: "#p-bbbbbb" },
      { ...a.maEntry.get( "#s-aaaaaa" )[0], sId: "#p-bbbbbb" }
    ]);
    expect( a.fz([ "#p-bbbbbb", "out.md" ]).nExit ).toBe( 1 );
    expect( fs.readFileSync( path.join( a.sRoot, "spec/a.md" ), "utf8" ))
      .toBe( sText );
    expect( fs.existsSync( path.join( a.sRoot, "out.md" ))).toBe( false );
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
  }
  finally{ fClean( a );}
})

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
      [ sOne, Buffer.from( "new one" ) ], [ sTwo, Buffer.from( "new two" ) ]
    ]), aFs );
    expect( aResult.sProblem ).toContain( "simulated rename failure" );
    expect( fs.readFileSync( sOne, "utf8" )).toBe( "old one" );
    expect( fs.readFileSync( sTwo, "utf8" )).toBe( "old two" );
    expect( fs.readdirSync( a.sRoot ).sort()).toEqual([ "one.txt", "two.txt" ]);
  }
  finally{ fClean( a );}
})
