"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { spawnSync } = require( "child_process" );
const {
  sPathConcord, faCanonicalMapArgs, fsCanonicalMapOutput,
  fzCleanMapCache, fWriteConcord
} = require( "./concord-fixture.js" );

const sDirRepo = path.join( __dirname, ".." );
const sDirFixture = path.join( sDirRepo, "tmp", "gate-unit-" + process.pid );

const fsWithTestIds = ( sPath, sBody ) => {
  if( !/^test\/.*\.test\.js$/.test( sPath )){ return sBody;}
  const sPrefix = crypto.createHash( "sha1" ).update( sPath ).digest( "hex" )
    .slice( 0, 3 );
  let nId = 0;
  return sBody.split( "\n" ).map(( sLine ) => sLine.replace(
    /^(\s*)(?=(?:test|it)\s*\()/g,
    ( sMatch ) => {
      const sCurrent = sLine.replace( /\{#t-([^}\s]+)\}/g, "{#it-$1}" );
      if( /\{#(?:ut|it)-[^}]+\}/.test( sCurrent )){
        return sMatch + sLine.slice( sMatch.length ).replace( /\{#t-/g, "{#it-" );
      }
      nId++;
      return sMatch + `/* {#it-${sPrefix}${nId.toString( 36 ).padStart( 3, "0" )}} */ `;
    }
  )).join( "\n" );
};

const fRemapFixture = () => {
  fzCleanMapCache( sDirFixture );
  const maSource = new Map( fs.readdirSync( sDirFixture, { recursive: true })
    .map(( sPath ) => path.join( sDirFixture, sPath ))
    .filter(( sPath ) => fs.statSync( sPath ).isFile())
    .filter(( sPath ) => !path.relative( sDirFixture, sPath )
      .startsWith( ".concord" ))
    .map(( sPath ) => [ sPath, fs.readFileSync( sPath ) ]));
  maSource.forEach(( yContent, sPath ) => {
    if( !sPath.endsWith( ".md" )){ return;}
    const sText = yContent.toString( "utf8" ).replace(
      /\{#(?:s|p|d|m|i|g)-\?[^}]*\}/g, ""
    );
    if( !yContent.equals( Buffer.from( sText ))){ fs.writeFileSync( sPath, sText ); }
  });
  const aRemap = spawnSync(
    process.execPath, [ sPathConcord, "remap" ], {
      cwd: sDirFixture, encoding: "utf8"
    }
  );
  if( aRemap.status !== 0 ){
    throw new Error( aRemap.stderr || "fixture remap failed" );
  }
  maSource.forEach(( yContent, sPath ) => fs.writeFileSync( sPath, yContent ));
};

const fWriteTree = ( asBodyForPath ) => {
  fs.rmSync( sDirFixture, { recursive: true, force: true });
  fWriteConcord( sDirFixture );
  Object.entries( asBodyForPath ).forEach(([ sPathRel, sBody ]) => {
    const sPath = path.join( sDirFixture, sPathRel );
    fs.mkdirSync( path.dirname( sPath ), { recursive: true });
    fs.writeFileSync( sPath, fsWithTestIds( sPathRel, sBody ));
  });
  fRemapFixture();
};

const faRun = ( vsArg ) => {
  fzCleanMapCache( sDirFixture );
  const aResult = spawnSync(
    process.execPath,
    [ sPathConcord ].concat( faCanonicalMapArgs( vsArg )),
    { cwd: sDirFixture, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }
  );
  return {
    cExit: aResult.status,
    sStdout: fsCanonicalMapOutput( vsArg, aResult.stdout ),
    sStderr: aResult.stderr
  };
};

const vsTreeFile = () => fs.readdirSync( sDirFixture, { recursive: true })
  .map(( sPath ) => path.join( sDirFixture, sPath ))
  .filter(( sPath ) => {
    const sPathRel = path.relative( sDirFixture, sPath );
    return !sPathRel.startsWith( path.join( "tmp", "spec-map", "cache" )
        + path.sep )
      && !sPathRel.startsWith( path.join( ".git", "spec-map", "cache" )
        + path.sep );
  })
  .filter(( sPath ) => fs.statSync( sPath ).isFile())
  .sort()
  .map(( sPath ) => sPath + "\n" + fs.readFileSync( sPath, "utf8" ));

const sSpecRefusing = [
  "* {#s-gat001} A rule a test cites stale.",
  "* {#s-gat002 <s-gat001@0000000} A rule derived from a reworded root.",
  "* {#s-gat003 <s-zzz998} A rule rooted in an id no marker holds.",
  "* {#p-gat007 >specs/none.md} An incomplete spec's pointer to nothing.",
  ""
];

const sSpecReporting = [
  "# A", "", "## API", "",
  "* {#s-gat004 <arch,arch} A rule whose root list writes arch twice.",
  "* {#g-gat005 for=fixer} Write it this way.",
  "* {#d-gat006} **Term.** A definition no line uses.",
  "* {#s-?} A placeholder rule.",
  "* {#s-gat008} A rule no test proves.",
  "* {#s-gat01} A malformed id.", ""
];

const sSpecComplete = [
  "# C", "", "Statement ids: complete", "", "## API", "",
  "* {#s-gat0c1} A complete spec's rule no test proves.",
  "* {#p-gat0c2 >specs/none.md} A complete spec's pointer to nothing.", ""
].join( "\n" );

const vsTestReporting = [
  "// @proves d-gat006@1234567",
  "test( \"cites a definition\", () => {} );", ""
];
const vsTestRefusing = [
  "// @proves s-gat001@0000000",
  "test( \"cites a reworded rule\", () => {} );",
  "// @proves s-zzz999@1234567",
  "test( \"cites an id no marker holds\", () => {} );", ""
];
const vsCiterReporting = [ "// @follows", "" ];
const vsCiterRefusing = [
  "// @follows g-zzz997@1234567",
  "// @follows g-gat005@0000000", ""
];

const fWriteRefusing = () => fWriteTree({
  "specs/a.md": sSpecReporting.slice( 0, -1 )
    .concat( sSpecRefusing ).join( "\n" ),
  "specs/c.md": sSpecComplete,
  "test/t.test.js": vsTestReporting.slice( 0, -1 )
    .concat( vsTestRefusing ).join( "\n" ),
  "scripts/x.js": vsCiterRefusing.slice( 0, -1 )
    .concat( vsCiterReporting ).join( "\n" )
});

module.exports = {
  sDirFixture, faRun, fWriteRefusing, vsTreeFile, fsWithTestIds,
  vsTestReporting
};
