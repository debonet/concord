"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );

const {
  sPathConcord,
  fzCommandInProcess, fzCleanCache,
  fWriteConcord, fsWithoutConcordTiming
} = require( "./concord-fixture.js" );
const { fvnLineStart, fnLineAt } = require( "../modules/module-df1928771e9f36ba/artifact-model/scripts/source-text-utilities.js" );
const {
  faObservations, fsLineForTargetQuery, fsStatusForQuery, fvaLikeForLine
} = require(
  "../modules/module-a8976e5bcf0afaf4/scripts/observations.js"
);

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join(
  sDirRepo, "tmp", "observations-" + process.pid
);

const sTitleBad = "malformed observation entries";
const sTitleDangling = "dangling observation citations";
const sTitleObs = "observations (";
const sTitleLike = "observation-like text in rules files";
const vsTitleObs = [ sTitleBad, sTitleDangling, sTitleObs, sTitleLike ];

const aSettingsObs = {
  observations_file: "observations.md",
  rules_files: [ "AGENTS.md", "CLAUDE.md" ]
};

const fsHash = ( sText ) => (
  crypto.createHash( "sha1" ).update( sText, "utf8" ).digest( "hex" )
    .slice( 0, 7 )
);

const fsWithTestIds = ( sPath, sBody ) => {
  if( !/^test\/.*\.test\.js$/.test( sPath )){ return sBody;}
  const sPrefix = crypto.createHash( "sha1" ).update( sPath ).digest( "hex" )
    .slice( 0, 3 );
  let nId = 0;
  return sBody.split( "\n" ).map(( sLine ) => sLine.replace(
    /^(\s*)(?=(?:test|it)\s*\()/g,
    ( sMatch ) => {
      nId++;
      return sMatch + `/* {#it-${sPrefix}${nId.toString( 36 ).padStart( 3, "0" )}} */ `;
    }
  )).join( "\n" );
};

const fWriteFile = ( sPathRel, sBody ) => {
  const sPath = path.join( sDirFixture, sPathRel );
  fs.mkdirSync( path.dirname( sPath ), { recursive: true });
  fs.writeFileSync( sPath, fsWithTestIds( sPathRel, sBody ));
};

const fWriteTree = ( asBodyForPath, aSettings, aOptions = {}) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord(
    sDirFixture, aSettings === undefined ? aSettingsObs : aSettings
  );
  Object.entries( asBodyForPath ).forEach(([ sPathRel, sBody ]) => (
    fWriteFile( sPathRel, sBody )
  ));
  if( aOptions.bSeedIntegrity !== false ){
    const aRemap = spawnSync(
      process.execPath, [ sPathConcord, "remap" ], {
        cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024
      }
    );
    if( aRemap.error ){ throw aRemap.error;}
  }
};

const fsRead = ( sPathRel ) => fs.readFileSync(
  path.join( sDirFixture, sPathRel ), "utf8"
);

const faRun = ( vsArg ) => {
  fzCleanCache( sDirFixture );
  const aResult = spawnSync(
    process.execPath,
    [ sPathConcord ].concat( vsArg),
    { cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return {
    cExit: aResult.status,
    sStdout: aResult.stdout,
    sStderr: fsWithoutConcordTiming( aResult.stderr )
  };
};

const faRunInProcess = ( vsArg ) => {
  let sStdout = "";
  let sStderr = "";
  const cExit = fzCommandInProcess(
    vsArg, sDirFixture,
    ( sText ) => { sStdout += sText; },
    ( sText ) => { sStderr += sText; }
  );
  return {
    cExit,
    sStdout: sStdout,
    sStderr
  };
};

const fvsLineInSection = ( sOut, sTitle ) => {
  const vsLine = sOut.split( "\n" );
  const nStart = vsLine.findIndex(( sLine ) => sLine.startsWith( sTitle ));
  if( nStart < 0 ){ return null;}
  const nEnd = vsLine.findIndex(( sLine, n ) => (
    n > nStart && !sLine.startsWith( "  " )
  ));
  return vsLine.slice( nStart + 1, nEnd ).map(( sLine ) => sLine.slice( 2 ));
};

const fsLineCount = ( sOut ) => sOut.split( "\n" ).find(( sLine ) => (
  sLine.startsWith( "Observations: " )
));

const vsTreeFile = () => fs.readdirSync( sDirFixture, { recursive: true })
  .map(( sPath ) => path.join( sDirFixture, sPath ))
  .filter(( sPath ) => {
    const sPathRel = path.relative( sDirFixture, sPath );
    return !sPathRel.startsWith( path.join( "tmp", "concord", "cache" )
        + path.sep )
      && !sPathRel.startsWith( path.join( ".git", "concord", "cache" )
        + path.sep );
  })
  .filter(( sPath ) => fs.statSync( sPath ).isFile())
  .sort()
  .map(( sPath ) => sPath + "\n" + fs.readFileSync( sPath, "utf8" ));

const asText = {
  ruleProved: "A rule a test proves.",
  ruleUnproved: "A rule no test proves.",
  check: "**Do:** open it. **Look for:** it opens.",
  root: "A root rule.",
  conclusion: "Its conclusion.",
  guide: "Write it so."
};

const asHash = Object.fromEntries( Object.entries( asText ).map((
  [ sKey, sText ]
) => [ sKey, fsHash( sText )]));

const fsSpecA = ( vsExtra ) => [
  "# A",
  "",
  "## API",
  "",
  "* {#s-obs001} " + asText.ruleProved,
  "* {#s-obs002} " + asText.ruleUnproved,
  "* {#i-obs003} " + asText.check,
  "* {#s-obs005} " + asText.root,
  "* {#s-obs006 <s-obs005} " + asText.conclusion,
  "* {#g-obs004 for=fixer via=prompt} " + asText.guide
].concat( vsExtra || [], [ "" ]).join( "\n" );

const sTestA = [
  "// @proves s-obs001",
  "// @proves s-obs006",
  "test( \"proves the rules\", () => {} );",
  "// cites [o-opn001]",
  ""
].join( "\n" );

const sScriptX = [
  "// @checks i-obs003@" + asHash.check,
  "// a comment citing [o-ret001]",
  "const s = \"a literal [o-zzz002]\";",
  ""
].join( "\n" );

const sObsFull = [
  "# Fixture observations",
  "",
  "Preamble {#o-pre001} cites [o-pre001].",
  "",
  "## {#o-ret001 >s-obs001,s-obs005} A retirable observation",
  "",
  "What was seen, where, and what it cost.",
  "",
  "### A subheading in its body",
  "",
  "## {#o-pen001 >s-obs002,s-obs001,s-obs006} A pending observation",
  "## {#o-hnd001 >i-obs003@" + asHash.check + "} A hand-checked observation",
  "## {#o-hns001 >i-obs003@" + asHash.check + "} A hand check a spec cites",
  "## {#o-opn001} An open observation",
  "## {#o-?} A placeholder observation",
  "",
  "```text",
  "## {#o-fen001} Not an entry inside a fence",
  "```",
  ""
].join( "\n" );

const sAgentsFull = [
  "# Rules",
  "",
  "* Run the check. [o-pen001]",
  "* A rule resting on a hand check. [o-hnd001]",
  "* Seen Again on 2026-10-30; the test is flaky, red once, then fixed.",
  "* RULING (CEO) 2026-10-30: \"again\"",
  "* A `RULING (architect)` note: unexplained.",
  "* Not a date: 12026-10-301 nor flakes nor refixed.",
  "* Run it again; the boundary is fixed; this is an unexplained red.",
  "",
  "```sh",
  "echo 2026-10-30 again [o-zzz004]",
  "```",
  "Also `[o-zzz005]` in a span.",
  ""
].join( "\n" );

const fWriteFull = () => fWriteTree({
  "specs/a.md": fsSpecA([
    "* A spec line citing [o-ret001] and [o-hns001], and `[o-zzz001]` "
      + "in a span."
  ]),
  "test/a.test.js": sTestA,
  "scripts/x.js": sScriptX,
  "scripts/without-citation.js": "const value = 1;\n",
  "scripts/notes.md": "A note citing [o-zzz006].\n",
  "other/y.js": "// outside every read directory [o-zzz007]\n",
  "docs/notes.md": "A document citing [o-zzz003].\n",
  "README.md": "A readme citing [o-zzz008].\n",
  "observations.md": sObsFull,
  "AGENTS.md": sAgentsFull
});

const vsObsFull = [
  "observations.md:5  o-ret001  A retirable observation  retirable  cited 2",
  "observations.md:11  o-pen001  A pending observation  pending  cited 1",
  "  s-obs002  unproved",
  "observations.md:12  o-hnd001  A hand-checked observation  pending  cited 1",
  "  i-obs003  not passed, hand check cited from a rules file",
  "observations.md:13  o-hns001  A hand check a spec cites  pending  cited 1",
  "  i-obs003  not passed",
  "observations.md:14  o-opn001  An open observation  open  cited 1",
  "observations.md:15  minted  A placeholder observation  open  "
    + "cited 0"
];

afterAll(() => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
});

// @proves s-hj6k2p
// @proves s-613a7a
/* {#it-i2y4h4} */ test( "target query distinguishes unresolved, current and stale targets", () => {
  const aMarker = { sHash: "1234567" };
  const aKit = { fbSatisfied: () => true };
  expect( fsLineForTargetQuery({
    bForm: false, sTarget: "bad", sId: null, sStamp: null, aMarker: null
  }, aKit )).toBe(
    "target bad  does not resolve  unstamped  not stale  not satisfied"
  );
  expect( fsLineForTargetQuery({
    bForm: true, sTarget: "s-abc123", sId: "s-abc123", sType: "s",
    sStamp: null, aMarker
  }, aKit )).toBe(
    "target s-abc123  resolves  hash-free  not stale  satisfied"
  );
  expect( fsLineForTargetQuery({
    bForm: true, sTarget: "i-abc123@7654321", sId: "i-abc123",
    sType: "i", sStamp: "7654321", aMarker
  }, aKit )).toBe(
    "target i-abc123  resolves  stamped  stale  satisfied"
  );
});

// @proves s-cz0mnp
// @proves s-1vfjup
// @proves s-h8n2vf
// @proves s-6bdfc8
// @proves s-awl70k
// @proves s-fm48u9
// @proves s-7rzud7
// @proves s-s94pmp
// @proves s-xz2yo9
// @proves s-k9m4v2
// @proves s-q8d2nm
// @proves s-v4j8pk
describe( "observations — the list of observations (36)", () => {
  /* {#it-4exioy} */ test( "names each entry's line, id or placeholder, title, status and "
    + "citation count, each pending target and why, and ends with the "
    + "count line", () => {
    fWriteFull();
    const aRunInProcess = faRunInProcess(["diagnostics"]);
    const aRun = faRun(["diagnostics"]);
    expect( aRun.cExit ).toBe( 0 );
    expect( aRunInProcess.sStdout ).toBe( aRun.sStdout );
    const vsLine = fvsLineInSection( aRun.sStdout, sTitleObs ).map(( sLine ) => (
      sLine.replace( /observations\.md:15  o-[a-z0-9]{6}/, "observations.md:15  minted" )
    ));
    expect( vsLine ).toEqual( vsObsFull );
    expect( aRun.sStdout ).toContain( "observations (6):\n" );
    expect( fsLineCount( aRun.sStdout )).toBe( "Observations: 6, 1 retirable" );
    expect( aRun.sStdout ).not.toContain( "o-fen001" );
  });

  // @proves s-comu8t
  /* {#it-5ihk05} */ test( "PAIRED: once the hand check passes, the entry a spec cites is "
    + "retirable and the one a rules file cites stays pending", () => {
    fWriteFull();
    expect( faRun([ "query", "--pass", "i-obs003" ]).cExit ).toBe( 0 );
    const vsLine = fvsLineInSection( faRun(["diagnostics"]).sStdout, sTitleObs );
    expect( vsLine.filter(( sLine ) => /o-hnd001|o-hns001|i-obs003/.test( sLine )))
      .toEqual([
      "observations.md:12  o-hnd001  A hand-checked observation  pending  "
        + "cited 1",
      "  i-obs003  hand check cited from a rules file",
      "observations.md:13  o-hns001  A hand check a spec cites  retirable  "
        + "cited 1"
    ]);
    expect( fsLineCount( faRun(["diagnostics"]).sStdout ))
      .toBe( "Observations: 6, 2 retirable" );
  });

  /* {#it-6oen6t} */ test( "PAIRED: proving the unproved statement makes the entry retirable", () => {
    fWriteFull();
    fWriteFile( "test/b.test.js", [
      "// @proves s-obs002",
      "test( \"proves the other rule\", () => {} );",
      ""
    ].join( "\n" ));
    const vsLine = fvsLineInSection( faRun(["diagnostics"]).sStdout, sTitleObs );
    expect( vsLine[ 1 ]).toBe(
      "observations.md:11  o-pen001  A pending observation  retirable  cited 1"
    );
    expect( vsLine[ 2 ]).toMatch( /^observations\.md:12 / );
  });
});

// @proves s-uhmye6
// @proves s-h01tkj
// @proves s-535340
// @proves s-gk0bmt
// @proves s-lko4ia
// @proves s-m4ejnc
describe( "observations — citations and dangling citations (35)", () => {
  /* {#it-v28gdm} */ test( "reads citations in specs, rules files, the observations file and "
    + "code comments, outside spans, fences and literals, and names each "
    + "dangling one", () => {
    fWriteFull();
    const sOut = faRun(["diagnostics"]).sStdout;
    expect( fvsLineInSection( sOut, sTitleDangling )).toEqual([
      "observations.md:3  o-pre001"
    ]);
    [ "zzz001", "zzz002", "zzz003", "zzz004", "zzz005", "zzz006", "zzz007",
      "zzz008" ].forEach(( sBody ) => expect( sOut ).not.toContain( sBody ));

    const sCode = "// [o-cod001]\nconst sLiteral = \"[o-lit001]\";\n";
    const vcClass = Array.from( sCode, () => "c" );
    for( let n = 0; n < sCode.indexOf( "\n" ); n++ ){
      vcClass[ n ] = "m";
    }
    const aObservations = faObservations({
      vaSpec: [], vaRules: [], sTextObs: null,
      vaCode: [{ sPath: "scripts/x.js", sText: sCode }]
    }, {
      fvsClassForFile: () => vcClass,
      fvnLineStart,
      fnLineAt
    });
    expect( aObservations.vaCitation.map(( aCitation ) => aCitation.sId ))
      .toEqual([ "o-cod001" ]);
  });

  /* {#it-c67w6t} */ test( "PAIRED: the same text outside a span, a fence or a literal, and a "
    + "deleted entry, are dangling", () => {
    fWriteFull();
    fWriteFile( "AGENTS.md", sAgentsFull
      .replace( "`[o-zzz005]`", "[o-zzz005]" )
      .replace(
        "```sh\necho 2026-10-30 again [o-zzz004]\n```", "Seen [o-zzz004]"
      ));
    fWriteFile( "scripts/x.js", sScriptX.replace(
      "const s = \"a literal [o-zzz002]\";", "// [o-zzz002]"
    ));
    fWriteFile( "observations.md", sObsFull.replace(
      "## {#o-opn001} An open observation\n", ""
    ));
    expect( fvsLineInSection( faRun(["diagnostics"]).sStdout, sTitleDangling )).toEqual([
      "AGENTS.md:11  o-zzz004",
      "AGENTS.md:12  o-zzz005",
      "observations.md:3  o-pre001",
      "scripts/x.js:3  o-zzz002",
      "test/a.test.js:4  o-opn001"
    ]);
  });
});

const sObsMalformed = [
  "# Malformed",
  "",
  "## No marker here",
  "## {#o-?x} A bad placeholder",
  "## {#o-mal001}",
  "## {#o-mal002 >s-obs001, s-obs002} Spaced targets",
  "## {#o-mal003 >g-obs004} A guidance target",
  "## {#o-mal004 >s-zzz999} An unresolved target",
  "## {#o-mal005 >s-obs001,s-obs001} A target twice",
  "## {#o-dup001} First of two",
  "## {#o-dup001} Second of two",
  "## {#o-obs002} A body a spec marker holds",
  "## {#o-ABC123} An uppercase id",
  "## {#o-fuzz01X} An extended malformed id",
  "## {#o-ok0001} A well-formed entry",
  ""
].join( "\n" );

const fWriteMalformed = () => fWriteTree({
  "specs/a.md": fsSpecA(),
  "test/a.test.js": sTestA.replace( "// cites [o-opn001]\n", "" ),
  "scripts/x.js": sScriptX.replace( "// a comment citing [o-ret001]\n", "" ),
  "observations.md": sObsMalformed,
  "AGENTS.md": "# Rules\n\n* [o-mal004] [o-dup001] [o-nosuch] [o-fuzz01]\n"
});

// @proves s-733el5
// @proves s-oe1217
// @proves s-5ydvru
// @proves s-2bgqv8
// @proves s-pq2erf
// @proves s-cdycib
// @proves s-79nr8u
// @proves s-dirf89
// @proves s-99gqqj
// @proves s-lko4ia
describe( "observations — malformed entries (34)", () => {
  /* {#it-gr3ze5} */ test( "names the file, line, heading words and what is wrong of each, "
    + "lists only the well-formed one in (36), and a citation of a "
    + "malformed entry's id resolves", () => {
    fWriteMalformed();
    const aRun = faRun(["diagnostics"]);
    expect( aRun.cExit ).toBe( 0 );
    expect( faRunInProcess(["diagnostics"]).sStdout ).toBe( aRun.sStdout );
    expect( faRunInProcess([ "query", "--sid", "o-mal001" ]).sStdout ).toBe([
      "observations.md:5  o-mal001  {#o-mal001}",
      "status: malformed (empty title)",
      ""
    ].join( "\n" ));
    expect( faRunInProcess([ "query", "--sid", "o-mal002" ]).sStdout ).toContain(
      "status: malformed (target list in another form)"
    );
    expect( fvsLineInSection( aRun.sStdout, sTitleBad )).toEqual([
      "observations.md:3  No marker here  (heading does not open with an "
        + "observation marker)",
      "observations.md:4  {#o-?x} A bad placeholder  (heading does not open "
        + "with an observation marker)",
      "observations.md:5  {#o-mal001}  (empty title)",
      "observations.md:6  {#o-mal002 >s-obs001, s-obs002} Spaced targets  "
        + "(target list in another form)",
      "observations.md:7  {#o-mal003 >g-obs004} A guidance target  (target "
        + "g-obs004 names a line of type guidance (g))",
      "observations.md:8  {#o-mal004 >s-zzz999} An unresolved target  "
        + "(target s-zzz999 does not resolve)",
      "observations.md:9  {#o-mal005 >s-obs001,s-obs001} A target twice  "
        + "(target s-obs001 named twice)",
      "observations.md:10  {#o-dup001} First of two  (id held by two or more "
        + "entries)",
      "observations.md:11  {#o-dup001} Second of two  (id held by two or "
        + "more entries)",
      "observations.md:12  {#o-obs002} A body a spec marker holds  (id body "
        + "held by a spec marker)",
      "observations.md:13  {#o-ABC123} An uppercase id  (heading does not "
        + "open with an observation marker)",
      "observations.md:14  {#o-fuzz01X} An extended malformed id  (heading "
        + "does not open with an observation marker)"
    ]);
    expect( fvsLineInSection( aRun.sStdout, sTitleObs )).toEqual([
      "observations.md:15  o-ok0001  A well-formed entry  open  cited 0"
    ]);
    expect( fvsLineInSection( aRun.sStdout, sTitleDangling )).toEqual([
      "AGENTS.md:3  o-dup001",
      "AGENTS.md:3  o-nosuch",
      "AGENTS.md:3  o-fuzz01"
    ]);
  });
});

// @proves s-k7m8d0
// @proves s-q5c85w
/* {#it-citcfr} */ test( "ruling text is excluded from observation-like lines inside and outside code spans", () => {
  const aFile = { sPath: "AGENTS.md" };
  expect( fvaLikeForLine( aFile, "* RULING (CEO) 2026-10-30: again", 0 )).toEqual([]);
  expect( fvaLikeForLine( aFile, "* A `RULING (architect)` note: flaky", 1 )).toEqual([]);
  expect( fvaLikeForLine( aFile, "* Seen again on 2026-10-30", 2 )).toEqual([
    { sPath: "AGENTS.md", nLine: 3, sLine: "AGENTS.md:3  2026-10-30" }
  ]);
});

// @proves s-q5c85w
// @proves s-k7m8d0
// @proves s-b6pwed
describe( "observations — observation-like text in rules files (37)", () => {
  /* {#it-70hbx1} */ test( "names each line of a rules file outside fences holding a date or "
    + "an observation word, not a ruling's line, and a missing rules file",
  () => {
    fWriteFull();
    fWriteFile( "specs/b.md", "# B\n\nSeen again on 2026-10-30.\n" );
    expect( fvsLineInSection( faRun(["diagnostics"]).sStdout, sTitleLike )).toEqual([
      "AGENTS.md:5  2026-10-30, flaky, red once",
      "CLAUDE.md  (missing)"
    ]);
  });
});

// @proves s-l0wfl7
describe( "observations — when the lists are reported", () => {
  /* {#it-meszez} */ test( "a run with no argument reports (34) to (37) and exits 0; a run "
    + "with a spec path reports none and its exit code is unchanged", () => {
    fWriteMalformed();
    const aRunTree = faRun(["diagnostics"]);
    expect( aRunTree.cExit ).toBe( 0 );
    vsTitleObs.forEach(( sTitle ) => (
      expect( aRunTree.sStdout ).toContain( "\n" + sTitle )
    ));
    const aRunSpec = faRun([ "diagnostics", "specs/a.md" ]);
    vsTitleObs.forEach(( sTitle ) => (
      expect( aRunSpec.sStdout ).not.toContain( sTitle )
    ));
    expect( aRunSpec.sStdout ).not.toContain( "Observations: " );
    fWriteFile( "observations.md", "# Empty\n" );
    fWriteFile( "AGENTS.md", "# Rules\n" );
    const aRunClean = faRun([ "diagnostics", "specs/a.md" ]);
    expect( aRunSpec.cExit ).toBe( aRunClean.cExit );
  });
});

const fWriteGated = ( sObs, sAgents ) => fWriteTree({
  "specs/a.md": fsSpecA(),
  "test/a.test.js": sTestA.replace( "// cites [o-opn001]\n", "" ),
  "scripts/x.js": sScriptX.replace( "// a comment citing [o-ret001]\n", "" ),
  "observations.md": sObs,
  "AGENTS.md": sAgents
});

const sObsGated = [
  "# O",
  "",
  "## {#o-gat001 >s-obs002} A pending entry",
  "## {#o-gat002} An open entry",
  ""
].join( "\n" );

describe( "observations — the gate", () => {
  /* {#it-xz9t7y} */ test( "refuses on each malformed entry (34) and dangling citation (35)",
  () => {
    fWriteGated(
      sObsGated + "## No marker\n",
      "# Rules\n\n* Seen again on 2026-10-30. [o-gat001] [o-zzz009]\n"
    );
    const aRun = faRun([ "validate" ]);
    expect( aRun.cExit ).toBe( 1 );
    const vsGate = aRun.sStdout.trimEnd().split( "\n" );
    expect( vsGate ).toContain(
      "(34) observations.md:5  No marker  (heading does not open with an "
        + "observation marker)"
    );
    expect( vsGate ).toContain( "(35) AGENTS.md:3  o-zzz009" );
    expect( vsGate.some(( sLine ) => /\(66\).*no accepted module map/.test( sLine ))).toBe( true );
    expect( vsGate ).toContain( "(67) project declares no runtime coverage; add coverage settings and run concord spec-coverage" );
    expect( vsGate.at( -1 )).toMatch( /^Gate: refused, \d+ entries$/ );
  });

  /* {#it-wpnn8p} */ test( "PAIRED: pending and open entries and observation-like text pass",
  () => {
    fWriteGated(
      sObsGated,
      "# Rules\n\n* Seen again on 2026-10-30. [o-gat001] [o-gat002]\n"
    );
    const sReport = faRun(["diagnostics"]).sStdout;
    expect( fvsLineInSection( sReport, sTitleLike )).toHaveLength( 2 );
    expect( fsLineCount( sReport )).toBe( "Observations: 2, 0 retirable" );
    const aRun = faRun([ "validate" ]);
    expect( aRun.sStdout ).not.toMatch( /\(34\)|\(35\)/ );
    expect( aRun.sStdout ).toMatch( /Gate: refused, \d+ entries\n$/ );
    expect( aRun.cExit ).toBe( 1 );
  });
});

// @proves s-hj6k2p
// @proves s-l4dvnu
describe( "observations — the observation query", () => {
  /* {#it-cqme54} */ test( "--sid prints the entry's place, title, status, each target's "
    + "state and each citation, and exits 0", () => {
    fWriteFull();
    const aRunInProcess = faRunInProcess([ "query", "--sid", "o-pen001" ]);
    const aRun = faRun([ "query", "--sid", "o-pen001" ]);
    expect( aRunInProcess ).toEqual( aRun );
    expect( aRun.sStderr ).toBe( "" );
    expect( aRun.cExit ).toBe( 0 );
    expect( aRun.sStdout ).toBe([
      "observations.md:11  o-pen001  A pending observation",
      "status: pending",
      "target s-obs002  resolves  hash-free  not stale  not satisfied",
      "target s-obs001  resolves  hash-free  not stale  satisfied",
      "target s-obs006  resolves  hash-free  not stale  satisfied",
      "cited AGENTS.md:3",
      ""
    ].join( "\n" ));
    expect( faRun([ "query", "--sid", "o-ret001" ]).sStdout ).toBe([
      "observations.md:5  o-ret001  A retirable observation",
      "status: retirable",
      "target s-obs001  resolves  hash-free  not stale  satisfied",
      "target s-obs005  resolves  hash-free  not stale  satisfied",
      "cited scripts/x.js:2",
      "cited specs/a.md:11",
      ""
    ].join( "\n" ));
    expect( faRunInProcess([ "query", "--sid", "o-ret001" ]).sStdout )
      .toBe( faRun([ "query", "--sid", "o-ret001" ]).sStdout );
  });

  /* {#it-4w83tv} */ test.each([
    [ "no entry holds", "o-zzz010" ],
    [ "two entries hold", "o-dup001" ]
  ])( "PAIRED: an id %s names the problem on stderr, prints nothing and "
    + "exits non-zero", ( sWhat, sId ) => {
    fWriteMalformed();
    const aRun = faRun([ "query", "--sid", sId ]);
    expect( faRunInProcess([ "query", "--sid", sId ])).toEqual( aRun );
    expect( aRun.sStdout ).toBe( "" );
    expect( aRun.sStderr ).toContain( sId );
    expect( aRun.cExit ).not.toBe( 0 );
  });
});

const sObsAssign = [
  "# O",
  "",
  "## {#o-? >s-obs001,s-obs002@0000000} A placeholder with targets",
  "## {#o-ok0002 >s-obs001} An entry with an unstamped target",
  "## {#o-? >s-zzz999} A malformed placeholder",
  "## {#o-ok0003 >s-obs001@0000000} A stale stamp stays",
  "## {#o-?} A placeholder without targets",
  "",
  "Body text [o-ok0002] stays.",
  ""
].join( "\n" );

// @proves s-e96112
// @proves s-a40yzg
// @proves s-6v4k2m
// @proves s-f10zxs
// @proves s-q1vbs8
// @proves s-xx6i82
// @proves s-mzimlc
describe( "observations — --assign", () => {
  /* {#it-scg6kw} */ test( "mints each placeholder's id, strips legacy s-target stamps, "
    + "preserves target IDs, and prints each change, PAIRED with a "
    + "second run, which does nothing", () => {
    fWriteTree({
      "specs/a.md": fsSpecA([ "* {#s-?} A spec placeholder." ]),
      "observations.md": sObsAssign
    }, undefined, { bSeedIntegrity: false });
    const aRun = faRunInProcess([ "remap" ]);
    expect( aRun.cExit ).toBe( 0 );
    const vsLine = aRun.sStdout.trim().split( "\n" )
      .filter(( sLine ) => !sLine.startsWith( ".concord/specification-hashes.json" ))
      .sort();
    expect( vsLine ).toHaveLength( 5 );
    const vsMint = vsLine[ 0 ].match(
      /^observations\.md:3 {2}(o-[a-z0-9]{6}) {2}A placeholder with targets$/
    );
    expect( vsMint ).not.toBeNull();
    const sIdNew = vsMint[ 1 ];
    const vsMintNoTargets = vsLine[ 3 ].match(
      /^observations\.md:7 {2}(o-[a-z0-9]{6}) {2}A placeholder without targets$/
    );
    expect( vsMintNoTargets ).not.toBeNull();
    const sIdNoTargets = vsMintNoTargets[ 1 ];
    expect( vsLine.slice( 1, 3 )).toEqual([
      "observations.md:3  " + sIdNew + "  s-obs002",
      "observations.md:6  o-ok0003  s-obs001"
    ].sort());
    const vsSpec = vsLine[ 4 ].match(
      /^specs\/a\.md:11 {2}(s-[a-z0-9]{6}) {2}A spec placeholder\.$/
    );
    expect( vsSpec ).not.toBeNull();
    const vsBodyBefore = Array.from(
      ( fsSpecA() + sObsAssign ).matchAll( /[a-z]-([a-z0-9]{6})/g ),
      ( v ) => v[ 1 ]
    );
    expect( vsBodyBefore ).not.toContain( sIdNew.slice( 2 ));
    expect( vsBodyBefore ).not.toContain( vsSpec[ 1 ].slice( 2 ));
    expect( sIdNew.slice( 2 )).not.toBe( vsSpec[ 1 ].slice( 2 ));
    const sAfter = sObsAssign
      .replace(
        "{#o-? >s-obs001,s-obs002@0000000}",
        "{#" + sIdNew + " >s-obs001,s-obs002}"
      )
      .replace(
        "## {#o-?} A placeholder without targets",
        "## {#" + sIdNoTargets + "} A placeholder without targets"
      ).replace(
        "{#o-ok0003 >s-obs001@0000000}",
        "{#o-ok0003 >s-obs001}"
      );
    expect( fsRead( "observations.md" )).toBe( sAfter );
    const aRunAgain = faRun([ "remap" ]);
    expect( aRunAgain.sStdout ).toBe( "" );
    expect( aRunAgain.cExit ).toBe( 0 );
    expect( fsRead( "observations.md" )).toBe( sAfter );
  });
});

// @proves s-7gqzpb
describe( "observations — no command retires", () => {
  /* {#it-d207sp} */ test( "the report, the gate, the queries and an --assign with nothing to "
    + "assign leave the observations file and every citing file as they "
    + "were", () => {
    fWriteFull();
    fWriteFile( "observations.md", sObsFull.replace(
      "## {#o-?} A placeholder observation\n", ""
    ));
    const vsBefore = vsTreeFile();
    [
      [ "diagnostics" ], [ "validate" ], [ "query", "--sid", "o-pen001" ],
      [ "query", "--hashes" ], [ "diagnostics", "specs/a.md" ], [ "remap" ]
    ].forEach(( vsArg ) => {
      faRun( vsArg );
      expect( vsTreeFile()).toEqual( vsBefore );
    });
  });
});

// @proves s-8782no
describe( "observations — retirement deletes", () => {
  /* {#it-08fu61} */ test( "once the entry and its citations are deleted, nothing names it; a "
    + "later citation of its id is dangling", () => {
    fWriteFull();
    expect( fvsLineInSection( faRun(["diagnostics"]).sStdout, sTitleDangling ))
      .toHaveLength( 1 );
    fWriteFile( "observations.md", sObsFull.replace(
      "## {#o-opn001} An open observation\n", ""
    ));
    fWriteFile(
      "test/a.test.js", sTestA.replace( "// cites [o-opn001]\n", "" )
    );
    const sOut = faRun(["diagnostics"]).sStdout;
    expect( sOut ).not.toContain( "o-opn001" );
    expect( fvsLineInSection( sOut, sTitleDangling )).toHaveLength( 1 );
    fWriteFile( "test/a.test.js", sTestA );
    expect( fvsLineInSection( faRun(["diagnostics"]).sStdout, sTitleDangling ))
      .toContain( "test/a.test.js:4  o-opn001" );
  });
});

// @proves s-89dowx
describe( "observations — a declared file that does not exist", () => {
  /* {#it-xaz16r} */ test( "holds no observations, and no command fails for it", () => {
    fWriteTree({
      "specs/a.md": fsSpecA(),
      "test/a.test.js": sTestA.replace( "// cites [o-opn001]\n", "" ),
      "scripts/x.js": sScriptX.replace(
        "// a comment citing [o-ret001]\n", ""
      ),
      "AGENTS.md": "# Rules\n"
    });
    const aRun = faRun(["diagnostics"]);
    expect( aRun.cExit ).toBe( 0 );
    expect( faRunInProcess(["diagnostics"]).sStdout ).toBe( aRun.sStdout );
    expect( fsLineCount( aRun.sStdout )).toBe( "Observations: 0, 0 retirable" );
    expect( faRun([ "validate" ]).sStdout )
      .toMatch( /Gate: refused, \d+ entries\n$/ );
    expect( faRun([ "remap" ]).cExit ).toBe( 0 );
    expect( fs.existsSync( path.join( sDirFixture, "observations.md" )))
      .toBe( false );
  });
});

// @proves s-jt2a2g
// @proves s-bf7qnq
describe( "observations — which file holds them", () => {
  /* {#it-xaasei} */ test( "only the declared file is read for entries", () => {
    fWriteTree({
      "specs/a.md": fsSpecA([ "* Cites [o-dec001] and [o-oth001]." ]),
      "notes/obs.md": "# O\n\n## {#o-dec001} A declared entry\n",
      "observations.md": "# O\n\n## {#o-oth001} An undeclared entry\n"
    }, { observations_file: "notes/obs.md" });
    expect( fvsLineInSection( faRun(["diagnostics"]).sStdout, sTitleDangling )).toEqual([
      "specs/a.md:11  o-oth001"
    ]);
  });

  /* {#it-aqt1mm} */ test( "PAIRED: with no observations file declared, every citation is "
    + "dangling", () => {
    fWriteTree({
      "specs/a.md": fsSpecA([ "* Cites [o-dec001] and [o-oth001]." ]),
      "observations.md": "# O\n\n## {#o-oth001} An undeclared entry\n"
    }, {});
    const sOut = faRun(["diagnostics"]).sStdout;
    expect( fvsLineInSection( sOut, sTitleDangling )).toEqual([
      "specs/a.md:11  o-dec001",
      "specs/a.md:11  o-oth001"
    ]);
    expect( fsLineCount( sOut )).toBe( "Observations: 0, 0 retirable" );
  });
});

// @proves s-0w4rbg
describe( "observations — a project that declares no rules files", () => {
  /* {#it-6444m5} */ test( "has none: no line is named in (37) and no rules file is read for "
    + "citations", () => {
    fWriteTree({
      "specs/a.md": fsSpecA(),
      "AGENTS.md": "# Rules\n\n* Seen again on 2026-10-30. [o-zzz011]\n"
    }, { observations_file: "observations.md" });
    const sOut = faRun(["diagnostics"]).sStdout;
    expect( fvsLineInSection( sOut, sTitleLike )).toEqual([]);
    expect( fvsLineInSection( sOut, sTitleDangling )).toEqual([]);
  });
});

// @proves s-93c911
describe( "observations — the file is not a spec", () => {
  /* {#it-6bm7k4} */ test( "no list names a line of it, and no query answers for a marker in "
    + "it", () => {
    fWriteTree({
      "specs/a.md": fsSpecA(),
      "observations.md": "# O\n\n* {#s-obs999} A line in the file.\n"
    });
    expect( faRun(["diagnostics"]).sStdout ).not.toContain( "s-obs999" );
    expect( faRun([ "query", "--hashes" ]).sStdout ).not.toContain( "s-obs999" );
    expect( faRun([ "query", "--hash", "s-obs999" ]).cExit ).not.toBe( 0 );
  });

  /* {#it-fhmrdb} */ test( "PAIRED: a settings file placing it under specs/ is a bad settings "
    + "file", () => {
    fWriteTree({
      "specs/a.md": fsSpecA(),
      "specs/obs.md": "# O\n"
    }, { observations_file: "specs/obs.md" });
    const aRun = faRun(["diagnostics"]);
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStdout ).toBe( "" );
    expect( aRun.sStderr ).toContain( "observations_file" );
  });

  /* {#it-yfj0f2} */ test( "PAIRED: the legacy alias of the observations file under specs/ "
    + "is a bad settings file too", () => {
    fWriteTree({
      "specs/a.md": fsSpecA(),
      "specs/obs.md": "# O\n"
    }, { sPathObservations: "specs/obs.md" });
    const aRun = faRun(["diagnostics"]);
    expect( aRun.cExit ).toBe( 2 );
    expect( aRun.sStdout ).toBe( "" );
    expect( aRun.sStderr ).toContain( "observations_file" );
  });
});
