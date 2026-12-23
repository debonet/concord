"use strict";

const fs = require( "fs" );
const path = require( "path" );
const childProcess = require( "child_process" );
const { ConfigReader } = require( "../../project-index/scripts/concord-config.js" );
const {
  Proposer
} = require( "../scripts/link-propose-evidence.js" );
const {
  fsProblemForArgs, fsTextConfirm, fzConfirmBad, fzRun, fzPropose, fzMain,
  fzWrite
} = require( "../scripts/link-propose.js" );
const { LinkWriter } = require( "../scripts/link-propose-apply.js" );
const {
  fsDirTree, fsHashOf, fsText, faSnapshot
} = require( "../../../test/link-propose-fixture.js" );

// @proves s-ner018
/* {#ut-gzhv64} */ test( "link-propose error helpers identify paths and report malformed lines", () => {
  const reading = {
    vsPathSpec: [ "specs/known.md" ],
    vsPathImpl: [ "src/known.js" ],
    fsPathRel: ( sPath ) => path.posix.normalize( sPath )
  };
  expect( fsProblemForArgs( reading, {
    sPathSpec: "specs/missing.md", sMode: "propose", sPath: null
  })).toBe( "no spec at specs/missing.md" );
  expect( fsProblemForArgs( reading, {
    sPathSpec: null, sMode: "--file", sPath: "src/missing.js"
  })).toBe( "no implementation file at src/missing.js" );
  expect( fsProblemForArgs( reading, {
    sPathSpec: "specs/known.md", sMode: "propose", sPath: null
  })).toBeNull();

  const sDirTmp = path.join( __dirname, "../../../tmp" );
  fs.mkdirSync( sDirTmp, { recursive: true });
  const sDir = fs.mkdtempSync( path.join( sDirTmp, "link-propose-confirm-" ));
  try{
    fs.writeFileSync( path.join( sDir, "confirm.txt" ), "contents\n" );
    expect( fsTextConfirm( sDir, "confirm.txt" )).toBe( "contents\n" );
    expect( fsTextConfirm( sDir, "missing.txt" )).toBeNull();
  } finally{
    fs.rmSync( sDir, { recursive: true, force: true });
  }

  const vsErr = [];
  expect( fzConfirmBad({ sPath: "confirm.txt" }, {
    vaBad: [
      { nLine: 2, sLine: "bad line" },
      { nLine: 5, sLine: "also bad" }
    ]
  }, ( sErr ) => vsErr.push( sErr ))).toBe( 1 );
  expect( vsErr ).toEqual([
    "link-propose: confirm.txt:2 is malformed: bad line\n",
    "link-propose: confirm.txt:5 is malformed: also bad\n"
  ]);
});

// @proves s-ner018
// @proves s-5eou7w
// @proves s-tq6by8
/* {#ut-3g4d2l} */ test( "fzRun reports bad paths and dispatches readable apply files", () => {
  const sDir = fsDirTree({
    "specs/alpha.md": "# Alpha\n\n* {#s-aaaaa1} Alpha adds two values.\n",
    "src/sum.js": "module.exports = ( a, b ) => a + b;\n",
    "test/sum.test.js": [
      "// @proves @@s-aaaaa1",
      '/* {#ut-sum001} */ test( "adds", () => {',
      "  expect( 1 + 2 ).toBe( 3 );", "});", ""
    ].join( "\n" )
  });
  const aRead = new ConfigReader( sDir ).faConfig();
  expect( aRead.sProblem ).toBeNull();
  const fRun = ( vsArg ) => {
    const aOut = { sOut: "", sErr: "" };
    const z = fzRun(
      sDir, aRead.aConfig, require( "../scripts/link-propose.js" ).faArgs( vsArg ),
      {
        fWrite: ( s ) => { aOut.sOut += s;},
        fWriteErr: ( s ) => { aOut.sErr += s;}
      }
    );
    return { ...aOut, z };
  };

  [
    [ "specs/missing.md", "no spec at specs/missing.md" ],
    [ "--file", "src/missing.js", "no implementation file at src/missing.js" ],
    [ "--apply", "missing-confirm.txt", "cannot read missing-confirm.txt" ]
  ].forEach(( vaCase ) => {
    const aRun = fRun( vaCase.slice( 0, vaCase.length - 1 ));
    expect([ aRun.z, aRun.sOut, aRun.sErr ]).toEqual([
      2, "", "link-propose: " + vaCase[ vaCase.length - 1 ] + "\n"
    ]);
  });

  const sConfigPath = path.join( sDir, "concord.json" );
  const sConfigBefore = fs.readFileSync( sConfigPath, "utf8" );
  fs.writeFileSync( sConfigPath, "{ invalid json\n" );
  const aUnreadableProject = fRun([ "--evaluate" ]);
  expect([ aUnreadableProject.z, aUnreadableProject.sOut ])
    .toEqual([ 2, "" ]);
  expect( aUnreadableProject.sErr ).toMatch(/^link-propose: .+\n$/);
  expect( fs.readFileSync( sConfigPath, "utf8" )).toBe( "{ invalid json\n" );
  fs.writeFileSync( sConfigPath, sConfigBefore );

  fs.writeFileSync( path.join( sDir, "confirm.txt" ), "not a verdict\n" );
  const aMalformed = fRun([ "--apply", "confirm.txt" ]);
  expect([ aMalformed.z, aMalformed.sOut, aMalformed.sErr ]).toEqual([
    1, "", "link-propose: confirm.txt:1 is malformed: not a verdict\n"
  ]);

  const sHash = fsHashOf({
    "specs/alpha.md": "# Alpha\n\n* {#s-aaaaa1} Alpha adds two values.\n"
  }, "s-aaaaa1");
  fs.writeFileSync(
    path.join( sDir, "confirm.txt" ),
    "y s-aaaaa1 hash=" + sHash + " src/sum.js\n"
  );
  const aBefore = faSnapshot( sDir );
  const aApply = fRun([ "--apply", "confirm.txt" ]);
  expect( aApply.z ).toBe( 0 );
  expect( fsText( sDir, "src/sum.js" )).toBe(
    "// @implements s-aaaaa1\n"
      + "module.exports = ( a, b ) => a + b;\n"
  );
  const aAfter = faSnapshot( sDir );
  expect( Object.keys( aAfter ).filter(( sPath ) => (
    aAfter[ sPath ] !== aBefore[ sPath ]
  ))).toEqual([ "src/sum.js" ]);
});

// @proves s-kx8ajy
/* {#ut-iv8h2r} */ test( "fzRun refuses every malformed confirm line without writing", () => {
  const aasFile = {
    "specs/alpha.md": "# Alpha\n\n* {#s-aaaaa1} Alpha adds two values.\n",
    "src/sum.js": "module.exports = ( a, b ) => a + b;\n",
    "test/sum.test.js": [
      "// @proves @@s-aaaaa1",
      '/* {#ut-sum001} */ test( "adds", () => {',
      "  expect( 1 + 2 ).toBe( 3 );", "});", ""
    ].join( "\n" )
  };
  const sDir = fsDirTree( aasFile );
  const sRef = "s-aaaaa1 hash=" + fsHashOf( aasFile, "s-aaaaa1" );
  fs.writeFileSync( path.join( sDir, "confirm.txt" ), [
    "y " + sRef + " src/sum.js",
    "maybe " + sRef + " src/doc.js",
    "y s-aaaaa1 src/doc.js",
    " y " + sRef + " src/doc.js",
    ""
  ].join( "\n" ));
  const aBefore = faSnapshot( sDir );
  const aRead = new ConfigReader( sDir ).faConfig();
  expect( aRead.sProblem ).toBeNull();
  const aOut = { sOut: "", sErr: "" };

  const z = fzRun( sDir, aRead.aConfig, {
    sMode: "--apply", sPath: "confirm.txt", sPathSpec: null, nTop: null
  }, {
    fWrite: ( s ) => { aOut.sOut += s;},
    fWriteErr: ( s ) => { aOut.sErr += s;}
  });

  expect([ z, aOut.sOut, aOut.sErr ]).toEqual([
    1,
    "",
    "link-propose: confirm.txt:2 is malformed: maybe " + sRef + " src/doc.js\n"
      + "link-propose: confirm.txt:3 is malformed: y s-aaaaa1 src/doc.js\n"
      + "link-propose: confirm.txt:4 is malformed:  y " + sRef + " src/doc.js\n"
  ]);
  expect( faSnapshot( sDir )).toEqual( aBefore );
});

// @proves s-8qvv6k
// @proves s-xtahx4
// @proves s-u56cnv
// @proves s-x0jvzk
// @proves s-hydx73
/* {#ut-29e5up} */ test( "fzMain validates settings and usage without starting other processes", () => {
  const sDir = fsDirTree({
    "specs/alpha.md": "# Alpha\n\n* {#s-aaaaa1} Alpha adds two values.\n",
    "src/sum.js": "module.exports = ( a, b ) => a + b;\n",
    "test/sum.test.js": [
      "// @proves @@s-aaaaa1",
      '/* {#ut-sum001} */ test( "adds", () => {',
      "  expect( 1 + 2 ).toBe( 3 );", "});", ""
    ].join( "\n" )
  });
  const vsProcessMethod = [
    "spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync",
    "fork"
  ];
  const vxSpy = vsProcessMethod.map(( sMethod ) => (
    jest.spyOn( childProcess, sMethod )
  ));
  const fRun = ( vsArg ) => {
    const aOut = { sOut: "", sErr: "" };
    const z = fzMain(
      vsArg, sDir,
      ( s ) => { aOut.sOut += s;}, ( s ) => { aOut.sErr += s;}
    );
    return { ...aOut, z };
  };

  try{
    [ [], [ "--file", "src/sum.js" ], [ "--evaluate" ] ].forEach(( vsArg ) => {
      expect( fRun( vsArg ).z ).toBe( 0 );
    });
    [ [ "--bogus" ], [ "specs/alpha.md", "specs/alpha.md" ],
      [ "--top", "0" ], [ "--file" ], [ "--apply" ] ].forEach(( vsArg ) => {
      const aRun = fRun( vsArg );
      expect([ aRun.z, aRun.sOut ]).toEqual([ 2, "" ]);
      expect( aRun.sErr ).toMatch( /^usage: concord link-propose/ );
    });

    const aBefore = faSnapshot( sDir );
    fs.writeFileSync( path.join( sDir, "concord.json" ), "{ bad json" );
    const aBadConfig = fRun([]);
    expect([ aBadConfig.z, aBadConfig.sOut ]).toEqual([ 2, "" ]);
    expect( aBadConfig.sErr ).toMatch( /concord\.json/ );
    fs.unlinkSync( path.join( sDir, "concord.json" ));
    const aMissingConfig = fRun([]);
    expect([ aMissingConfig.z, aMissingConfig.sOut ]).toEqual([ 2, "" ]);
    expect( aMissingConfig.sErr ).toMatch( /concord\.json/ );
    expect( faSnapshot( sDir )).toEqual( Object.fromEntries(
      Object.entries( aBefore ).filter(([ sPath ]) => sPath !== "concord.json" )
    ));
    vxSpy.forEach(( xSpy ) => expect( xSpy ).not.toHaveBeenCalled());
  } finally{
    vxSpy.forEach(( xSpy ) => xSpy.mockRestore());
  }
});

// @proves s-5eou7w
// @proves s-vmwsli
// @proves s-ysdk89
// @proves s-q6rk4n
/* {#ut-ik48hd} */ test( "fzWrite dispatches both writing modes and filters tested-by files", () => {
  const fvaCodeReferenceResolved = jest.fn();
  const reading = {
    sDirRoot: path.join( __dirname, "../../.." ),
    aModel: {
      aLines: { vaImplements: [
        { sId: "s-first1", sPath: "src/z.js" },
        { sId: "s-second", sPath: "src/a.js" },
        { sId: "s-first1", sPath: "src/z.js" },
        { sId: "s-third", sPath: "src/other.js" }
      ] },
      avaMarkerForId: new Map([
        [ "s-first1", [{ sPath: "specs/alpha.md" }] ],
        [ "s-second", [{ sPath: "specs/alpha.md" }] ],
        [ "s-third", [{ sPath: "specs/beta.md" }] ]
      ])
    },
    asTextForPath: new Map(),
    vsPathImpl: [ "src/a.js", "src/other.js", "src/z.js" ],
    fEvidence: () => ({}),
    fvaCodeReferenceResolved
  };
  const xApply = jest.spyOn( LinkWriter.prototype, "fApply" )
    .mockImplementation(function( sPath, vaLine ){
      this.acCount.added += vaLine.length;
      this.vsOut.push( "apply: " + sPath );
    });
  const xTestedBy = jest.spyOn( LinkWriter.prototype, "fTestedBy" )
    .mockImplementation(function( vsPath ){
      this.acCount.tested += vsPath.length;
      this.vsOut.push( "tested-by: " + vsPath.join( "," ));
    });
  const vsOut = [];
  const aOut = { fWrite: ( s ) => vsOut.push( s ) };

  try{
    const vaLine = [{ sVerdict: "y", sId: "s-first1", sPath: "src/z.js" }];
    expect( fzWrite(reading, {
      sMode: "--apply", sPath: "confirm.txt", sPathSpec: null
    }, aOut, { vaLine })).toBe( 0 );
    expect( xApply ).toHaveBeenCalledWith( "confirm.txt", vaLine );
    expect( xApply.mock.instances[ 0 ].fvaCodeReferenceResolved )
      .toBe( fvaCodeReferenceResolved );
    expect( xTestedBy ).not.toHaveBeenCalled();
    expect( vsOut ).toEqual([
      "apply: confirm.txt\nApplied: 1 added, 0 re-stamped, 0 tested-by, "
        + "0 skipped, 0 refused\n"
    ]);

    vsOut.length = 0;
    expect( fzWrite(reading, {
      sMode: "--tested-by", sPath: null, sPathSpec: "specs/alpha.md"
    }, aOut, null )).toBe( 0 );
    expect( xTestedBy ).toHaveBeenCalledWith([ "src/a.js", "src/z.js" ]);
    expect( vsOut ).toEqual([
      "tested-by: src/a.js,src/z.js\nApplied: 0 added, 0 re-stamped, "
        + "2 tested-by, 0 skipped, 0 refused\n"
    ]);
  } finally{
    xApply.mockRestore();
    xTestedBy.mockRestore();
  }
});
