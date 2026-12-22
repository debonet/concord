"use strict";

const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const { faLookupIndex } = require( "./tag-retrieval-cache.js" );
const { faContextModel } = require( "../project-index/scripts/project-relationship-context.js" );
const { faIndex } = require( "./tag-retrieval-index.js" );
const { fsHash, fsHashVersion2WhitespaceFallback } = require(
  "./specification-integrity-hash.js"
);

const sUsage = "usage: concord move <tag> [<tag> ...] <destination-file> "
  + "[<tag> [<tag> ...] <destination-file> ...]\n";

// @implements s-v8m2qf
// @implements s-m3b8qp
// @implements s-r9d4vx
// @implements s-f4d8qy
// @implements s-j2w8rd
// #im-76069927
// @tested-by #ut-zz943h
// @tested-by #ut-9n4s0m
// @tested-by #ut-kc4l7b
// @tested-by #ut-z1p4q7
// @tested-by #ut-z3p6q9
// @tested-by #ut-z4p7r0
const reTag = /^#(?:(?:m|s|g|i|p|d)-[a-z0-9]{6}|im-[a-f0-9]{8}|(?:ut|it)-[a-z0-9]{6})$/;

const faGroups = ( vsArg ) => {
  const vaGroup = [];
  let vsTag = [];
  for( const sArg of vsArg ){
    if( sArg.startsWith( "#" )){
      if( !reTag.test( sArg )){
        return { vaGroup: [], sProblem: `malformed tag argument: ${sArg}`, bUsage: true };
      }
      vsTag.push( sArg );
      continue;
    }
    if( sArg.startsWith( "--" ) || sArg.length === 0 || vsTag.length === 0 ){
      return { vaGroup: [], sProblem: `malformed argument: ${sArg}`, bUsage: true };
    }
    vaGroup.push({ vsTag, sDestination: sArg });
    vsTag = [];
  }
  if( vsTag.length > 0 || vaGroup.length === 0 ){
    return { vaGroup: [], sProblem: "each tag group must end with a destination file", bUsage: true };
  }
  return { vaGroup, sProblem: null, bUsage: false };
};

const fbWithin = ( sRoot, sPath ) => {
  const sRelative = path.relative( sRoot, sPath );
  return sRelative === "" || ( sRelative !== ".."
    && !sRelative.startsWith( ".." + path.sep ) && !path.isAbsolute( sRelative ));
};

const fnByteOffset = ( sText, nOffset ) => Buffer.byteLength(
  sText.slice( 0, nOffset ), "utf8"
);

const faPathForMove = ( sRoot, sRelative, { bMustExist = false } = {}) => {
  if( typeof sRelative !== "string" || sRelative.length === 0
    || path.isAbsolute( sRelative )
    || /^[A-Za-z]:[\\/]/.test( sRelative )
  ){
    return { sProblem: "path must be a nonempty project-relative path" };
  }
  const sFull = path.resolve( sRoot, sRelative );
  if( !fbWithin( sRoot, sFull ) ){
    return { sProblem: "path escapes the project root" };
  }
  let sAt = sRoot;
  const vsPart = path.relative( sRoot, sFull ).split( path.sep ).filter( Boolean );
  for( let n = 0; n < vsPart.length; n++ ){
    sAt = path.join( sAt, vsPart[ n ] );
    if( !fs.existsSync( sAt )){
      if( bMustExist ){
        return { sProblem: `file does not exist: ${sRelative}` };
      }
      continue;
    }
    const aStat = fs.lstatSync( sAt );
    if( aStat.isSymbolicLink()){
      return { sProblem: `symbolic links are not supported: ${sRelative}` };
    }
    if( n < vsPart.length - 1 && !aStat.isDirectory()){
      return { sProblem: `parent path is not a directory: ${sRelative}` };
    }
  }
  if( fs.existsSync( sFull ) && !fs.statSync( sFull ).isFile()){
    return { sProblem: `destination is not a regular file: ${sRelative}` };
  }
  return { sFull, sRelative };
};

// @implements s-c7f3ab
// @implements s-x5n9qw
// @implements s-h4t6cp
// @implements s-j2w8rd
// @implements s-u4j7da
// @implements s-b9v5cz
// @implements s-x8m4q2
// @implements s-8v2n6c
// @implements s-a43d91
// @tested-by #ut-9tapyi
// @tested-by #ut-nq91vq
// @tested-by #ut-q0vxv2
// @tested-by #ut-7nyeno
// @tested-by #ut-mv13a1
// @tested-by #ut-w207af
// @tested-by #ut-z5p8r1
// @tested-by #ut-9d0c1f
// @tested-by #ut-w6lwr6
// #im-3ddc76c8
const faSpanForEntry = ( aEntry, sRoot ) => {
  if( aEntry.bSide ){
    return { sProblem: "sidecar-backed tags cannot be moved safely" };
  }
  const aPath = faPathForMove( sRoot, aEntry.sPath, { bMustExist: true });
  if( aPath.sProblem ){ return aPath;}
  const aStat = fs.lstatSync( aPath.sFull );
  if( !aStat.isFile() || aStat.isSymbolicLink()){
    return { sProblem: `source is not a regular file: ${aEntry.sPath}` };
  }
  const aBuffer = fs.readFileSync( aPath.sFull );
  const sText = aBuffer.toString( "utf8" );
  if( !Buffer.from( sText, "utf8" ).equals( aBuffer )){
    return { sProblem: `source is not valid UTF-8 text: ${aEntry.sPath}` };
  }
  let { nStartOffset } = aEntry;
  let { nEndOffset } = aEntry;
  if( !Number.isInteger( nStartOffset ) || !Number.isInteger( nEndOffset )
    || nStartOffset < 0 || nEndOffset <= nStartOffset
    || nEndOffset > sText.length
  ){
    return { sProblem: `parsed source span is missing or ambiguous for ${aEntry.sId}` };
  }
  if( path.extname( aEntry.sPath ).toLowerCase() === ".md" ){
    const reListPrefix = /^[\t ]*(?:[-+*]|\d+[.)])[\t ]+$/;
    const nStartLine = sText.lastIndexOf( "\n", nStartOffset - 1 ) + 1;
    if( reListPrefix.test( sText.slice( nStartLine, nStartOffset ))){
      nStartOffset = nStartLine;
    }
    const nEndLine = sText.lastIndexOf( "\n", nEndOffset - 1 ) + 1;
    if( reListPrefix.test( sText.slice( nEndLine, nEndOffset ))){
      nEndOffset = nEndLine;
    }
  }
  if( aEntry.sArtifactKind === "test" ){
    const nIdentityLineStart = sText.lastIndexOf( "\n", nStartOffset - 1 ) + 1;
    let nProbeEnd = nIdentityLineStart;
    let nProvesStart = null;
    while( nProbeEnd > 0 ){
      const nLineEnd = nProbeEnd - 1;
      const nLineStart = sText.lastIndexOf( "\n", nLineEnd - 1 ) + 1;
      const sLine = sText.slice( nLineStart, nLineEnd ).replace( /\r$/u, "" );
      if( sLine.trim() === "" ){
        nProbeEnd = nLineStart;
        continue;
      }
      if( /@proves\b/u.test( sLine )){
        nProvesStart = nLineStart;
        nProbeEnd = nLineStart;
        continue;
      }
      break;
    }
    if( nProvesStart !== null ){ nStartOffset = nProvesStart; }
    const vsTerminator = /^[\t ]*;/.exec( sText.slice( nEndOffset ));
    if( vsTerminator !== null ){ nEndOffset += vsTerminator[ 0 ].length;}
  }
  const nStart = fnByteOffset( sText, nStartOffset );
  const nEnd = fnByteOffset( sText, nEndOffset );
  return {
    aEntry,
    sPath: aPath.sFull,
    sPathRelative: aEntry.sPath,
    sText,
    aBuffer,
    nStart, nEnd,
    sPayload: aBuffer.subarray( nStart, nEnd ),
    nSourceLine: aEntry.nLine,
    nSourceEndLine: aEntry.nEndLine,
    aStat
  };
};

const fnLineForOffset = ( aBuffer, nOffset ) => (
  aBuffer.subarray( 0, nOffset ).toString( "utf8" ).split( "\n" ).length
);

const faTestPayloadBytes = ( aEntry, sText ) => {
  let nEndOffset = aEntry.nEndOffset;
  const vsTerminator = /^[\t ]*;/.exec( sText.slice( nEndOffset ));
  if( vsTerminator !== null ){ nEndOffset += vsTerminator[ 0 ].length;}
  return Buffer.from( sText.slice( aEntry.nStartOffset, nEndOffset ), "utf8" );
};

const fzAppend = ( aExisting, aPayload ) => {
  if( aExisting.length === 0 ){ return Buffer.from( aPayload );}
  const bEndedLine = aExisting[aExisting.length - 1] === 0x0a;
  const aSeparator = Buffer.from( bEndedLine ? "\n" : "\n\n" );
  return Buffer.concat([ aExisting, aSeparator, aPayload ]);
};

// @implements s-b6f3k9
// @tested-by #ut-k8d5yw
// #im-40fa9ae5
const fzAppendMovedMarker = ( aExisting, aPayload ) => {
  if( aExisting.length === 0 ){ return Buffer.from( aPayload );}
  const nLastLine = aExisting.lastIndexOf( 0x0a ) + 1;
  const aCurrentLine = aExisting.subarray( nLastLine );
  const bCurrentLineHasText = aCurrentLine.some(( nByte ) => (
    nByte !== 0x20 && nByte !== 0x09 && nByte !== 0x0d
  ));
  const bNeedsSeparator = bCurrentLineHasText && aPayload[ 0 ] !== 0x0a;
  return bNeedsSeparator
    ? Buffer.concat([ aExisting, Buffer.from( "\n" ), aPayload ])
    : Buffer.concat([ aExisting, aPayload ]);
};

// @implements s-a43d93
// @tested-by #ut-n2f7x4
// #im-6c7a9f31
const fsHeaderSeparatorForPath = ( sPath ) => {
  const sExt = path.extname( sPath ).toLowerCase();
  if([ ".js", ".jsx", ".mjs", ".cjs", ".ts", ".tsx", ".rs" ].includes( sExt )){
    return "// @------\n";
  }
  if([ ".sh", ".bash" ].includes( sExt )){ return "# @------\n"; }
  if( sExt === ".css" ){ return "/* @------ */\n"; }
  if([ ".html", ".htm" ].includes( sExt )){ return "<!-- @------ -->\n"; }
  return null;
};

// @implements s-k8m2vx
// @implements s-7c4a91
// @tested-by #ut-p0z0kl
// @tested-by #it-rd0qei
// @tested-by #ut-qq77tc
// @tested-by #ut-9z5k2p
// #im-54af3fe4
const faProjectedIntegrity = ( sRoot, maOutput, aBefore, vaMove, aDeps = {}) => {
  const sTempRoot = path.join( sRoot, "tmp",
    `.concord-move-check-${process.pid}-${crypto.randomBytes( 8 ).toString( "hex" )}`
  );
  const asSkip = new Set([ ".git", "node_modules", "tmp", "coverage" ]);
  const fCopyTree = ( sFrom, sTo ) => {
    fs.mkdirSync( sTo, { recursive: true });
    for( const aDirent of fs.readdirSync( sFrom, { withFileTypes: true } )){
      if( asSkip.has( aDirent.name ) && sFrom === sRoot ){ continue;}
      const sSource = path.join( sFrom, aDirent.name );
      const sDestination = path.join( sTo, aDirent.name );
      if( aDirent.isDirectory()){
        fCopyTree( sSource, sDestination );
      } else if( aDirent.isSymbolicLink()){
        fs.symlinkSync( fs.readlinkSync( sSource ), sDestination );
      } else if( aDirent.isFile()){
        try{ fs.linkSync( sSource, sDestination );}
        catch( xLinkError ){ fs.copyFileSync( sSource, sDestination );}
      }
    }
  };
  try{
    const fModel = aDeps.faContextModel || faContextModel;
    const aBeforeParsed = fModel( sRoot, { bUseParseCache: false });
    if( aBeforeParsed.sProblem !== null ){
      return { sProblem: `source files cannot be parsed: ${aBeforeParsed.sProblem}` };
    }
    fCopyTree( sRoot, sTempRoot );
    for( const [ sPath, aContent ] of maOutput ){
      const sRelative = path.relative( sRoot, sPath );
      const sProjected = path.join( sTempRoot, sRelative );
      fs.mkdirSync( path.dirname( sProjected ), { recursive: true });
      if( fs.existsSync( sProjected )){ fs.rmSync( sProjected, { force: true });}
      fs.writeFileSync( sProjected, aContent );
    }
    const aProjected = fModel( sTempRoot, { bUseParseCache: false });
    if( aProjected.sProblem !== null ){
      return { sProblem: `projected files cannot be parsed: ${aProjected.sProblem}` };
    }
    const aIndex = faIndex( aProjected, {}, aDeps.faTreeData );
    const maProjected = new Map( aIndex.vaById );
    const maBefore = new Map( aBefore.vaById );
    const asRemove = aDeps.asRemoveTag || new Set();
    const maMoved = new Map( vaMove.map(( aMove ) => [
      aMove.sTag, aMove.sDestination
    ]));
    const maMoveByTag = new Map( vaMove.map(( aMove ) => [ aMove.sTag, aMove ]));
    const asAdd = aDeps.asAddTag || new Set();
    const maSet = aDeps.maSet || new Map();
    if( maProjected.size !== maBefore.size - asRemove.size + asAdd.size ){
      return { sProblem: "projected files change the set of parsed tag identities" };
    }
    for( const sId of asAdd ){
      const vaAfter = maProjected.get( sId );
      const aSet = maSet.get( sId );
      if( !aSet || !vaAfter || vaAfter.length !== 1
        || vaAfter[ 0 ].sPath !== aSet.sPath
        || vaAfter[ 0 ].sArtifactKind !== aSet.sArtifactKind
      ){
        return { sProblem: `projected files do not add exactly one ${sId}` };
      }
    }
    for( const [ sId, vaBefore ] of maBefore ){
      const vaAfter = maProjected.get( sId );
      if( asRemove.has( sId )){
        if( vaAfter !== undefined ){
          return { sProblem: `projected files retain removed identity ${sId}` };
        }
        continue;
      }
      if( !vaAfter || vaAfter.length !== vaBefore.length ){
        return { sProblem: `projected files change the parsed identity ${sId}` };
      }
      if( maSet.has( sId )){
        if( vaAfter.length !== 1 || vaAfter[ 0 ].sPath !== maSet.get( sId ).sPath
          || vaAfter[ 0 ].sArtifactKind !== vaBefore[ 0 ].sArtifactKind
        ){
          return { sProblem: `projected files change the location or kind of ${sId}` };
        }
        continue;
      }
      for( const aEntry of vaBefore ){
        const aExpected = vaAfter.find(( aCandidate ) => (
          aCandidate.sPath === ( maMoved.get( sId ) || aEntry.sPath )
        ));
        if( !aExpected || aExpected.sArtifactKind !== aEntry.sArtifactKind ){
          return { sProblem: `projected files change the parsed payload of ${sId}` };
        }
        if( aEntry.sArtifactKind === "test" ){
          const aMove = maMoveByTag.get( sId );
          const sBeforePath = path.join( sRoot, aEntry.sPath );
          const sAfterPath = path.join( sTempRoot, aExpected.sPath );
          const aBeforeText = fs.readFileSync( sBeforePath, "utf8" );
          const aAfterText = fs.readFileSync( sAfterPath, "utf8" );
          const aBeforePayload = aMove?.sPayload
            || faTestPayloadBytes( aEntry, aBeforeText );
          const aAfterPayload = faTestPayloadBytes( aExpected, aAfterText );
          if( !aBeforePayload.equals( aAfterPayload )){
            return { sProblem: `projected files change the parsed payload of ${sId}` };
          }
          continue;
        }
        const bMarker = aEntry.sArtifactKind === "marker";
        const bMarkerChanged = bMarker && aEntry.sHash !== undefined
          && aExpected.sHash !== aEntry.sHash;
        if( bMarkerChanged || ( !bMarker
          && ( aExpected.sText !== aEntry.sText
            || aExpected.sHash !== aEntry.sHash ))){
          return { sProblem: `projected files change the parsed payload of ${sId}` };
        }
      }
    }
    const maBeforeMarker = new Map();
    aBeforeParsed.aModel.vaMarker.forEach(( aMarker ) => {
      if( aMarker.sId === null || aMarker.bMalformed ){ return;}
      const va = maBeforeMarker.get( aMarker.sId ) || [];
      va.push( aMarker );
      maBeforeMarker.set( aMarker.sId, va );
    });
    const maProjectedMarker = new Map();
    aProjected.aModel.vaMarker.forEach(( aMarker ) => {
      if( aMarker.sId === null || aMarker.bMalformed ){ return;}
      const va = maProjectedMarker.get( aMarker.sId ) || [];
      va.push( aMarker );
      maProjectedMarker.set( aMarker.sId, va );
    });
    for( const [ sId, vaBefore ] of maBeforeMarker ){
      const vaAfter = maProjectedMarker.get( sId ) || [];
      if( asRemove.has( `#${sId}` )){
        // The earlier project-index identity-count check already rejects a
        // retained removed marker before this marker-integrity pass.
        continue;
      }
      if( maSet.has( `#${sId}` )){
        const aBefore = vaBefore[ 0 ];
        const aAfter = vaAfter.find(( aCandidate ) => (
          aCandidate.sPath === maSet.get( `#${sId}` ).sPath
            && aCandidate.sType === aBefore.sType
        ));
        if( !aAfter || fsHash( aBefore, aBeforeParsed.aModel.aRootRefs )
          !== fsHash( aAfter, aProjected.aModel.aRootRefs )
        ){
          return { sProblem: `projected files change immutable marker ${sId}` };
        }
        continue;
      }
      for( const aMarker of vaBefore ){
        const sExpectedPath = maMoved.get( `#${sId}` ) || aMarker.sPath;
        const aAfter = vaAfter.find(( aCandidate ) => (
          aCandidate.sPath === sExpectedPath
            && aCandidate.sType === aMarker.sType
        ));
        const bSameHash = aAfter && (
          fsHash( aMarker, aBeforeParsed.aModel.aRootRefs )
            === fsHash( aAfter, aProjected.aModel.aRootRefs )
          || fsHashVersion2WhitespaceFallback(
            aMarker, aBeforeParsed.aModel.aRootRefs
          ) === fsHashVersion2WhitespaceFallback(
            aAfter, aProjected.aModel.aRootRefs
          )
        );
        if( !bSameHash ){
          return { sProblem: `projected files change the immutable marker hash ${sId}` };
        }
      }
    }
    return { sProblem: null };
  }
  catch( xError ){
    return { sProblem: `could not validate projected files: ${xError.message}` };
  }
  finally{
    try{ fs.rmSync( sTempRoot, { recursive: true, force: true });}
    catch( xIgnored ){}
  }
};

// @implements s-n6x4tw
// @implements s-p6k2nw
// @implements s-e3q7mk
// @implements s-d5w8ka
// @implements s-g6p3b8
// @implements s-8q1m3f
// @tested-by #ut-ijybz9
// @tested-by #ut-i8l6dd
// @tested-by #ut-nqrkua
// @tested-by #ut-cnrx5a
// @tested-by #ut-c9j54o
// #im-162204c2
const fzAtomicReplace = ( maOutput, aFs = fs ) => {
  const vaFile = Array.from( maOutput, ([ sPath, aContent ]) => ({
    sPath, aContent, bExisted: aFs.existsSync( sPath ),
    nMode: aFs.existsSync( sPath ) ? aFs.statSync( sPath ).mode & 0o777 : 0o666,
    sTemp: null, sBackup: null, bInstalled: false
  }));
  const vaMadeDir = [];
  const fMkdirParents = ( sPath ) => {
    const vaMissing = [];
    let sAt = path.dirname( sPath );
    while( !aFs.existsSync( sAt )){
      vaMissing.push( sAt );
      const sParent = path.dirname( sAt );
      if( sParent === sAt ){ break;}
      sAt = sParent;
    }
    aFs.mkdirSync( path.dirname( sPath ), { recursive: true });
    vaMadeDir.push( ...vaMissing.reverse());
  };
  const fCleanup = ( bKeepBackups = false ) => {
    vaFile.forEach(( aFile ) => {
      for( const sTemporary of bKeepBackups
        ? [ aFile.sTemp ] : [ aFile.sTemp, aFile.sBackup ]
      ){
        if( sTemporary && aFs.existsSync( sTemporary )){
          try{ aFs.rmSync( sTemporary, { force: true });}
          catch( xIgnored ){}
        }
      }
    });
    vaMadeDir.slice().reverse().forEach(( sDir ) => {
      try{ aFs.rmdirSync( sDir );}
      catch( xIgnored ){}
    });
  };
  try{
    vaFile.forEach(( aFile, n ) => {
      fMkdirParents( aFile.sPath );
      const sNonce = crypto.randomBytes( 8 ).toString( "hex" );
      aFile.sTemp = path.join(
        path.dirname( aFile.sPath ), `.concord-move-${process.pid}-${n}-${sNonce}.tmp`
      );
      aFs.writeFileSync( aFile.sTemp, aFile.aContent, {
        flag: "wx", mode: aFile.nMode
      });
      if( aFile.bExisted ){
        aFile.sBackup = path.join(
          path.dirname( aFile.sPath ), `.concord-move-${process.pid}-${n}-${sNonce}.bak`
        );
      }
    });
    vaFile.forEach(( aFile ) => {
      if( aFile.bExisted ){ aFs.renameSync( aFile.sPath, aFile.sBackup );}
      aFs.renameSync( aFile.sTemp, aFile.sPath );
      aFile.bInstalled = true;
    });
    // Replacement is complete. Backup deletion is best-effort; treating a
    // cleanup error as transaction failure is unsafe after earlier backups
    // may already have been deleted.
    vaFile.forEach(( aFile ) => {
      if( aFile.sBackup && aFs.existsSync( aFile.sBackup )){
        try{ aFs.rmSync( aFile.sBackup, { force: true });}
        catch( xIgnored ){}
      }
    });
    return { sProblem: null };
  }
  catch( xError ){
    const vaRestoreProblem = [];
    vaFile.slice().reverse().forEach(( aFile ) => {
      try{
        if( aFile.sBackup && aFs.existsSync( aFile.sBackup )){
          if( aFs.existsSync( aFile.sPath )){ aFs.rmSync( aFile.sPath, { force: true });}
          aFs.renameSync( aFile.sBackup, aFile.sPath );
        } else if( aFile.bInstalled && !aFile.bExisted
          && aFs.existsSync( aFile.sPath ) ){
          aFs.rmSync( aFile.sPath, { force: true });
        }
      }
      catch( xRestoreError ){
        if( aFile.sBackup && aFs.existsSync( aFile.sBackup )){
          vaRestoreProblem.push(
            `original ${aFile.sPath} is retained at ${aFile.sBackup}`
          );
        } else {
          vaRestoreProblem.push(
            `could not restore ${aFile.sPath}: ${xRestoreError.message}`
          );
        }
      }
    });
    fCleanup( true );
    return { sProblem: [ xError.message, ...vaRestoreProblem ].join( "; " ) };
  }
};

const faOriginalFiles = ( maOutput ) => new Map(Array.from( maOutput.keys(), ( sPath ) => [
  sPath, fs.existsSync( sPath ) ? fs.readFileSync( sPath ) : null
]));

const fsRestoreFiles = ( maOriginal ) => {
  const maRestore = new Map(Array.from( maOriginal ).filter(([, aText ]) => (
    aText !== null
  )));
  const aRestored = maRestore.size ? fzAtomicReplace( maRestore ) : { sProblem: null };
  const vsProblem = [];
  if( aRestored.sProblem ){ vsProblem.push( aRestored.sProblem ); }
  for( const [ sPath, aText ] of maOriginal ){
    if( aText !== null ){ continue; }
    try{ fs.rmSync( sPath, { force: true });}
    catch( xError ){ vsProblem.push( `${sPath}: ${xError.message}` ); }
  }
  return vsProblem.join( "; " ) || null;
};

// @implements s-5y3brj
// @implements s-r9d4vx
// @implements s-8q1m3f
// @implements s-a43d94
// @implements s-z8t5q2
// @tested-by #ut-464h5w
// @tested-by #ut-04kquz
// @tested-by #ut-r8m4vc
// @tested-by #ut-r8m4vd
// @tested-by #ut-r8m4ve
// @tested-by #ut-4f62ab
// @tested-by #ut-z8t5q2
// #im-c5867d4d
const fzMain = ( vsArg, sRoot, fWrite, fWriteErr, aDeps = {}) => {
  if( vsArg.length === 1 && vsArg[0] === "--help" ){
    fWrite( sUsage );
    return 0;
  }
  const aParsed = faGroups( vsArg );
  if( aParsed.sProblem !== null ){
    fWriteErr( sUsage + `concord move: ${aParsed.sProblem}\n` );
    return 2;
  }
  const fLookup = aDeps.faLookupIndex || faLookupIndex;
  const { aCache, sProblem } = fLookup(
    sRoot, aDeps.faContextModel, aDeps.faTreeData
  );
  if( sProblem !== null || aCache === null ){
    fWriteErr( `concord move: ${sProblem || "unable to read the project index"}\n` );
    return 1;
  }
  const maById = new Map( aCache.vaById );
  const asTag = new Set();
  const vaMove = [];
  for( const aGroup of aParsed.vaGroup ){
    const aDestination = faPathForMove( sRoot, aGroup.sDestination );
    if( aDestination.sProblem ){
      fWriteErr( `concord move: ${aGroup.sDestination}: ${aDestination.sProblem}\n` );
      return 1;
    }
    for( const sTag of aGroup.vsTag ){
      if( asTag.has( sTag )){
        fWriteErr( `concord move: duplicate tag ${sTag}\n` );
        return 1;
      }
      asTag.add( sTag );
      const vaEntry = maById.get( sTag ) || [];
      if( vaEntry.length !== 1 ){
        fWriteErr( `concord move: ${sTag} ${vaEntry.length === 0
          ? "does not resolve" : "is ambiguous"}\n` );
        return 1;
      }
      const aSpan = faSpanForEntry( vaEntry[0], sRoot );
      if( aSpan.sProblem ){
        fWriteErr( `concord move: ${sTag}: ${aSpan.sProblem}\n` );
        return 1;
      }
      if( aSpan.sPath === aDestination.sFull ){
        fWriteErr( `concord move: ${sTag} already belongs to ${aGroup.sDestination}\n` );
        return 1;
      }
      vaMove.push({ ...aSpan, sTag, sDestination: aGroup.sDestination,
        sDestinationFull: aDestination.sFull });
    }
  }
  // @implements s-36fbc1
  // @implements s-9011d6
  // @tested-by #ut-e3760f
  // #im-1ee882d0
  const vaMoveForIntegrity = vaMove.slice();
  const maSpanGroup = new Map();
  const vaMoveGrouped = [];
  for( const aMove of vaMoveForIntegrity ){
    const sKey = JSON.stringify([
      aMove.sPath, aMove.sDestinationFull,
      aMove.aEntry.sArtifactKind
    ]);
    const va = maSpanGroup.get( sKey ) || [];
    va.push( aMove );
    maSpanGroup.set( sKey, va );
  }
  for( const vaSpan of maSpanGroup.values() ){
    vaSpan.sort(( aA, aB ) => aA.nStart - aB.nStart || aB.nEnd - aA.nEnd );
    let aGrouped = null;
    for( const aMove of vaSpan ){
      if( aGrouped && aMove.nStart < aGrouped.nEnd
        && aMove.nEnd <= aGrouped.nEnd
      ){
        aGrouped.vaMember.push( aMove );
        aGrouped.vsTag.push( aMove.sTag );
        continue;
      }
      aGrouped = { ...aMove, vaMember: [ aMove ], vsTag: [ aMove.sTag ] };
      vaMoveGrouped.push( aGrouped );
    }
  }
  vaMove.splice( 0, vaMove.length, ...vaMoveGrouped );
  const asSource = new Set( vaMove.map(( aMove ) => aMove.sPath ));
  for( const aMove of vaMove ){
    if( asSource.has( aMove.sDestinationFull )){
      fWriteErr( `concord move: destination ${aMove.sDestination} is also a source in this batch\n` );
      return 1;
    }
  }
  const maSource = new Map();
  vaMove.forEach(( aMove ) => {
    const va = maSource.get( aMove.sPath ) || [];
    va.push( aMove );
    maSource.set( aMove.sPath, va );
  });
  for( const [ sPath, vaMoveInFile ] of maSource ){
    vaMoveInFile.sort(( aA, aB ) => aA.nStart - aB.nStart );
    for( let n = 1; n < vaMoveInFile.length; n++ ){
      if( vaMoveInFile[n].nStart < vaMoveInFile[n - 1].nEnd ){
        fWriteErr( `concord move: overlapping spans for ${vaMoveInFile[n - 1].sTag} and ${vaMoveInFile[n].sTag} in ${sPath}\n` );
        return 1;
      }
    }
  }
  const vaAllEntry = Array.from( aCache.vaById.values()).flat();
  for( const aMove of vaMove ){
    if( aMove.aEntry.sArtifactKind === "marker" ){
      const vaPrevious = vaAllEntry.filter(( aEntry ) => (
        aEntry.sArtifactKind === "marker"
        && aEntry.sPath === aMove.sPathRelative
        && aEntry.nStartOffset < aMove.aEntry.nStartOffset
      ));
      const asMoveTag = new Set( vaMoveForIntegrity.map(( aItem ) => aItem.sTag ));
      const aMissing = vaPrevious.find(( aEntry ) => !asMoveTag.has( aEntry.sId ));
      if( aMissing ){
        fWriteErr( `concord move: moving ${aMove.sTag} would change the parsed payload hash of preceding ${aMissing.sId}; include it in the batch\n` );
        return 1;
      }
    }
    const vaDestinationTag = vaAllEntry.filter(( aEntry ) => (
      aEntry.sPath === aMove.sDestination
    ));
    if( vaDestinationTag.length > 0 ){
      fWriteErr( `concord move: destination ${aMove.sDestination} already contains parsed tags; appending could change their spans\n` );
      return 1;
    }
  }
  const maOutput = new Map();
  for( const [ sPath, vaFileMove ] of maSource ){
    let aOutput = Buffer.from( vaFileMove[0].aBuffer );
    for( const aMove of vaFileMove.slice().sort(( aA, aB ) => aB.nStart - aA.nStart )){
      aOutput = Buffer.concat([
        aOutput.subarray( 0, aMove.nStart ),
        aOutput.subarray( aMove.nEnd )
      ]);
    }
    maOutput.set( sPath, aOutput );
  }
  const vaReport = [];
  const maDestination = new Map();
  const maKindsForDestination = new Map();
  for( const aMove of vaMove ){
    const asKind = maKindsForDestination.get( aMove.sDestinationFull ) || new Set();
    asKind.add( aMove.aEntry.sArtifactKind === "marker" ? "marker" : "source-group" );
    maKindsForDestination.set( aMove.sDestinationFull, asKind );
  }
  for( const [ sDestination, asKind ] of maKindsForDestination ){
    if( asKind.size > 1 ){
      fWriteErr( `concord move: destination ${path.relative( sRoot, sDestination )} cannot mix marker payloads and source groups\n` );
      return 1;
    }
  }
  for( const aMove of vaMove ){
    let aDestination = maDestination.get( aMove.sDestinationFull );
    if( aDestination === undefined ){
      const aPath = faPathForMove( sRoot, aMove.sDestination );
      if( aPath.sProblem ){
        fWriteErr( `concord move: ${aMove.sDestination}: ${aPath.sProblem}\n` );
        return 1;
      }
      aDestination = {
        sRelative: aMove.sDestination,
        aBuffer: fs.existsSync( aMove.sDestinationFull )
          ? fs.readFileSync( aMove.sDestinationFull ) : Buffer.alloc( 0 ),
        bHasMovedMarker: false, bLastMarkerImmutable: false
      };
      if( aDestination.aBuffer.length === 0
        && ( aMove.aEntry.sArtifactKind === "test"
          || ( aMove.aEntry.sArtifactKind === "implementation"
            && aMove.aEntry.bFileWide === false ))
      ){
        const sSeparator = fsHeaderSeparatorForPath( aMove.sDestination );
        if( sSeparator === null ){
          fWriteErr( `concord move: cannot preserve region scope in ${aMove.sDestination}; target language has no known header separator\n` );
          return 1;
        }
        aDestination.aBuffer = Buffer.from( sSeparator );
      }
      maDestination.set( aMove.sDestinationFull, aDestination );
    }
    const bMarker = aMove.aEntry.sArtifactKind === "marker";
    const bImmutablePreviousMarker = bMarker
      && aDestination.bHasMovedMarker && aDestination.bLastMarkerImmutable;
    const aWithSeparator = bImmutablePreviousMarker
      ? Buffer.concat([ aDestination.aBuffer, aMove.sPayload ])
      : bMarker && aDestination.bHasMovedMarker
        ? fzAppendMovedMarker( aDestination.aBuffer, aMove.sPayload )
        : fzAppend( aDestination.aBuffer, aMove.sPayload );
    const nStartByte = aWithSeparator.length - aMove.sPayload.length;
    aDestination.aBuffer = aWithSeparator;
    aDestination.bHasMovedMarker ||= bMarker;
    aDestination.bLastMarkerImmutable = bMarker
      && ( aMove.sTag.startsWith( "#s-" ) || aMove.sTag.startsWith( "#m-" ));
    maOutput.set( aMove.sDestinationFull, aDestination.aBuffer );
    aMove.vaMember.forEach(( aMember ) => {
      const nMemberStart = nStartByte + aMember.nStart - aMove.nStart;
      const nMemberEnd = nStartByte + aMember.nEnd - aMove.nStart;
      vaReport.push({
        sTag: aMember.sTag,
        sSource: aMember.sPathRelative,
        nSourceLine: aMember.nSourceLine,
        nSourceEndLine: aMember.nSourceEndLine,
        sDestination: aMember.sDestination,
        nDestinationLine: fnLineForOffset( aDestination.aBuffer, nMemberStart ),
        nDestinationEndLine: fnLineForOffset( aDestination.aBuffer, nMemberEnd - 1 )
      });
    });
  }
  const fIntegrity = aDeps.faProjectedIntegrity || faProjectedIntegrity;
  const aIntegrity = fIntegrity(
    sRoot, maOutput, aCache, vaMoveForIntegrity, aDeps
  );
  if( aIntegrity.sProblem !== null ){
    fWriteErr( `concord move: batch was not applied: ${aIntegrity.sProblem}\n` );
    return 1;
  }
  const maOriginal = ( aDeps.faOriginalFiles || faOriginalFiles )( maOutput );
  // @implements s-c6p2vk
  // @implements s-a9c4bw
  // @tested-by #ut-rm2c4d
  // @tested-by #ut-z2p5q8
  // @tested-by #ut-z6p9r2
  // #im-c3482481
  const aWrite = ( aDeps.fzAtomicReplace || fzAtomicReplace )( maOutput );
  // @implements s-rm0010
  // @tested-by #ut-q74mi4
  // #im-fd947fd9
  if( aWrite.sProblem !== null ){
    fWriteErr( `concord move: batch was not applied: ${aWrite.sProblem}\n` );
    return 1;
  }
  try{
    const fInvalidateCachedFiles = aDeps.fInvalidateCachedFiles
      || require( "../project-index/scripts/parse-cache.js" ).fInvalidateCachedFiles;
    const faAddDirty = aDeps.faAddDirty
      || require( "./dirty-worklist.js" ).faAddDirty;
    fInvalidateCachedFiles( sRoot, Array.from( new Set([
      ...maOutput.keys(), ...vaMove.map(( aMove ) => aMove.sPathRelative),
      ...vaMove.map(( aMove ) => aMove.sDestination )
    ])));
    const aDirty = faAddDirty( sRoot, {
      vaPath: Array.from( new Set(vaMove.flatMap(( aMove ) => [
        aMove.sPathRelative, aMove.sDestination
      ]))),
      vaTag: vaMoveForIntegrity.map(( aMove ) => aMove.sTag)
    });
    if( aDirty.sProblem ){
      const sRestoreProblem = ( aDeps.fsRestoreFiles || fsRestoreFiles )( maOriginal );
      fWriteErr( `concord move: files moved but dirty worklist update failed: ${aDirty.sProblem}\n` );
      if( sRestoreProblem ){
        fWriteErr( `concord move: rollback failed: ${sRestoreProblem}\n` );
      }
      return 1;
    }
  } catch( xError ){
    const sRestoreProblem = ( aDeps.fsRestoreFiles || fsRestoreFiles )( maOriginal );
    fWriteErr( `concord move: files moved but cache update failed: ${xError.message}\n` );
    if( sRestoreProblem ){
      fWriteErr( `concord move: rollback failed: ${sRestoreProblem}\n` );
    }
    return 1;
  }
  fWrite( vaReport.map(( aEntry ) => (
    `${aEntry.sTag} ${aEntry.sSource}:L${aEntry.nSourceLine}-L${aEntry.nSourceEndLine}`
    + ` -> ${aEntry.sDestination}:L${aEntry.nDestinationLine}`
    + `-L${aEntry.nDestinationEndLine}\n`
  )).join( "" ));
  return 0;
};

module.exports = { fzMain, faGroups, faSpanForEntry, faPathForMove,
  faProjectedIntegrity, fzAtomicReplace, faOriginalFiles, fsRestoreFiles,
  faTestPayloadBytes, fsHeaderSeparatorForPath, sUsage };
