"use strict";

const fsPosix = ( sPath ) => sPath.replace( /\\/g, "/" );

// @implements s-yecw0i
// @implements s-i13kgq
// @implements s-n6yjkn
// @tested-by #it-0e7gjp
// @tested-by #ut-mo6dpk
// #im-6b40fcb4
const faLegacy = ( sTarget, sTargetPath, sSidecarPath, sSidecarText ) => {
  const vsDirective = sSidecarText.split( /\r?\n/ )
    .map(( sLine, n ) => ({ sLine, nSidecarLine: n + 1 }))
    .filter(({ sLine }) => sLine.trim() !== "");
  const sPath = fsPosix( sTargetPath );
  const sDiff = [
    "--- a/" + sPath,
    "+++ b/" + sPath,
    "@@ -0,0 +1," + vsDirective.length + " @@",
    ...vsDirective.map(({ sLine }) => "+" + sLine),
    ""
  ].join( "\n" );
  const aApplied = faUnified(
    sTarget, sTargetPath, sSidecarPath, sDiff, true
  );
  return {
    ...aApplied,
    bLegacy: true,
    sDiff,
    vaDirective: aApplied.vaDirective.map(( aLine, n ) => ({
      ...aLine,
      nSidecarLine: vsDirective[ n ].nSidecarLine
    }))
  };
};

// @implements s-fh39a3
// @implements s-wt7bpq
// @implements s-n6yjkn
// @implements s-5hx2m3
// @implements s-zby0sx
// @implements s-n8f4qx
// @implements s-t5x4n8
// #im-61241e74
// @tested-by #it-knl4op
// @tested-by #ut-8jmugd
// @tested-by #it-ma9qjw
// @tested-by #ut-al12f3
// @tested-by #ut-0kd6bk
// @tested-by #ut-oopbh1
// @tested-by #ut-fqcnf8
const faUnified = (
  sTarget, sTargetPath, sSidecarPath, sPatch, bLegacy = false
) => {
  const vsPatch = sPatch.split( /\r?\n/ );
  const sPath = fsPosix( sTargetPath );
  if( vsPatch.length < 3
    || vsPatch[ 0 ] !== "--- a/" + sPath
    || vsPatch[ 1 ] !== "+++ b/" + sPath
  ){
    return { bOk: false, sReason: "diff target headers do not match" };
  }
  const vsTarget = sTarget.split( /\r?\n/ );
  const bFinalNewline = /(?:\r?\n)$/.test( sTarget );
  if( bFinalNewline ){ vsTarget.pop();}
  const vsOutput = [];
  const vnLineMap = [];
  const vaDirective = [];
  const vaScopeSeparator = [];
  let nTarget = 0;
  let nPatch = 2;
  let cDirective = 0;
  let nMarkedNoFinalNewline = null;
  const reHunk = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(?:.*)$/;
  const reDirective = /^(?:@------|\s*@(implements|tested-by|checks|follows)\b|\s*#im-(?:[a-f0-9]{8}|\?)|\s*\{#(?:ut|it|t)-(?:[a-z0-9]{6}|\?)(?:\s+[^}]+)?\})/;
  while( nPatch < vsPatch.length ){
    if( vsPatch[ nPatch ] === "" && nPatch === vsPatch.length - 1 ){ break; }
    const vsHunk = vsPatch[ nPatch ].match( reHunk );
    if( vsHunk === null ){
      return { bOk: false, sReason: "malformed unified diff hunk header" };
    }
    nPatch++;
    const nOldStart = Number( vsHunk[ 1 ] );
    const nOldCount = Number( vsHunk[ 2 ] === undefined ? 1 : vsHunk[ 2 ] );
    const nNewStart = Number( vsHunk[ 3 ] );
    const nNewCount = Number( vsHunk[ 4 ] === undefined ? 1 : vsHunk[ 4 ] );
    const nInsertAt = nOldCount === 0 ? nOldStart : nOldStart - 1;
    const nNewInsertAt = vsOutput.length + nInsertAt - nTarget;
    if( nInsertAt < nTarget || nInsertAt > vsTarget.length
      || nNewStart !== nNewInsertAt + 1
    ){
      return { bOk: false, sReason: "diff hunk position is stale or ambiguous" };
    }
    while( nTarget < nInsertAt ){
      vsOutput.push( vsTarget[ nTarget ] ); vnLineMap.push( nTarget + 1 ); nTarget++;
    }
    let cOld = 0, cNew = 0;
    let bPreviousLineMayHaveNoNewline = false;
    while( nPatch < vsPatch.length && !vsPatch[ nPatch ].startsWith( "@@ " )){
      if( vsPatch[ nPatch ] === "" && nPatch === vsPatch.length - 1 ){
        nPatch++;
        break;
      }
      const sLine = vsPatch[ nPatch++ ];
      if( sLine === "\\ No newline at end of file" ){
        const sNext = vsPatch[ nPatch ];
        if( !bPreviousLineMayHaveNoNewline
          || nMarkedNoFinalNewline !== null
          || ( sNext !== undefined && !sNext.startsWith( "@@ " )
            && !( sNext === "" && nPatch === vsPatch.length - 1 ))
        ){
          return { bOk: false, sReason: "malformed unified diff line" };
        }
        nMarkedNoFinalNewline = vsOutput.length;
        bPreviousLineMayHaveNoNewline = false;
        continue;
      }
      const ch = sLine[ 0 ];
      const sContent = sLine.slice( 1 );
      if( ch === "-" ){
        return { bOk: false, sReason: "diff sidecars may not remove or change target lines" };
      }
      if( ch === "+" ){
        if( !bLegacy && !reDirective.test( sContent )){
          return { bOk: false, sReason: "diff additions must be Concord directives" };
        }
        vsOutput.push( sContent ); vnLineMap.push( null ); cNew++;
        if( !bLegacy && sContent === "@------" ){
          vaScopeSeparator.push({
            sText: sContent, nSidecarLine: nPatch,
            nVirtualLine: vsOutput.length
          });
        } else {
          cDirective++;
          vaDirective.push({ sText: sContent, nSidecarLine: nPatch, nVirtualLine: vsOutput.length });
        }
        bPreviousLineMayHaveNoNewline = true;
      } else if( ch === " " ){
        if( nTarget >= vsTarget.length || vsTarget[ nTarget ] !== sContent ){
          return { bOk: false, sReason: "diff context does not match target exactly" };
        }
        vsOutput.push( vsTarget[ nTarget ] ); vnLineMap.push( nTarget + 1 ); nTarget++; cOld++; cNew++;
        bPreviousLineMayHaveNoNewline = true;
      } else {
        return { bOk: false, sReason: "malformed unified diff line" };
      }
    }
    if( cOld !== nOldCount || cNew !== nNewCount ){
      return { bOk: false, sReason: "unified diff hunk line counts do not match" };
    }
  }
  while( nTarget < vsTarget.length ){
    vsOutput.push( vsTarget[ nTarget ] ); vnLineMap.push( nTarget + 1 ); nTarget++;
  }
  if( nMarkedNoFinalNewline !== null
    && ( bFinalNewline || nMarkedNoFinalNewline !== vsOutput.length )
  ){
    return { bOk: false, sReason: "malformed unified diff line" };
  }
  if( cDirective === 0 && !bLegacy ){
    return { bOk: false, sReason: "diff sidecar adds no Concord directives" };
  }
  return {
    bOk: true,
    bLegacy: false,
    sDiff: sPatch,
    sText: vsOutput.join( "\n" ) + ( bFinalNewline ? "\n" : "" ),
    vaDirective,
    vaScopeSeparator,
    vnLineMap,
    sPath: fsPosix( sSidecarPath )
  };
};

// @implements s-c6h3r9
// @tested-by #ut-xgyc2a
// #im-4e259cfa
const fnTargetLineForVirtual = ( aOverlay, nVirtualLine ) => (
  aOverlay.vnLineMap[ nVirtualLine - 1 ] ?? null
);

// @implements s-yecw0i
// @implements s-n6yjkn
// #im-33e97c2b
// @tested-by #it-0e7gjp
// @tested-by #it-knl4op
// @tested-by #ut-l3ip7c
const faOverlay = ( sTarget, sTargetPath, sSidecarPath, sSidecarText ) => (
  /^---/.test( sSidecarText )
    ? faUnified( sTarget, sTargetPath, sSidecarPath, sSidecarText )
    : faLegacy( sTarget, sTargetPath, sSidecarPath, sSidecarText )
);

// @implements s-n6yjkn
// @implements s-wt7bpq
// @implements s-j0al1g
// #im-f752b376
// @tested-by #it-knl4op
// @tested-by #ut-pn9hja
const fsDiffForOverlay = ( sTarget, sTargetPath, sVirtual, vnLineMap ) => {
  const sPath = fsPosix( sTargetPath );
  const vsTarget = sTarget.split( /\r?\n/ );
  if( /(?:\r?\n)$/.test( sTarget )){ vsTarget.pop();}
  const vsVirtual = sVirtual.split( /\r?\n/ );
  if( /(?:\r?\n)$/.test( sVirtual )){ vsVirtual.pop();}
  const vaHunk = [];
  let nOriginal = 0;
  let nVirtual = 0;
  while( nVirtual < vsVirtual.length ){
    if( vnLineMap[ nVirtual ] !== null ){
      nOriginal++;
      nVirtual++;
      continue;
    }
    const nAt = nOriginal;
    const nBefore = nVirtual;
    const vsAdded = [];
    while( nVirtual < vsVirtual.length && vnLineMap[ nVirtual ] === null ){
      vsAdded.push( vsVirtual[ nVirtual++ ]);
    }
    vaHunk.push(
      `@@ -${nAt},0 +${nBefore + 1},${vsAdded.length} @@`,
      ...vsAdded.map(( sLine ) => "+" + sLine)
    );
  }
  if( nOriginal !== vsTarget.length ){
    throw new Error( "sidecar line map does not cover the target" );
  }
  return [ "--- a/" + sPath, "+++ b/" + sPath, ...vaHunk, "" ].join( "\n" );
};

module.exports = {
  faOverlay, fsDiffForOverlay, faLegacy, faUnified, fnTargetLineForVirtual
};
