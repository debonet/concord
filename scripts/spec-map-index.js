"use strict";

let TreeReader, faParseSpec, faParseTest, faAnalysis, faMapForModel;

// @implements s-zrgt7e
// #im-83fc7cd0
// @tested-by #it-dal7u5
// @tested-by #ut-swd72u
const fs = require( "fs" );
const path = require( "path" );
const crypto = require( "crypto" );
const babelParser = require( "@babel/parser" );
const { ParseCache } = require( "./spec-map-cache.js" );
const { faOverlay, fsDiffForOverlay } = require( "./concord-overlay.js" );
const { faModules } = require( "./modularization.js" );
const { fsCompletenessLine } = require( "./spec-map-completeness.js" );
const { fsNormal, fsHashForText, fsHashForBytes } = require( "./spec-map-text-identity.js" );
const { fbCallCoveredBy, fsPlace } = require( "./spec-map-core-helpers.js" );
const { fbLegacySpecificationLinkHashes } = require(
  "./specification-link-policy.js"
);
const { faWorklistPageRenderers } = require( "./spec-map-worklist-page.js" );
const { faParser } = require( "./spec-map-parser.js" );
const { aFormGuard } = require( "./spec-map-guard-form.js" );
const {
  faReaders, asLanguageName, faProgramForPath, ftMaskRust, fnRustBlockEnd
} = require( "./languages" );

// @implements s-etnggy
// @tested-by #ut-kw8ndb
// #im-b147b4de
const fsFingerprintParser = ( aConfig ) => crypto.createHash( "sha256" )
  .update( process.version )
  .update( JSON.stringify( aConfig ))
  .update( fs.readFileSync( __filename ))
  .update( fs.readFileSync( require.resolve( "./languages" )))
  .update( asLanguageName.map(( sLanguage ) => fs.readFileSync(
    require.resolve( "./languages/" + sLanguage )
  )).join( "\n" ))
  .update( fs.readFileSync( require.resolve( "./concord-overlay.js" )))
  .update( fs.readFileSync( require.resolve( "./spec-map-cache.js" )))
  .update( fs.readFileSync( require.resolve( "./spec-map-parser.js" )))
  .update( fs.readFileSync( require.resolve( "./spec-map-guard-form.js" )))
  .update( fs.readFileSync( require.resolve( "./spec-map-observations.js" )))
  .update( fs.readFileSync( require.resolve( "@babel/parser" )))
  .digest( "hex" );
const {
  sFileConfig, ConfigReader, fnPrefixMatched
} = require( "./concord-config.js" );
const {
  faObservations, faSidObservation, faAssignObservations
} = require( "./spec-map-observations.js" );

const reHeading = /^(#{1,6})\s/;
// @implements s-5un01z
// #im-32f66daf
// @tested-by #it-xjngq2
// @tested-by #ut-7bdl6q
const reOwnerText = /^\s*@spec/;
const reOwnerLine = /^\s*\/\/ @spec +(\S+\.md)\s*$/;
// @implements s-eawgvu
// @implements s-5un01z
// @implements s-7feec8
// #im-b76ea785
// @tested-by #it-ivbhsh
// @tested-by #it-xjngq2
// @tested-by #ut-vi3904
// @tested-by #ut-dhk6vz
const reLinkText = /^\s*@proves/;
const reLinkLine = new RegExp(
  "^\\s*// @proves +([a-z]-[a-z0-9]{6})(?:@([0-9a-f]{7}))?\\s*$"
);
const reLinkLoose = /@proves\s+([a-z]-[a-z0-9]*)@?(\S*)/;
const reLinkPart = /^(\s*\/\/ @(?:proves|guards) +)(\S+?)\s+part=(\S*)/;
const sReasonPartLink = (
  "part link: --split-parts splits it into derived statements"
);
const sReasonPartList = (
  "part list: --split-parts splits it into derived statements"
);
// @implements s-eawgvu
// @implements s-5un01z
// #im-fbe8ed52
// @tested-by #it-vewy0s
// @tested-by #it-ivbhsh
// @tested-by #it-xjngq2
// @tested-by #ut-pfui6m
const aFormLink = {
  reText: reLinkText, reLine: reLinkLine, reLoose: reLinkLoose, bGuard: false
};
// @implements s-5un01z
// #im-599df6f9
// @tested-by #it-co7hbp
// @tested-by #it-8d97xl
// @tested-by #it-slw7gw
// @tested-by #ut-8lvn3w
const reFollowsText = /^\s*@follows/;
const reFollowsLine = new RegExp(
  "^\\s*// @follows +([a-z]-[a-z0-9]{6})@([0-9a-f]{7})\\s*$"
);
const reFollowsBlock = new RegExp(
  "^\\s*/\\* *@follows +([a-z]-[a-z0-9]{6})@([0-9a-f]{7}) *\\*/\\s*$"
);
const reFollowsLoose = /@follows\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/;
// @implements s-5un01z
// #im-f8625bd4
// @tested-by #ut-3hkq1h
const reImplementsText = /^\s*@implements/;
const reImplementsLine = /^\s*\/\/ @implements +([a-z]-[a-z0-9]{6})(?:@([0-9a-f]{7}))?\s*$/;
const reImplementsLoose = /@implements\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/;
// @implements s-5un01z
// @tested-by #ut-rmbpvs
// #im-606e8f91
const reTestedByText = /^\s*@tested-by/;
const reTestedByLine = /^\s*\/\/ @tested-by +(\S+)\s*$/;
const reTestedByBlock = /^\s*\/\* *@tested-by +(\S+) *\*\/\s*$/;
const reTestedByLoose = /@tested-by\s+(\S+)/;
// @implements s-5un01z
// #im-effebeac
// @tested-by #it-dw9zix
// @tested-by #it-gwlwsx
// @tested-by #it-0rbd15
// @tested-by #it-9ynue2
// @tested-by #ut-xh04dj
const reChecksText = /^\s*@checks/;
const reChecksLine = /^\s*\/\/ @checks +([a-z]-[a-z0-9]{6})@([0-9a-f]{7})\s*$/;
const reChecksBlock = /^\s*\/\* *@checks +([a-z]-[a-z0-9]{6})@([0-9a-f]{7}) *\*\/\s*$/;
const reChecksLoose = /@checks\s+([a-z]-[a-z0-9]*)@?([0-9a-f]*)/;
// @implements s-5un01z
// #im-633bcc15
// @tested-by #ut-29jhoy
const aFormImplements = {
  reText: reImplementsText,
  reLine: reImplementsLine,
  reLoose: reImplementsLoose,
  bGuard: false
};
const vtKindMisplacedInTest = [
  [ "tested-by", reTestedByText, reTestedByLoose ],
  [ "checks", reChecksText, reChecksLoose ]
];
const reNever = /(?!)/;
const reFileJsx = /\.(?:jsx|tsx)$/;
const reRunLine = /^\s*\/\/\s*@(?:spec|proves|guards|implements)/;
const reSpacePlus = /\s*\+\s*/y;
const reSpace = /\s*/y;
const reMarkerOpen = /\{#[a-z]-/g;
// @implements s-w2zn7d
// @implements s-eab7vh
// @implements s-l2muht
// @implements s-s0x8ie
// @implements s-ptc52y
// #im-f00ff419
// @tested-by #it-h2qwih
// @tested-by #it-rf1p53
// @tested-by #it-bl91kn
// @tested-by #it-fjgk6r
// @tested-by #it-alzn0v
// @tested-by #ut-4is82h
const reMarkerToken = new RegExp(
  "\\{#([a-z]-[^}\\s{]*)"
  + "(?: <((?:(?! >| parts=| surface=| via=| for=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: >((?:(?! parts=| surface=| via=| for=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: parts=((?:(?! surface=| via=| for=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: surface=((?:(?! via=| for=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: via=((?:(?! via=| for=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: for=((?:(?! via=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: via=((?:(?! via=| superseded-by=| probe(?: |\\})| not-yet-implemented\\})[^}{\\n])*))?"
  + "(?: superseded-by=([^}\\s]+))?"
  + "( probe(?= not-yet-implemented\\}|\\}))?"
  + "( not-yet-implemented(?=\\}))?(\\})?",
  "y"
);
const rePartLabel = /^[a-z0-9-]+$/;
const reStableLineId = /^[a-z]-[a-z0-9]{6}$/;
const reInclusionOpen = /\{[a-z]-/g;
const reInclusionToken = /\{([a-z]-[^}\s{]*)(\})?/y;
const reInclusionId = /^[a-z]-(?:[a-z0-9]{6}|\?[a-z0-9]+)$/;
const reIdPartWell = /^([a-z])-(?:([a-z0-9]{6})|\?([a-z0-9]*))$/;
const reRefId = /^([a-z]-[a-z0-9]{6})(?:@([0-9a-f]{7}))?$/;
// @implements s-y462l3
// #im-6e899a90
// @tested-by #it-bl91kn
// @tested-by #ut-m1exjg
const reRefLabel = /^([a-z])-\?([a-z0-9]+)$/;
// @implements s-fc5ccj
// #im-b48a1622
// @tested-by #it-h2qwih
// @tested-by #ut-gv8nwo
const sTypeLine = "spdmig";
const sTypeRoot = "sm";
const sTypeTargeted = "p";
const asNameForType = {
  s: "statement",
  p: "pointer",
  d: "definition",
  m: "motive",
  i: "interactive check",
  g: "guidance"
};
// @implements s-en1xk7
// @implements s-9zllrl
// #im-6d27a23b
// @tested-by #ut-4b3irr
const reTargetId = /^[a-z]-[a-z0-9]{6}$/;
const reTargetSlug = new RegExp(
  "^([\\w.@/-]+\\.md)#([\\p{L}\\p{N}]+(?:-[\\p{L}\\p{N}]+)*)$", "u"
);
const reTargetCollection = /^(?:[\w.@-]+\/)*\*\/specs?\/$/;
const reTargetPath = new RegExp(
  "^(?!/)(?!(?:.*/)?\\.\\.(?:/|$))[\\w.@-]+(?:/[\\w.@-]+)*/?$"
);
// @implements s-khw3hm
// @implements s-ggobif
// #im-f88a0380
// @tested-by #it-sge4pr
// @tested-by #it-c0gq7z
// @tested-by #ut-95evzx
const asVerdictForFlag = {
  "--pass": "pass", "--fail": "fail", "--unable": "unable", "--reopen": "reopen"
};
const asFlagNote = new Set([ "--pass", "--fail", "--unable" ]);
// @implements s-yu6zet
// #im-d0b9f1de
// @tested-by #it-pusi5e
// @tested-by #ut-6vc7d4
const asVerdictReset = new Set([ "reset", "reopen", "unable" ]);
const asKeyAnswer = new Set([ "pass", "fail", "unable" ]);
// @implements s-4kpjgj
// #im-bdbbafac
// @tested-by #it-23hvam
// @tested-by #ut-b6h68b
const asEntityForChar = {
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
};
const asWhyForReason = {
  reworded: "Reworded since its pass on ",
  code: "The code it checks changed since its pass on "
};
// @implements s-ocpfpw
// #im-98bad7c6
// @tested-by #it-y4bnx6
// @tested-by #ut-iph78r
const reSlugGap = /[^\p{L}\p{N}]+/gu;
const reSlugEdge = /^-+|-+$/g;
// @implements s-atk0wi
// @tested-by #ut-mjytnc
// #im-36afe3fc
const reArticleLead = /^(?:the|an|a)\s+/i;
// @implements s-w2msh4
// #im-240bffb7
// @tested-by #it-zx549b
// @tested-by #ut-lsj8rg
const reFenceOpen = /^\s*(`{3,}|~{3,})/;
const reFenceClose = /^\s*(`{3,}|~{3,})\s*$/;
const reTableRow = /^\s*\|/;
const reBlockBullet = /^\s*(?:[*+-]|\d+[.)])(?= )/;
const reQuoteLead = /^\s*>(?:\s*>)*/;
const reTitle = /^#\s/;
const reH2Exempt = /^##\s+(?:Purpose|Dependencies)\b/;
const reWordChar = /[\p{L}\p{N}]/u;
const reQuoted = /"([^"]*)"/g;
const reTickRun = /`+/g;
const sLineComplete = "Statement ids: complete";
const sIdChar = "abcdefghijklmnopqrstuvwxyz0123456789";
const cIdChar = 6;
const cWordOpening = 8;
const cTermMin = 3;

const fvsMatch = ( re, sText ) => (
  Array.from( sText.matchAll( re ), ( vsGroup ) => vsGroup[ 1 ] )
);

const fnLevelHeading = ( sLine ) => {
  const vsGroup = sLine.match( reHeading );
  return vsGroup === null ? Infinity : vsGroup[ 1 ].length;
};

const fsWords = ( sText ) => (
  sText.split( " " ).slice( 0, cWordOpening ).join( " " )
);

// @implements s-jg7ill
// #im-5e1fa327
// @tested-by #it-zx549b
// @tested-by #ut-hcytvf
const fsFenceAfter = ( sLine, sFence ) => {
  if( sFence === null ){
    const vsGroup = sLine.match( reFenceOpen );
    return vsGroup === null ? null : vsGroup[ 1 ];
  }
  const vsGroup = sLine.match( reFenceClose );
  const bClose = (
    vsGroup !== null
    && vsGroup[ 1 ][ 0 ] === sFence[ 0 ]
    && vsGroup[ 1 ].length >= sFence.length
  );
  return bClose ? null : sFence;
};

// @implements s-b1flmr
// #im-ffe81aa5
// @tested-by #it-dsrdgm
// @tested-by #ut-p14r9v
const fsKindForLine = ( sLine, sFence ) => {
  if( sFence !== null || reFenceOpen.test( sLine )){ return "fence";}
  if( sLine.trim() === "" ){ return "blank";}
  if( reHeading.test( sLine )){ return "heading";}
  if( reTableRow.test( sLine )){ return "table";}
  return reBlockBullet.test( sLine ) ? "bullet" : "text";
};

const fbBlockEnds = ( sLine ) => (
  sLine.trim() === ""
  || reHeading.test( sLine )
  || reTableRow.test( sLine )
  || reBlockBullet.test( sLine )
);

// @implements s-pwxuov
// @implements s-ytmdql
// #im-470f5c42
// @tested-by #it-fcd4cr
// @tested-by #ut-70ss1m
const fbLineInSpan = ( vsOpen, vsLine, nLine ) => {
  const nEnd = vsLine.findIndex(( sLine, n ) => (
    n > nLine && fbBlockEnds( sLine )
  ));
  const sBefore = vsOpen.join( "\n" ) + "\n";
  const sText = sBefore + vsLine.slice(
    nLine, nEnd < 0 ? vsLine.length : nEnd
  ).join( "\n" );
  return fbInSpan( fvtSpanForText( sText ), sBefore.length );
};

const fvsOpenAfter = ( vsOpen, sKind, sLine ) => {
  if( sKind === "bullet" ){ return [ sLine ];}
  if( sKind !== "text" ){ return null;}
  return vsOpen === null ? [ sLine ] : vsOpen.concat( sLine );
};

// @implements s-jg7ill
// @implements s-pwxuov
// @implements s-ytmdql
// #im-ca67fc8c
// @tested-by #it-fcd4cr
// @tested-by #it-zx549b
// @tested-by #ut-46ml4p
const fvsKindForLines = ( vsLine ) => {
  let sFence = null;
  let vsOpen = null;
  return vsLine.map(( sLine, nLine ) => {
    const bSpan = (
      sFence === null
      && vsOpen !== null
      && reFenceOpen.test( sLine )
      && fbLineInSpan( vsOpen, vsLine, nLine )
    );
    const sKind = bSpan ? "text" : fsKindForLine( sLine, sFence );
    if( !bSpan ){ sFence = fsFenceAfter( sLine, sFence );}
    vsOpen = fvsOpenAfter( vsOpen, sKind, sLine );
    return sKind;
  });
};

// @implements s-ilmml1
// #im-92f7e8f6
// @tested-by #ut-tlw5xs
const fvaBlockForKind = ( vsKind ) => {
  const vaBlock = [];
  let aOpen = null;
  vsKind.forEach(( sKind, nLine ) => {
    if( sKind === "text" && aOpen !== null ){ aOpen.vnLine.push( nLine );}
    else if( sKind === "fence" || sKind === "blank" ){ aOpen = null;}
    else{
      const aBlock = {
        sKind: sKind === "text" ? "paragraph" : sKind,
        vnLine: [ nLine ]
      };
      vaBlock.push( aBlock );
      aOpen = sKind === "bullet" || sKind === "text" ? aBlock : null;
  }});
  return vaBlock;
};

const fnColForLine = ( sLine, bBullet ) => {
  const vsQuote = sLine.match( reQuoteLead );
  const vsBullet = bBullet ? sLine.match( reBlockBullet ) : null;
  return Math.max(
    vsQuote === null ? 0 : vsQuote[ 0 ].length,
    vsBullet === null ? 0 : vsBullet[ 0 ].length
  );
};

// @implements s-ilmml1
// @tested-by #ut-g4f88n
// #im-e0a2361d
const faTextForBlock = ( aBlock, vsLine ) => {
  const vaSeg = [];
  let sText = "";
  aBlock.vnLine.forEach(( nLine, n ) => {
    const nCol = fnColForLine(
      vsLine[ nLine ], n === 0 && aBlock.sKind === "bullet"
    );
    if( n > 0 ){ sText += "\n";}
    vaSeg.push({ nLine, nCol, nStart: sText.length });
    sText += vsLine[ nLine ].slice( nCol );
  });
  return { ...aBlock, sText, vaSeg };
};

// @implements s-ytmdql
// @implements s-mm67bx
// #im-b9cdeb34
// @tested-by #ut-9hfpdh
// @tested-by #it-fcd4cr
const fvtSpanForText = ( sText ) => {
  const vtRun = Array.from(
    sText.matchAll( reTickRun ), ( vs ) => [ vs.index, vs[ 0 ].length ]
  );
  const vtSpan = [];
  for( let n = 0; n < vtRun.length; n++ ){
    const nClose = vtRun.findIndex(( tRun, nRun ) => (
      nRun > n && tRun[ 1 ] === vtRun[ n ][ 1 ]
    ));
    if( nClose >= 0 ){
      vtSpan.push([ vtRun[ n ][ 0 ], vtRun[ nClose ][ 0 ], vtRun[ n ][ 1 ]]);
      n = nClose;
  }}
  return vtSpan;
};

const fbInSpan = ( vtSpan, nPos ) => vtSpan.some(( tSpan ) => (
  nPos >= tSpan[ 0 ] && nPos < tSpan[ 1 ] + tSpan[ 2 ]
));

const fvsSpanContent = ( sText ) => fvtSpanForText( sText ).map(( tSpan ) => (
  sText.slice( tSpan[ 0 ] + tSpan[ 2 ], tSpan[ 1 ]).trim()
));

// @implements s-8yzzoh
// @implements s-gry2es
// #im-9f0fa4aa
// @tested-by #it-h2qwih
// @tested-by #it-wgmsvs
// @tested-by #ut-gra2yi
const fvnMarkerForText = ( sText ) => {
  const vtSpan = fvtSpanForText( sText );
  return Array.from( sText.matchAll( reMarkerOpen ), ( vs ) => vs.index )
    .filter(( n ) => !fbInSpan( vtSpan, n ));
};

const fsGroup = ( vsGroup, n ) => (
  vsGroup[ n ] === undefined ? null : vsGroup[ n ]
);

// @implements s-8yzzoh
// @implements s-7h4j0s
// @implements s-l2muht
// @implements s-s0x8ie
// @implements s-ptc52y
// @implements s-6dpng1
// @implements s-w2zn7d
// @implements s-k4mfcb
// @implements s-vwf1wr
// #im-79f20a4a
// @tested-by #it-h2qwih
// @tested-by #it-hwfuk6
// @tested-by #it-rf1p53
// @tested-by #it-jp0kz1
// @tested-by #it-bl91kn
// @tested-by #it-g64rwx
// @tested-by #it-fjgk6r
// @tested-by #it-alzn0v
// @tested-by #it-156vkp
// @tested-by #ut-yoskjq
const faTokenAt = ( sText, nPos ) => {
  reMarkerToken.lastIndex = nPos;
  const vsGroup = reMarkerToken.exec( sText );
  const vsWell = vsGroup[ 1 ].match( reIdPartWell );
  return {
    sToken: vsGroup[ 0 ],
    sIdPart: vsGroup[ 1 ],
    sType: vsGroup[ 1 ][ 0 ],
    sList: fsGroup( vsGroup, 2 ),
    sTargets: fsGroup( vsGroup, 3 ),
    sParts: fsGroup( vsGroup, 4 ),
    sSurface: fsGroup( vsGroup, 5 ),
    sFor: fsGroup( vsGroup, 7 ),
    sVia: fsGroup( vsGroup, 6 ) === null
      ? fsGroup( vsGroup, 8 )
      : fsGroup( vsGroup, 6 ),
    bViaEarly: vsGroup[ 6 ] !== undefined,
    sSupersededBy: fsGroup( vsGroup, 9 ),
    bProbe: vsGroup[ 10 ] !== undefined,
    bNotImplemented: vsGroup[ 11 ] !== undefined,
    bClosed: vsGroup[ 12 ] !== undefined,
    bWell: vsWell !== null && sTypeLine.includes( vsGroup[ 1 ][ 0 ]),
    sBody: vsWell === null ? null : fsGroup( vsWell, 2 ),
    sLabel: vsWell === null ? null : fsGroup( vsWell, 3 )
  };
};

// @implements s-fc5ccj
// #im-9f2ed756
// @tested-by #ut-wa9851
const fsTypeLine = ( sType ) => (
  ( asNameForType[ sType ] || "unknown" ) + " (" + sType + ")"
);

const fsOnType = ( sWhat, sType ) => (
  sWhat + " on a line of type " + fsTypeLine( sType )
);

// @implements s-en1xk7
// #im-3aa36379
// @tested-by #it-hwfuk6
// @tested-by #it-wuv5kc
// @tested-by #ut-4fhfpl
const fsKindForTarget = ( sTarget ) => {
  if( reTargetId.test( sTarget )){ return "id";}
  if( reTargetSlug.test( sTarget )){ return "slug";}
  if( reTargetCollection.test( sTarget )){ return "collection";}
  return reTargetPath.test( sTarget ) ? "path" : null;
};

const fsPathClean = ( sPath ) => (
  fsPosix( path.normalize( sPath )).replace( /\/+$/, "" )
);

const fbCodeTarget = ( sTarget, sPathSpecs = "specs" ) => {
  const sKind = fsKindForTarget( sTarget );
  if( sKind !== "path" ){ return false;}
  const sPath = fsPathClean( sTarget );
  return sPath !== sPathSpecs && !sPath.startsWith( sPathSpecs + "/" );
};

// @implements s-7h4j0s
// #im-43e6f5ff
// @tested-by #ut-mzr9vt
const fvsTargetForMarker = ( aMarker ) => (
  aMarker.sTargets === null ? [] : aMarker.sTargets.split( "," )
);

// @implements s-en1xk7
// @implements s-9zllrl
// @implements s-7h4j0s
// #im-77c04481
// @tested-by #it-ba240n
// @tested-by #it-hwfuk6
// @tested-by #it-wuv5kc
// @tested-by #ut-besv7r
const fsReasonForTargetForm = ( sTarget ) => {
  if( sTarget === "" ){ return "empty target";}
  return fsKindForTarget( sTarget ) === null
    ? "target " + sTarget + " in no known form"
    : null;
};

// @implements s-7h4j0s
// @implements s-w75973
// @implements s-yt94mj
// #im-b514cf73
// @tested-by #ut-qltua6
// @tested-by #ut-27ttx9
// @tested-by #it-hwfuk6
// @tested-by #it-wuv5kc
// @tested-by #it-hcsjkf
// @tested-by #it-ba240n
const fvsReasonForTargets = ( aToken ) => {
  if( !sTypeTargeted.includes( aToken.sType )){
    return aToken.sTargets === null
      ? []
      : [ fsOnType( "target list", aToken.sType )];
  }
  if( aToken.sTargets === null ){
    return [ "no target list on a line of type " + fsTypeLine( aToken.sType )];
  }
  return aToken.sTargets.split( "," )
    .map( fsReasonForTargetForm )
    .filter( Boolean );
};

// @implements s-johg6m
// #im-bf92b67c
// @tested-by #it-8znvj6
// @tested-by #ut-52ddkx
const fsReasonForAudienceLabels = ( vsLabel ) => {
  if( vsLabel.includes( "" )){ return "audience list holds an empty label";}
  if( !vsLabel.every(( sLabel ) => rePartLabel.test( sLabel ))){
    return "audience list holds a label in another form";
  }
  return new Set( vsLabel ).size < vsLabel.length
    ? "audience list names a label twice"
    : null;
};

// @implements s-johg6m
// #im-37baa45e
// @tested-by #ut-nz4r24
const fvsReasonForAudience = ( aToken ) => {
  if( aToken.sType !== "g" ){
    return aToken.sFor === null
      ? []
      : [ fsOnType( "audience list", aToken.sType )];
  }
  if( aToken.sFor === null ){ return [ "guidance with no audience list" ];}
  const sReason = fsReasonForAudienceLabels( aToken.sFor.split( "," ));
  return sReason === null ? [] : [ sReason ];
};

// @implements s-5ljuu2
// #im-e17ef17d
// @tested-by #ut-lkces1
const sViaPrompt = "prompt";

const fsReasonForVia = ( aToken ) => {
  if( aToken.sVia === null ){ return null;}
  if( aToken.sType !== "g" ){ return fsOnType( "via= flag", aToken.sType );}
  if( aToken.sVia !== sViaPrompt ){
    return "via= value " + aToken.sVia + " is not " + sViaPrompt;
  }
  return aToken.bViaEarly && aToken.sFor !== null
    ? "via= before the audience list"
    : null;
};

// @implements s-bzlx4r
// #im-0ae5b145
// @tested-by #it-x0ohf0
// @tested-by #it-gaoaym
// @tested-by #ut-cwx9cc
const fvsReasonForSupersededBy = ( aToken ) => {
  if( aToken.sSupersededBy === null ){ return [];}
  if( aToken.sType !== "m" ){
    return [ "superseded-by attribute may only be carried by a motive" ];
  }
  if( !aToken.bClosed ){
    return [ "malformed or repeated superseded-by attribute" ];
  }
  return reStableLineId.test( aToken.sSupersededBy )
    ? [] : [ "superseded-by must name a complete motive id" ];
};

// @implements s-k4mfcb
// #im-9723a1d8
// @tested-by #it-g64rwx
// @tested-by #ut-rvgtn9
const fbViaPrompt = ( aToken ) => (
  aToken.sVia !== null && fsReasonForVia( aToken ) === null
);

// @implements s-s0x8ie
// @implements s-ni7ark
// @implements s-xo5d9n
// #im-4ab42473
// @tested-by #it-fjgk6r
// @tested-by #it-bgnkkl
// @tested-by #ut-zqy7fu
const fsReasonForSurface = ( aToken, cInclusion ) => {
  if( aToken.sSurface === null ){ return null;}
  if( aToken.sType !== "s" ){ return fsOnType( "surface flag", aToken.sType );}
  if( aToken.sSurface === "" ){ return "surface flag with an empty label";}
  if( aToken.sSurface.includes( "," )){
    return "surface flag with more than one label";
  }
  if( !rePartLabel.test( aToken.sSurface )){
    return "surface flag with a label in another form";
  }
  return cInclusion === 0
    ? "surface flag on a statement with no inclusion"
    : null;
};

// @implements s-7llevg
// @implements s-johg6m
// @implements s-6dpng1
// @implements s-ni7ark
// @implements s-xo5d9n
// @implements s-4qpk97
// #im-8fec2278
// @tested-by #it-h2qwih
// @tested-by #it-8znvj6
// @tested-by #it-jp0kz1
// @tested-by #it-9hy0dv
// @tested-by #it-bgnkkl
// @tested-by #ut-7k5axf
const fvsReasonForAttr = ( aToken, cInclusion ) => [
  aToken.sParts === null ? null : sReasonPartList,
  fsReasonForSurface( aToken, cInclusion ),
  aToken.sType !== "s" && aToken.bProbe
    ? fsOnType( "probe flag", aToken.sType )
    : null,
  aToken.sType !== "s" && aToken.bNotImplemented
    ? fsOnType( "not-yet-implemented flag", aToken.sType )
    : null,
  aToken.bNotImplemented && /^s-\?/.test( aToken.sIdPart )
    ? "not-yet-implemented flag on a placeholder"
    : null,
  fsReasonForVia( aToken )
].filter( Boolean ).concat(
  fvsReasonForTargets( aToken ),
  fvsReasonForAudience( aToken ),
  fvsReasonForSupersededBy( aToken )
);

// @implements s-7llevg
// @implements s-gry2es
// #im-c2b1ee2c
// @tested-by #it-h2qwih
// @tested-by #it-wgmsvs
// @tested-by #ut-br7fyo
const fsReasonMalformed = ( aToken, aBlock, sText ) => {
  if( !aToken.bWell && !sTypeLine.includes( aToken.sType )){
    return "malformed: no line type " + aToken.sType;
  }
  const bMalformed = (
    !aToken.bWell
    || !aToken.bClosed
    || aBlock.sKind === "heading"
    || sText === ""
  );
  return bMalformed ? "malformed" : null;
};

const fsReasonForParts = ( vsPart ) => {
  if( !vsPart.every(( sPart ) => rePartLabel.test( sPart ))){
    return "part list holds a label in another form";
  }
  return new Set( vsPart ).size < vsPart.length
    ? "part list names a label twice"
    : null;
};

const fvsPartForMarker = ( aMarker ) => {
  if( aMarker.sParts === null || aMarker.sType !== "s" ){ return null;}
  const vsPart = aMarker.sParts.split( "," );
  return fsReasonForParts( vsPart ) === null ? vsPart : null;
};

// @implements s-ixasv4
// #im-6a749d5d
// @tested-by #ut-gif6tj
const faSegAt = ( vaSeg, nPos ) => (
  vaSeg.filter(( aSeg ) => aSeg.nStart <= nPos ).pop()
);

// @implements s-ixasv4
// #im-2d03904e
// @tested-by #ut-swi91n
const fnOffsetAt = ( aCtx, aBlock, nPos ) => {
  const aSeg = faSegAt( aBlock.vaSeg, nPos );
  return aCtx.vnLineStart[ aSeg.nLine ] + aSeg.nCol + nPos - aSeg.nStart;
};

// @implements s-ixasv4
// #im-74fb4cf8
// @tested-by #ut-bwfdan
const faInclusionAt = ( aCtx, aBlock, nPos, nStart ) => {
  reInclusionToken.lastIndex = nPos;
  const vsGroup = reInclusionToken.exec( aBlock.sText );
  return {
    sWritten: vsGroup[ 0 ],
    aRef: vsGroup[ 2 ] !== undefined && reInclusionId.test( vsGroup[ 1 ])
      ? faRefParsed( vsGroup[ 1 ])
      : null,
    sPath: aCtx.sPath,
    nLine: faSegAt( aBlock.vaSeg, nPos ).nLine + 1,
    nOffset: fnOffsetAt( aCtx, aBlock, nPos ),
    nRel: nPos - nStart
  };
};

// @implements s-ixasv4
// @implements s-8ej89k
// @implements s-yallh6
// #im-aee15b75
// @tested-by #it-drbjys
// @tested-by #it-pxa8dt
// @tested-by #ut-kqt3xa
// @tested-by #ut-58xsx6
const fvaInclusionForText = ( aCtx, aBlock, nStart, nEnd ) => {
  const vtSpan = fvtSpanForText( aBlock.sText );
  return Array.from(
    aBlock.sText.slice( 0, nEnd ).matchAll( reInclusionOpen ),
    ( vs ) => vs.index
  )
    .filter(( nPos ) => nPos >= nStart && !fbInSpan( vtSpan, nPos ))
    .map(( nPos ) => faInclusionAt( aCtx, aBlock, nPos, nStart ));
};

// @implements s-eab7vh
// @implements s-7llevg
// @implements s-m176ue
// @implements s-yyli5x
// @implements s-k4mfcb
// @implements s-gry2es
// @implements s-ar1i87
// @implements s-ilmml1
// @implements s-6dpng1
// @implements s-m3nvmc
// @implements s-s0vyhy
// @implements s-ni7ark
// @implements s-xo5d9n
// @implements s-ixasv4
// @implements s-r1opde
// @implements s-8ej89k
// @implements s-vwf1wr
// @implements s-y1fknl
// @implements s-06hocw
// #im-5782cc85
// @tested-by #it-h2qwih
// @tested-by #it-hwfuk6
// @tested-by #it-rf1p53
// @tested-by #it-g64rwx
// @tested-by #it-ugczvo
// @tested-by #it-jp0kz1
// @tested-by #it-dsrdgm
// @tested-by #it-x2za6w
// @tested-by #it-wgmsvs
// @tested-by #it-fcd4cr
// @tested-by #it-zx549b
// @tested-by #it-n8crnv
// @tested-by #it-yhdny5
// @tested-by #it-bl91kn
// @tested-by #it-9hy0dv
// @tested-by #it-drbjys
// @tested-by #it-fjgk6r
// @tested-by #it-bgnkkl
// @tested-by #it-pxa8dt
// @tested-by #it-alzn0v
// @tested-by #it-156vkp
// @tested-by #ut-cjykli
// @tested-by #ut-dsuabo
// @tested-by #ut-9rlv7h
const faMarkerAt = ( aCtx, aBlock, vnMarker, nMarker ) => {
  const nPos = vnMarker[ nMarker ];
  const aToken = faTokenAt( aBlock.sText, nPos );
  const nEnd = nMarker + 1 < vnMarker.length
    ? vnMarker[ nMarker + 1 ]
    : aBlock.sText.length;
  const nStart = nPos + aToken.sToken.length;
  const sTextRaw = aBlock.sText.slice( nStart, nEnd );
  const sText = fsNormal( sTextRaw );
  const bPlaceholder = aToken.bWell && aToken.sLabel !== null;
  const aSeg = faSegAt( aBlock.vaSeg, nPos );
  const vaInclusion = aToken.sType === "s"
    ? fvaInclusionForText( aCtx, aBlock, nStart, nEnd )
    : [];
  const sReasonMalformed = fsReasonMalformed( aToken, aBlock, sText );
  return {
    ...aToken,
    sPath: aCtx.sPath,
    nLine: aSeg.nLine + 1,
    nOffset: fnOffsetAt( aCtx, aBlock, nPos ),
    nBlock: aBlock.nBlock,
    nPosBlock: nPos,
    nEndBlock: nEnd,
    sId: aToken.bWell && !bPlaceholder ? aToken.sIdPart : null,
    bPlaceholder: bPlaceholder && aToken.bClosed,
    bMalformed: sReasonMalformed !== null,
    sReasonMalformed,
    vsReasonAttr: fvsReasonForAttr( aToken, vaInclusion.length ),
    bViaPrompt: fbViaPrompt( aToken ),
    sTextRaw,
    vaInclusion,
    sText,
    sTextIncluded: sText,
    sHash: fsHashForText( sText )
  };
};

// @implements s-eab7vh
// @implements s-8yzzoh
// @implements s-ilmml1
// #im-188634db
// @tested-by #ut-wz476i
const fvaMarkerForBlock = ( aCtx, aBlock ) => {
  const vnMarker = fvnMarkerForText( aBlock.sText );
  return vnMarker.map(( nPos, nMarker ) => (
    faMarkerAt( aCtx, aBlock, vnMarker, nMarker )
  ));
};

// @implements s-ilmml1
// #im-148160e2
// @tested-by #ut-5gx7od
const fsLeadForBlock = ( aBlock ) => {
  const vnMarker = fvnMarkerForText( aBlock.sText );
  return fsNormal(
    vnMarker.length === 0 ? aBlock.sText : aBlock.sText.slice( 0, vnMarker[ 0 ])
  );
};

// @implements s-tv24sx
// #im-fed5d0ea
// @tested-by #ut-t697u4
const fvxH2ForLine = ( vsLine, vsKind ) => {
  let sH2 = null;
  return vsLine.map(( sLine, n ) => {
    const nLevel = vsKind[ n ] === "heading" ? fnLevelHeading( sLine ) : 0;
    if( nLevel === 2 ){ sH2 = sLine;}
    else if( nLevel === 1 && sH2 !== null ){ sH2 = "";}
    return sH2;
  });
};

// @implements s-tv24sx
// #im-ba7d77cf
// @tested-by #it-4pf28d
// @tested-by #it-x3ckhj
// @tested-by #ut-isvcs7
const fbCompleteForLines = ( vsLine ) => {
  const nTitle = vsLine.findIndex(( sLine ) => reTitle.test( sLine ));
  if( nTitle < 0 ){ return false;}
  const sNext = vsLine.slice( nTitle + 1 )
    .find(( sLine ) => sLine.trim() !== "" );
  return sNext !== undefined && sNext.trimEnd() === sLineComplete;
};

// @implements s-b1flmr
// @implements s-tv24sx
// #im-c17cb497
// @tested-by #it-dsrdgm
// @tested-by #it-4pf28d
// @tested-by #it-x3ckhj
// @tested-by #ut-o7ooy1
const fbShaped = ( aCtx, aBlock, sLead ) => {
  const nFirst = aBlock.vnLine[ 0 ];
  const sH2 = aCtx.vxH2[ nFirst ];
  return (
    ( aBlock.sKind === "paragraph" || aBlock.sKind === "bullet" )
    && sH2 !== null
    && !reH2Exempt.test( sH2 )
    && reWordChar.test( sLead )
    && !sLead.endsWith( ":" )
  );
};

// @implements s-tv24sx
// #im-7fc41977
// @tested-by #it-ljun1t
// @tested-by #ut-e06g18
const fvaUnmarkedForBlocks = ( aCtx, vaBlock ) => (
  vaBlock
    .map(( aBlock ) => ({ aBlock, sLead: fsLeadForBlock( aBlock ) }))
    .filter(( aEntry ) => fbShaped( aCtx, aEntry.aBlock, aEntry.sLead ))
    .map(( aEntry ) => ({
      sPath: aCtx.sPath,
      nLine: aEntry.aBlock.vnLine[ 0 ] + 1,
      sWords: fsWords( aEntry.sLead )
    }))
);

// @implements s-du4nns
// #im-842e2a3e
// @tested-by #ut-p64d9l
const fvaFenceUnclosed = ( sPath, vsLine, vsKind ) => {
  let sFence = null;
  let nOpen = -1;
  vsKind.forEach(( sKind, nLine ) => {
    if( sKind !== "fence" ){ return;}
    if( sFence === null ){ nOpen = nLine;}
    sFence = fsFenceAfter( vsLine[ nLine ], sFence );
  });
  return sFence === null
    ? []
    : [{ sPath, nLine: nOpen + 1, sText: vsLine[ nOpen ].trimEnd() }];
};

// @implements s-swch4h
// #im-b0c91cf0
// @tested-by #ut-cmerc1
const fsSlugForHeading = ( sLine ) => (
  sLine.replace( reHeading, "" ).toLowerCase()
    .replace( reSlugGap, "-" )
    .replace( reSlugEdge, "" )
);
;

// @implements s-k9c32y
// #im-9d59058c
// @tested-by #it-63rc3z
// @tested-by #ut-q7fhva
const fnAfterGroup = ( sText, nOpen ) => {
  let cDepth = 0;
  let chQuote = null;
  for( let n = nOpen; n < sText.length; n++ ){
    const ch = sText[ n ];
    if( chQuote !== null ){
      if( ch === "\\" ){ n++;}
      else if( ch === chQuote ){ chQuote = null;}
    }
    else if( ch === "\"" || ch === "'" || ch === "`" ){ chQuote = ch;}
    else if( ch === "(" || ch === "[" || ch === "{" ){ cDepth++;}
    else if( ch === ")" || ch === "]" || ch === "}" ){
      cDepth--;
      if( cDepth === 0 ){ return n + 1;}
  }}
  return sText.length;
};

// @implements s-xctmyf
// #im-78ec81ad
// @tested-by #ut-o8pqox
const fnAfterTemplate = ( sText, nOpen ) => {
  for( let n = nOpen + 1; n < sText.length; n++ ){
    if( sText[ n ] === "\\" ){ n++;}
    else if( sText[ n ] === "`" ){ return n + 1;}
  }
  return sText.length;
};

// @implements s-k9c32y
// #im-954ee4fe
// @tested-by #ut-vwrshz
const fnAfterTable = ( sText, nOpen ) => (
  sText[ nOpen ] === "`"
    ? fnAfterTemplate( sText, nOpen )
    : fnAfterGroup( sText, nOpen )
);

const fnAfterSticky = ( re, sText, n ) => {
  re.lastIndex = n;
  return re.test( sText ) ? re.lastIndex : -1;
};

// @implements s-cwbb50
// #im-177bdda5
// @tested-by #ut-qzizvl
// @tested-by #it-6bej1q
// @tested-by #it-vmvsre
const ftLiteralAt = ( sText, nOpen ) => {
  const chQuote = sText[ nOpen ];
  if( chQuote !== "\"" && chQuote !== "'" && chQuote !== "`" ){ return null;}
  let sBody = "";
  for( let n = nOpen + 1; n < sText.length; n++ ){
    if( sText[ n ] === "\\" ){ sBody += sText[ ++n ] || "";}
    else if( sText[ n ] === chQuote ){ return [ sBody, n + 1 ];}
    else{ sBody += sText[ n ];}
  }
  return null;
};

// @implements s-dpoj4a
// @implements s-cwbb50
// #im-cdc12611
// @tested-by #it-6bej1q
// @tested-by #it-vmvsre
// @tested-by #ut-dfdyhb
// @tested-by #ut-xoqz88
// @tested-by #ut-niujq6
// @tested-by #ut-y9e2zh
const fsNameAt = ( sText, nOpen ) => {
  let tLiteral = ftLiteralAt( sText, nOpen );
  if( tLiteral === null ){ return null;}
  let sName = tLiteral[ 0 ];
  for(;;){
    const nNext = fnAfterSticky( reSpacePlus, sText, tLiteral[ 1 ] );
    tLiteral = nNext < 0 ? null : ftLiteralAt( sText, nNext );
    if( tLiteral === null ){ return sName;}
    sName += tLiteral[ 0 ];
  }
};

// @implements s-m7xrlq
// @implements s-rv4wbq
// @tested-by #it-xjngq2
// @tested-by #it-fifuae
// @tested-by #it-u2xynh
// @tested-by #it-1fmsk6
// @tested-by #ut-u4e8mi
// #im-713ca1be
const ftMaskForPath = ( sText, sPath ) => {
  const aLanguage = faLanguageForPath( sPath, sText );
  if( aLanguage === null ){ return [ sText, new Set() ];}
  const aSource = aLanguage.faSource( sText, sPath );
  return [ aSource.sMasked, aSource.asnComment ];
};

// @implements s-zcb6gq
// @tested-by #ut-iafj8d
// #im-99fb7dec
const fbSpaceJsx = ( sText, vsClass, n ) => (
  vsClass[ n ] === "j" && /\s/.test( sText[ n ])
);

const fsCodeNormal = ( sText, vsClass ) => {
  const reCharSpace = /\s/;
  const reCharWord = /[\p{L}\p{N}_$]/u;
  let sOut = "";
  let bGap = false;
  for( let n = 0; n < sText.length; n++ ){
    const ch = sText[ n ];
    if( vsClass[ n ] === "m" ){ continue;}
    if( fbSpaceJsx( sText, vsClass, n )){
      if( !fbSpaceJsx( sText, vsClass, n - 1 )){ sOut += " ";}
      bGap = false;
      continue;
    }
    if( vsClass[ n ] === "c" && reCharSpace.test( ch )){
      bGap = true;
      continue;
    }
    if( bGap && reCharWord.test( sOut.slice( -1 )) && reCharWord.test( ch )){
      sOut += " ";
    }
    bGap = false;
    sOut += ch;
  }
  return sOut;
};

// @implements s-g8r0ur
// @implements s-zcb6gq
// @implements s-3bftr3
// @implements s-wp3dpp
// @implements s-1a9ecj
// #im-d0e97023
// @tested-by #it-lbmygb
// @tested-by #it-q4z9lq
// @tested-by #it-m2bvb2
// @tested-by #it-jp0kz1
// @tested-by #it-j45ymk
// @tested-by #it-spowq6
// @tested-by #it-7rxirq
// @tested-by #it-dw9zix
// @tested-by #it-gwlwsx
// @tested-by #it-riyrqp
// @tested-by #it-mg9k2a
// @tested-by #ut-t86z0d
const fsNormalForFile = ( sPath, sText ) => {
  const aLanguage = faLanguageForPath( sPath, sText );
  return aLanguage === null ? fsNormal( sText )
    : aLanguage.fsNormal( sPath, sText );
};

const fvsClassForFile = ( sPath, sText ) => {
  const aLanguage = faLanguageForPath( sPath, sText );
  return aLanguage === null ? new Array( sText.length ).fill( "c" )
    : aLanguage.fvsClass( sPath, sText );
};

const fvnLineStart = ( vsLine ) => {
  const vnLineStart = [ 0 ];
  vsLine.forEach(( sLine ) => {
    vnLineStart.push(
      vnLineStart[ vnLineStart.length - 1 ] + sLine.length + 1
    );
  });
  return vnLineStart;
};

const fnLineAt = ( vnLineStart, nOffset ) => {
  let nLow = 0;
  let nHigh = vnLineStart.length - 1;
  while( nLow < nHigh ){
    const nMid = Math.ceil(( nLow + nHigh ) / 2 );
    if( vnLineStart[ nMid ] <= nOffset ){ nLow = nMid;}
    else{ nHigh = nMid - 1;}
  }
  return nLow;
};

const fnOpenForCall = ( sMasked, vsGroup ) => {
  const nAfterCall = vsGroup.index + vsGroup[ 0 ].length;
  const nArg = vsGroup[ 2 ] === undefined
    ? nAfterCall
    : fnAfterTable( sMasked, fnAfterSticky( reSpace, sMasked, nAfterCall ));
  return fnAfterSticky( reSpace, sMasked, nArg );
};

// @implements s-62b8ec
// @implements s-8xr9d5
// @implements s-ns2gme
// @implements s-cwbb50
// #im-f8ad3e8f
// @tested-by #it-ic8ws4
// @tested-by #it-80opte
// @tested-by #it-vmvsre
// @tested-by #it-brbxfb
// @tested-by #ut-eo4q0r
const faCallForMatch = ( aSource, vsGroup, bWrapper ) => {
  const nOpen = fnOpenForCall( aSource.sMasked, vsGroup );
  if( aSource.sMasked[ nOpen ] !== "(" ){ return null;}
  const sName = fsNameAt(
    aSource.sText, fnAfterSticky( reSpace, aSource.sMasked, nOpen + 1 )
  );
  if( bWrapper && sName === null ){ return null;}
  const nEnd = fnAfterGroup( aSource.sMasked, nOpen );
  return {
    sKind: vsGroup[ 1 ] === "describe" ? "describe" : "test",
    sName: sName === null ? "" : sName,
    sBody: aSource.sText.slice( vsGroup.index, nEnd ),
    nStart: vsGroup.index,
    nEnd,
    nLine: fnLineAt( aSource.vnLineStart, vsGroup.index )
  };
};

const fvaCallForRe = ( aSource, re, bWrapper ) => (
  Array.from(
    aSource.sMasked.matchAll( re ),
    ( vsGroup ) => faCallForMatch( aSource, vsGroup, bWrapper )
  ).filter( Boolean )
);

// @implements s-p54hx2
// @implements s-emy98y
// #im-5b7ccf93
// @tested-by #ut-iwdk68
const fvaCallForSource = ( aSource ) => {
  const aLanguage = faLanguageForPath( aSource.sPath, aSource.sText );
  return aLanguage === null ? [] : aLanguage.fvaTestUnit( aSource );
};

// @implements s-bnkk62
// #im-df84b787
// @tested-by #it-vepkio
// @tested-by #ut-jym5fv
const fbLineInHeader = ( aHeader, nLine ) => (
  nLine < aHeader.nLineCode && nLine >= aHeader.nLineDoc
);

// @implements s-0nmcwv
// @implements s-m7xrlq
// #im-5e169cad
// @tested-by #it-xjngq2
// @tested-by #it-fifuae
// @tested-by #it-ic8ws4
// @tested-by #ut-3chgp4
const faSourceForText = ( sText, sPath, bExplicitTest = false ) => {
  const [ sMasked, asnComment ] = ftMaskForPath( sText, sPath );
  const vsLine = sText.split( "\n" );
  const aSource = {
    sPath,
    sText,
    bExplicitTest,
    sMasked,
    asnComment,
    vsLine,
    vsLineMasked: sMasked.split( "\n" ),
    vnLineStart: fvnLineStart( vsLine )
  };
  const aLanguage = faLanguageForPath( sPath, sText );
  const aHeader = aLanguage === null
    ? { nLineCode: 0, nLineDoc: 0 }
    : aLanguage.faHeader( aSource );
  return {
    ...aSource,
    aHeader,
    reCallWrapper: aLanguage === null ? null
      : aLanguage.freCallWrapper( aSource, aHeader )
  };
};

// @implements s-8tx2ob
// #im-db37c0e7
// @tested-by #ut-tp37e6
const fbLineRunWhole = ( aSource, nLine ) => {
  const sLine = aSource.vsLine[ nLine ] || "";
  const aLanguage = faLanguageForPath( aSource.sPath, aSource.sText );
  const nComment = Array.from( aSource.asnComment ).find(( nAt ) => (
    fnLineAt( aSource.vnLineStart, nAt ) === nLine
  ));
  const sDirective = nComment === undefined ? sLine
    : aLanguage !== null && typeof aLanguage.fsDirectiveLine === "function"
      ? aLanguage.fsDirectiveLine(
        sLine, nComment - aSource.vnLineStart[ nLine ]
      ) : sLine;
  return reRunLine.test( sDirective )
    && aSource.vsLineMasked[ nLine ].trim() === "";
};

// @implements s-bnkk62
// @implements s-8tx2ob
// #im-b0be9671
// @tested-by #it-xjngq2
// @tested-by #it-fifuae
// @tested-by #it-vepkio
// @tested-by #ut-6op1f9
const faCallBelowRun = ( aSource, vaCall, nLine ) => {
  let nNext = nLine + 1;
  while( fbLineRunWhole( aSource, nNext )
    || ( faLanguageForPath( aSource.sPath, aSource.sText ) || { fbDirectiveGapLine: () => false })
      .fbDirectiveGapLine( aSource.vsLine[ nNext ] || "" )
  ){ nNext++;}
  return vaCall.find(( aCall ) => (
    aCall.nLine === nNext
    && aSource.sMasked.slice( aSource.vnLineStart[ nNext ], aCall.nStart )
      .trim() === ""
  )) || null;
};

const ftCommentAt = ( aSource, nComment ) => {
  const nLine = fnLineAt( aSource.vnLineStart, nComment );
  const sLine = aSource.vsLine[ nLine ];
  const nCol = nComment - aSource.vnLineStart[ nLine ];
  const aLanguage = faLanguageForPath( aSource.sPath, aSource.sText );
  const sDirective = aLanguage !== null
    && typeof aLanguage.fsDirectiveLine === "function"
    ? aLanguage.fsDirectiveLine( sLine, nCol ) : sLine;
  return [ nLine, sLine, sDirective.slice( nCol + 2 ) ];
};

// @implements s-98jxk4
// @implements s-bnkk62
// @implements s-8tx2ob
// @implements s-5un01z
// #im-e789b237
// @tested-by #ut-dt6qjd
// @tested-by #it-sasp7a
// @tested-by #it-t1e0hg
// @tested-by #it-vepkio
// @tested-by #it-xjngq2
// @tested-by #it-fifuae
const faOwnerForComment = ( aSource, vaCall, aHeader, nComment ) => {
  const [ nLine, sLine, sAfter ] = ftCommentAt( aSource, nComment );
  if( !reOwnerText.test( sAfter )){ return null;}
  const aLanguage = faLanguageForPath( aSource.sPath, aSource.sText );
  const sDirective = aLanguage !== null
    && typeof aLanguage.fsDirectiveLine === "function"
    ? aLanguage.fsDirectiveLine( sLine, nComment - aSource.vnLineStart[ nLine ])
    : sLine;
  const vsGroup = sDirective.match( reOwnerLine );
  const bWhole = fbLineRunWhole( aSource, nLine );
  const aCall = !bWhole || nLine < aHeader.nLineCode
    ? null
    : faCallBelowRun( aSource, vaCall, nLine );
  const bFile = fbLineInHeader( aHeader, nLine );
  return {
    nLine: nLine + 1,
    sText: sLine.trim(),
    sPathOwner: vsGroup === null ? null : vsGroup[ 1 ],
    sPlace: bFile ? "file" : aCall === null ? "misplaced" : "block",
    aCall
  };
};

const fsPartForLine = ( sLine ) => {
  const vsGroup = sLine.match( reLinkPart );
  return vsGroup === null ? null : vsGroup[ 3 ];
};

// @implements s-eawgvu
// @implements s-lf00bp
// @implements s-trdu1m
// @implements s-5un01z
// @implements s-7feec8
// @implements s-0y4x9b
// #im-a1b6f9ab
// @tested-by #it-vewy0s
// @tested-by #it-ivbhsh
// @tested-by #it-33k9ag
// @tested-by #it-ltnuu4
// @tested-by #it-xjngq2
// @tested-by #ut-mfvwhc
// @tested-by #ut-7d3c9a
const faLinkForComment = ( aSource, nComment, aForm ) => {
  const [ nLine, sLine, sAfter ] = ftCommentAt( aSource, nComment );
  if( !aForm.reText.test( sAfter )){ return null;}
  const aLanguage = faLanguageForPath( aSource.sPath, aSource.sText );
  const sDirective = aLanguage !== null
    && typeof aLanguage.fsDirectiveLine === "function"
    ? aLanguage.fsDirectiveLine( sLine, nComment - aSource.vnLineStart[ nLine ])
    : sLine;
  const vsWell = sDirective.match( aForm.reLine );
  const vsLoose = sAfter.match( aForm.reLoose );
  return {
    nLine: nLine + 1,
    sText: sLine.trim(),
    sId: vsLoose === null ? null : vsLoose[ 1 ],
    sHash: vsLoose === null ? "" : vsLoose[ 2 ],
    sPart: fsPartForLine( sDirective ),
    bWell: vsWell !== null,
    bGuard: aForm.bGuard
  };
};

const fvaLinkForForm = ( aSource, vnComment, aForm ) => vnComment
  .map(( nComment ) => faLinkForComment( aSource, nComment, aForm ))
  .filter( Boolean );
;

// @implements s-sy7274
// #im-e5851ca6
// @tested-by #ut-14lmdf
const fvaRefMisplacedForComment = ( aSource, nComment ) => {
  const [ nLine, sLine, sAfter ] = ftCommentAt( aSource, nComment );
  return vtKindMisplacedInTest
    .filter(([ , reText ]) => reText.test( sAfter ))
    .map(([ sKind, , reLoose ]) => {
      const vsLoose = sAfter.match( reLoose );
      return {
        sPath: fsPosix( aSource.sPath ),
        nLine: nLine + 1,
        sKind,
        sTarget: vsLoose === null ? "" : vsLoose[ 1 ],
        sStamp: vsLoose === null ? "" : vsLoose[ 2 ] || "",
        bWell: false,
        sText: sLine.trim(),
        sReason: "misplaced",
        sId: null,
        bTest: true,
        sNameCall: null
      };
    });
};

// @implements s-nlzsly
// @implements s-w4wun2
// @implements s-ljxzt6
// @implements s-dssqhc
// #im-a3178064
// @tested-by #ut-yk1uqv
const fsReasonForImplementsInTest = ( aImpl, aFound, vaCall ) => {
  if( !aImpl.bWell ){ return "malformed";}
  const sReason = fsReasonForFound(
    aFound, "no such statement", "duplicate id"
  );
  if( sReason !== null ){ return sReason;}
  if( aFound.aLine.sType !== "s" ){
    return "names a line of type " + fsTypeLine( aFound.aLine.sType );
  }
  if( aImpl.sHash !== "" && aFound.aLine.sHash !== aImpl.sHash ){
    return "stale hash";
  }
  const bProved = vaCall.some(( aCall ) => (
    aCall.sKind === "test"
    && aImpl.nRegionStart < aCall.nEnd
    && aImpl.nRegionEnd > aCall.nStart
    && fbCallCoveredBy( aCall, aFound.aLine )
  ));
  return bProved ? null : "no test it covers proves the statement";
};

// @implements s-nlzsly
// @implements s-fiabr2
// @implements s-ljxzt6
// @implements s-dssqhc
// #im-c8800cbd
// @tested-by #ut-cqbjzb
const faImplementsInTest = ( aImpl, sPath, aIndex, vaCall ) => {
  const aFound = aImpl.bWell ? faLineForId( aIndex, aImpl.sId ) : null;
  return {
    sPath,
    nLine: aImpl.nLine,
    nRegionStart: aImpl.nRegionStart,
    nRegionEnd: aImpl.nRegionEnd,
    nSourceStartLine: aImpl.nSourceStartLine,
    nSourceEndLine: aImpl.nSourceEndLine,
    sKind: "implements",
    sTarget: aImpl.sId === null ? "" : aImpl.sId,
    sStamp: aImpl.sHash,
    bWell: aImpl.bWell,
    sText: aImpl.sText,
    sReason: fsReasonForImplementsInTest( aImpl, aFound, vaCall ),
    sId: aFound === null || aFound.aLine === null ? null : aFound.aLine.sId,
    bTest: true,
    sNameCall: null
  };
};

const fsPosix = ( sPath ) => sPath.split( path.sep ).join( "/" );

const fasPathOwner = ( vaOwner ) => new Set(
  vaOwner
    .filter(( aOwner ) => aOwner.sPathOwner !== null )
    .map(( aOwner ) => aOwner.sPathOwner )
);

const fbEncloses = ( aOuter, aInner ) => (
  aOuter.nStart <= aInner.nStart && aOuter.nEnd >= aInner.nEnd
);

// @implements s-pslzjw
// @implements s-op9bak
// #im-33751851
// @tested-by #it-xjngq2
// @tested-by #it-wxi8qo
// @tested-by #ut-aiymn5
const fasOwnerForCall = ( aTest, aCall ) => {
  const vaBlock = aTest.vaOwner.filter(( aOwner ) => (
    aOwner.sPlace === "block" && fbEncloses( aOwner.aCall, aCall )
  ));
  if( vaBlock.length === 0 ){
    return fasPathOwner( aTest.vaOwner.filter(( aOwner ) => (
      aOwner.sPlace === "file"
    )));
  }
  const nStartNearest = Math.max(
    ...vaBlock.map(( aOwner ) => aOwner.aCall.nStart )
  );
  return fasPathOwner( vaBlock.filter(( aOwner ) => (
    aOwner.aCall.nStart === nStartNearest
  )));
};

// @implements s-rmpj20
// #im-63758661
// @tested-by #it-h7r3l6
// @tested-by #it-lcd56m
// @tested-by #ut-4ogzfr
const faLineForId = ( aIndex, sId ) => {
  const vaPlace = aIndex.avaMarkerForId.get( sId ) || [];
  const vaBody = aIndex.avaMarkerForBody.get( sId.slice( 2 )) || [];
  const sIdRetyped = vaPlace.length === 0 && vaBody.length === 1
    ? vaBody[ 0 ].sId
    : null;
  return {
    aLine: vaPlace.length === 1 ? vaPlace[ 0 ] : null,
    cPlace: vaPlace.length,
    sIdRetyped,
    aNamed: vaBody.length === 0 ? null : vaBody[ 0 ]
  };
};

const fsReasonRetyped = ( sIdRetyped ) => (
  "retyped: now " + sIdRetyped + ", a line of type "
  + fsTypeLine( sIdRetyped[ 0 ])
);

// @implements s-mijuu3
// #im-9071ddc8
// @tested-by #ut-kq4rdb
const fsReasonForFound = ( aFound, sNone, sTwice ) => {
  if( aFound.cPlace > 1 ){ return sTwice;}
  if( aFound.sIdRetyped !== null ){
    return fsReasonRetyped( aFound.sIdRetyped );
  }
  return aFound.aLine === null ? sNone : null;
};

// @implements s-vhci8f
// @implements s-xt2qjj
// @implements s-lf00bp
// @implements s-i6cch2
// @implements s-dnhtza
// #im-cf13e4c1
// @tested-by #it-mznspq
// @tested-by #it-33k9ag
// @tested-by #it-ltnuu4
// @tested-by #it-sge4pr
// @tested-by #it-h7r3l6
// @tested-by #ut-8s0808
const fsReasonForLink = ( aLink, aIndex ) => {
  if( !aLink.bWell ){
    return aLink.sPart !== null && !aLink.bGuard
      ? sReasonPartLink
      : "malformed";
  }
  const aFound = faLineForId( aIndex, aLink.sId );
  const sReason = fsReasonForFound(
    aFound, "no such statement", "duplicate id"
  );
  if( sReason !== null ){ return sReason;}
  if( aLink.sId?.startsWith( "s-" ) && aLink.sHash !== ""
    && !fbLegacySpecificationLinkHashes()){
    return "hash-qualified specification reference is no longer supported";
  }
  return fsReasonForTestTargetType( aFound.aLine );
};

// @implements s-wmc3ut
// #im-b7749abd
// @tested-by #it-23tlbh
// @tested-by #ut-y0xdm9
const fsReasonForTestTargetType = ( aLine ) => aLine.sType !== "s"
  ? "names a line of type " + fsTypeLine( aLine.sType )
    + ", which no test proves"
  : null;

// @implements s-jcgn2k
// @implements s-nw4u9n
// @implements s-c9xoyo
// @implements s-1d32a9
// @implements s-iml1z7
// @implements s-efa04a
// #im-f85f3fe5
// @tested-by #it-3vgho2
// @tested-by #it-sggtec
// @tested-by #it-hnuja0
// @tested-by #ut-e3fvkv
// @tested-by #ut-cba62s
// @tested-by #ut-ay7uva
const faLinkResolved = ( aLink, sPath, aIndex ) => {
  const sReason = fsReasonForLink( aLink, aIndex );
  const aStmt = sReason === null
    ? aIndex.avaMarkerForId.get( aLink.sId )[ 0 ]
    : null;
  return {
    ...aLink,
    sPath,
    sReason,
    aStmtNamed: aStmt,
    aStmt,
    bStale: aStmt !== null && aLink.sHash !== ""
      && aStmt.sHash !== aLink.sHash
      && ( !aLink.sId?.startsWith( "s-" )
        || fbLegacySpecificationLinkHashes()),
    bIdAbsent: aLink.bWell && !aIndex.avaMarkerForId.has( aLink.sId )
  };
};

const fvaStmtUnique = ( vaStmt ) => Array.from(
  new Map( vaStmt.map(( aStmt ) => [ aStmt.sId, aStmt ])).values()
);

// @implements s-27bqmr
// #im-c5a399eb
// @tested-by #it-5dgrcy
// @tested-by #ut-s2my3t
const fsTestUnitId = ( sPath, aCall, nOccurrence ) => {
  const sRange = `L${aCall.nFirstLine}-L${aCall.nLastLine}:${nOccurrence}`;
  return "tu-" + crypto.createHash( "sha256" )
    .update( `${sPath}:${sRange}`, "utf8" ).digest( "hex" ).slice( 0, 8 );
};

// @implements s-ai27le
// #im-0c585736
// @tested-by #it-34imk6
// @tested-by #ut-06hg54
// @tested-by #ut-by2q7l
const fbCommentContainsOffset = ( sText, anComment, nOffset ) => {
  for( const nStart of anComment ){
    if( nStart > nOffset ){ continue;}
    let nEnd;
    if( sText.startsWith( "//", nStart ) || sText[ nStart ] === "#" ){
      nEnd = sText.indexOf( "\n", nStart );
      if( nEnd < 0 ){ nEnd = sText.length;}
    }
    else if( sText.startsWith( "/*", nStart )){
      let nDepth = 1;
      nEnd = nStart + 2;
      while( nEnd < sText.length && nDepth > 0 ){
        if( sText.startsWith( "/*", nEnd )){
          nDepth++;
          nEnd += 2;
        }
        else if( sText.startsWith( "*/", nEnd )){
          nDepth--;
          nEnd += 2;
        }
        else{
          nEnd++;
        }
      }
    }
    else if( sText.startsWith( "<!--", nStart )){
      nEnd = sText.indexOf( "-->", nStart + 4 );
      nEnd = nEnd < 0 ? sText.length : nEnd + 3;
    }
    else{
      continue;
    }
    if( nOffset < nEnd ){ return true;}
  }
  return false;
};

// @implements s-ai27le
// @implements s-0gndvz
// @implements s-yq1da9
// @implements s-y79rfg
// @implements s-jn9ps5
// #im-595d375f
// @tested-by #ut-qp0yfk
// @tested-by #it-ku69v6
// @tested-by #ut-lidb5s
const fvaTestIdentityMarker = ( aSource, aFile ) => {
  const vaMarker = [];
  const reMarker = new RegExp(
    "\\{#(?:ut|it|t)-(?:(?!\\*\\/|-->)[^}\\r\\n])*"
      + "(?:\\}|(?=\\s|\\*\\/|-->|$))",
    "gm"
  );
  const aLanguage = faLanguageForPath( aSource.sPath, aSource.sText );
  const [ anLineComment, anBlockComment ] = aLanguage !== null
    && typeof aLanguage.ftComments === "function"
    ? aLanguage.ftComments({ sPath: aSource.sPath, sText: aSource.sText })
    : [ [], [] ];
  const anComment = anLineComment.concat( anBlockComment );
  for( const vsMatch of aSource.sText.matchAll( reMarker )){
    const nStart = vsMatch.index;
    const sText = vsMatch[ 0 ];
    const bClosed = sText.endsWith( "}" );
    const sBody = sText.slice( 2, bClosed ? -1 : undefined );
    const vsBody = /^([^\s]+)(?:\s+(.*))?$/.exec( sBody );
    const sId = vsBody?.[ 1 ] || sBody;
    const sAttrs = vsBody?.[ 2 ] || "";
    const vsLegacyKind = sAttrs === "" ? null : /^kind=(unit|integration)$/.exec( sAttrs );
    const bLegacy = sId.startsWith( "t-" );
    const sKind = sId.startsWith( "ut-" ) ? "unit"
      : sId.startsWith( "it-" ) ? "integration"
      : vsLegacyKind === null ? null : vsLegacyKind[ 1 ];
    const bAttrsWell = bLegacy
      ? sAttrs === "" || vsLegacyKind !== null
      : sAttrs === "";
    const sMasked = aSource.sMasked.slice(
      nStart, nStart + sText.length
    );
    if( sMasked.trim() !== ""
      || !fbCommentContainsOffset( aSource.sText, anComment, nStart )
    ){
      continue;
    }
    const nLine = aSource.sText.slice( 0, nStart ).split( "\n" ).length;
    vaMarker.push({
      sId, nLine, nStart, sText,
      sKind, bLegacy,
      bWell: bClosed && /^(?:ut|it|t)-[a-z0-9]{6}$/.test( sId ) && bAttrsWell
    });
  }
  ( aFile.vaOverlayDirective || []).forEach(( aDirective ) => {
    const vsMatch = aDirective.sText.match(
      /^\s*\{#([^}\s]+)(?:\s+(.*?))?\}\s*$/
    );
    if( vsMatch === null ){ return;}
    const sId = vsMatch[ 1 ];
    const sAttrs = vsMatch[ 2 ] || "";
    const vsLegacyKind = sAttrs === "" ? null : /^kind=(unit|integration)$/.exec( sAttrs );
    const bLegacy = sId.startsWith( "t-" );
    const sKind = sId.startsWith( "ut-" ) ? "unit"
      : sId.startsWith( "it-" ) ? "integration"
      : vsLegacyKind === null ? null : vsLegacyKind[ 1 ];
    vaMarker.push({
      sId, sKind, bLegacy,
      nLine: aDirective.nVirtualLine,
      nStart: -1, sText: vsMatch[ 0 ],
      bWell: /^(?:ut|it|t)-[a-z0-9]{6}$/.test( sId )
        && ( bLegacy ? sAttrs === "" || vsLegacyKind !== null : sAttrs === "" ),
      bSide: true
    });
  });
  return vaMarker;
};

// @implements s-ai27le
// @implements s-pg0vpb
// #im-f639e8b8
// @tested-by #ut-oym2kl
const fvaIdentityForCall = ( aTest, aCall ) => {
  if( aCall.sKind !== "test" ){ return [];}
  const nLine = aCall.nIdentityLine ?? aCall.nLine + 1;
  const vaOnLine = aTest.vaTestIdentity.filter(( aMarker ) => (
    aMarker.nLine === nLine || ( aMarker.bSide && aMarker.nLine === nLine - 1 )
  ));
  return vaOnLine.filter(( aMarker ) => {
    if( aMarker.bSide ){ return true;}
    if( aMarker.nStart <= aCall.nStart ){
      return !aTest.vaCall.some(( aOther ) => aOther.sKind === "test"
        && aOther !== aCall && aOther.nLine === aCall.nLine
        && aOther.nStart > aMarker.nStart && aOther.nStart < aCall.nStart );
    }
    return aMarker.nStart < aCall.nEnd
      && !aTest.vaCall.some(( aOther ) => aOther.sKind === "test"
        && aOther !== aCall && aOther.nLine === aCall.nLine
        && aOther.nStart > aCall.nStart && aOther.nStart < aMarker.nStart );
  });
};

// @implements s-zvzlp8
// @implements s-xsusri
// @implements s-uajdrr
// @implements s-43pn5l
// @implements s-vxxg6o
// #im-dd53ba55
// @tested-by #it-t8jrlw
// @tested-by #it-y9pbvy
// @tested-by #it-43pn5l
// @tested-by #it-hnuja0
// @tested-by #ut-5erq3y
const faCallProved = ( aCall, vaCallAll, vaLink ) => {
  const vaEnclosing = vaCallAll.filter(( aOuter ) => (
    fbEncloses( aOuter, aCall )
  ));
  const vaCover = vaLink.filter(( aLink ) => (
    aLink.aStmtNamed !== null
    && aLink.nRegionStart < aCall.nEnd
    && aLink.nRegionEnd > aCall.nStart
  ));
  return {
    ...aCall,
    vaStmt: fvaStmtUnique( vaCover.map(( aLink ) => aLink.aStmt )),
    vaStmtLinked: fvaStmtUnique(
      vaCover.map(( aLink ) => aLink.aStmtNamed )
    ),
    vsNameEnclosing: vaEnclosing.map(( aOuter ) => aOuter.sName )
  };
};

// @implements s-s7wgz7
// #im-bd34b51f
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-dkeozg
const fasOwnerDerived = ( aCall ) => new Set(
  aCall.vaStmtCounted.map(( aStmt ) => aStmt.sPath )
);

// @implements s-jcgn2k
// @implements s-i6cch2
// @implements s-nlzsly
// @implements s-ctbylk
// @implements s-9wbr29
// @implements s-fiabr2
// @implements s-8zibli
// #im-5629f7f2
// @tested-by #it-ic8ws4
// @tested-by #it-80opte
// @tested-by #it-sb8y8n
// @tested-by #it-mznspq
// @tested-by #it-0g9wi5
// @tested-by #it-u3h6uq
// @tested-by #it-bi81d3
// @tested-by #it-hnuja0
// @tested-by #it-vewy0s
// @tested-by #it-ivbhsh
// @tested-by #it-23tlbh
// @tested-by #it-33k9ag
// @tested-by #ut-qgat03
const faTestLinked = ( aTest, aIndex ) => {
  const fvaResolved = ( vaLink ) => vaLink.map(( aLink ) => (
    faLinkResolved( aLink, aTest.sPath, aIndex )
  ));
  const vaLink = fvaResolved( aTest.vaLink );
  const maOccurrence = new Map();
  const vaCall = aTest.vaCall.map(( aCall ) => {
    const nFirstLine = aCall.nLine + 1;
    const nLastLine = aTest.sText.slice(
      0, Math.max( aCall.nStart, aCall.nEnd - 1 )
    ).split( "\n" ).length;
    const sRange = `${nFirstLine}:${nLastLine}`;
    const nOccurrence = aCall.sKind === "test"
      ? ( maOccurrence.get( sRange ) || 0 ) + 1 : 0;
    if( aCall.sKind === "test" ){ maOccurrence.set( sRange, nOccurrence );}
    const vaIdentity = fvaIdentityForCall( aTest, aCall );
    return {
      ...faCallProved( aCall, aTest.vaCall, vaLink ),
      nFirstLine, nLastLine,
      sLegacyUnitId: aCall.sKind === "test"
        ? fsTestUnitId( aTest.sPath, { nFirstLine, nLastLine }, nOccurrence )
        : null,
      vaIdentity,
      sTestKind: vaIdentity.length === 1 && vaIdentity[ 0 ].bWell
        ? vaIdentity[ 0 ].sKind || "unclassified" : null,
      sUnitId: aCall.sKind === "test" && vaIdentity.length === 1
        && vaIdentity[ 0 ].bWell ? vaIdentity[ 0 ].sId : null
    };
  });
  return {
    ...aTest,
    vaLink,
    vaGuard: fvaResolved( aTest.vaGuard ),
    vaCall,
    vaImplements: aTest.vaImplements.map(( aImpl ) => (
      faImplementsInTest( aImpl, aTest.sPath, aIndex, vaCall )
    ))
  };
};

// @implements s-0e75fk
// @implements s-svtfjm
// #im-9c3d530e
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-autxfj
const fasIdBacked = ( vaTestLinked ) => new Set(
  vaTestLinked.flatMap(( aTest ) => aTest.vaCall
    .filter(( aCall ) => aCall.sKind === "test" )
    .flatMap(( aCall ) => aCall.vaStmt ))
    .map(( aStmt ) => aStmt.sId )
);

// @implements s-0e75fk
// @implements s-p6dv3k
// @implements s-uny6ly
// @implements s-8usccv
// #im-73603242
// @tested-by #it-mznspq
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-evncl7
const faCallGuarded = ( aCall, vaGuard ) => {
  const vaStmtGuard = fvaStmtUnique( vaGuard
    .filter(( aGuard ) => aGuard.bBacked
      && aGuard.nRegionStart < aCall.nEnd
      && aGuard.nRegionEnd > aCall.nStart )
    .map(( aGuard ) => aGuard.aStmt ));
  return {
    ...aCall,
    vaStmtGuard,
    vaStmtCounted: fvaStmtUnique( aCall.vaStmtLinked.concat( vaStmtGuard ))
  };
};

// @implements s-pslzjw
// @implements s-s7wgz7
// #im-226ea464
// @tested-by #it-wxi8qo
// @tested-by #it-cq6dwi
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-gwz6vb
const faTestOwned = ( aTest, asIdBacked ) => {
  const vaGuard = aTest.vaGuard.map(( aGuard ) => ({
    ...aGuard,
    bBacked: aGuard.sReason === null && asIdBacked.has( aGuard.aStmt.sId )
  }));
  const vaCall = aTest.vaCall.map(( aCall ) => (
    faCallGuarded( aCall, vaGuard )
  ));
  const vaCallTest = vaCall.filter(( aCall ) => aCall.sKind === "test" );
  const bFull = vaCallTest.length > 0
    && vaCallTest.every(( aCall ) => aCall.vaStmtCounted.length > 0 );
  return {
    ...aTest,
    vaGuard,
    bFull,
    vaCall: vaCall.map(( aCall ) => ({
      ...aCall,
      sPath: aTest.sPath,
      asOwner: bFull
        ? fasOwnerDerived( aCall )
        : fasOwnerForCall( aTest, aCall )
    }))
  };
};

const fvaTestResolved = ( vaTest, aIndex, aParseCache ) => {
  const vaTestLinked = vaTest.map(( aFile ) => (
    faTestLinked(
      aParseCache === undefined || aFile.bExplicitTest
        ? faParseTest( aFile )
        : aParseCache.fxParse( "test", aFile, faParseTest ),
      aIndex
    )
  ));
  const asIdBacked = fasIdBacked( vaTestLinked );
  return vaTestLinked.map(( aTest ) => faTestOwned( aTest, asIdBacked ));
};

// @implements s-3klfsj
// @implements s-yltboo
// #im-982b977e
// @tested-by #it-mznspq
// @tested-by #it-0g9wi5
// @tested-by #ut-yuk8dc
const fvaLinkAny = ( aTest ) => aTest.vaLink.concat( aTest.vaGuard )
  .sort(( aA, aB ) => aA.nLine - aB.nLine );

// @implements s-98jxk4
// @implements s-j8ahje
// #im-8206e9d0
// @tested-by #it-sasp7a
// @tested-by #it-t1e0hg
// @tested-by #ut-d7inuc
// @tested-by #ut-ncsnzw
const fsReasonForOwner = ( aOwner, asPathSpec ) => {
  if( aOwner.sPathOwner === null ){ return "malformed";}
  if( !asPathSpec.has( aOwner.sPathOwner )){ return "no such spec";}
  return aOwner.sPlace === "misplaced" ? "misplaced" : null;
};

const fvaUnresolvedForTest = ( aTest, asPathSpec ) => (
  aTest.vaOwner
    .map(( aOwner ) => ({
      sPath: aTest.sPath,
      nLine: aOwner.nLine,
      sText: aOwner.sText,
      sReason: fsReasonForOwner( aOwner, asPathSpec )
    }))
    .filter(( aEntry ) => aEntry.sReason !== null )
);

// @implements s-s7wgz7
// @implements s-n7deu7
// @tested-by #it-cq6dwi
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-sd0hey
// #im-16720fa9
const fvaRemovableForTest = ( aTest ) => (
  !aTest.bFull
    ? []
    : aTest.vaOwner
      .filter(( aOwner ) => aOwner.sPlace !== "misplaced" )
      .map(( aOwner ) => ({
        sPath: aTest.sPath, nLine: aOwner.nLine, sText: aOwner.sText
      }))
);

// @implements s-n10cb0
// @tested-by #it-h2qwih
// @tested-by #ut-mi9syk
// #im-85bfead6
const favxGrouped = ( vaEntry, fsKey, fxValue ) => {
  const avxForKey = new Map();
  vaEntry.forEach(( aEntry ) => {
    const vx = avxForKey.get( fsKey( aEntry )) || [];
    avxForKey.set( fsKey( aEntry ), vx.concat([ fxValue( aEntry )]));
  });
  return avxForKey;
};

const favaMarkerForBody = ( vaMarker ) => favxGrouped(
  vaMarker.filter(( aMarker ) => (
    aMarker.sId !== null && !aMarker.bMalformed
  )),
  ( aMarker ) => aMarker.sBody,
  ( aMarker ) => aMarker
);

// @implements s-n10cb0
// @implements s-mijuu3
// @implements s-n67sod
// @implements s-v7vm5p
// #im-3d93d1ae
// @tested-by #it-h2qwih
// @tested-by #it-hjo5nz
// @tested-by #ut-vasxl1
const faIndexForMarkers = ( vaMarker ) => {
  const avaMarkerForBody = favaMarkerForBody( vaMarker );
  return {
    avaMarkerForBody,
    avaMarkerForId: new Map(
      Array.from( avaMarkerForBody.values()).flatMap(( vaPlace ) => (
        vaPlace.map(( aMarker ) => [ aMarker.sId, vaPlace ])
      ))
    )
  };
};

// @implements s-98jxk4
// @implements s-3pkw1n
// @implements s-n7deu7
// #im-00b7eed1
// @tested-by #it-sasp7a
// @tested-by #it-t1e0hg
// @tested-by #it-vepkio
// @tested-by #it-wxi8qo
// @tested-by #it-h84tw1
// @tested-by #it-d7phtz
// @tested-by #it-cq6dwi
// @tested-by #ut-ptnc29
const faOwnership = ( vaTestParsed, asPathSpec ) => ({
  vsPathNoOwner: vaTestParsed
    .filter(( aTest ) => !aTest.bFull && !aTest.vaOwner.some(( aOwner ) => (
      aOwner.sPlace === "file"
    )))
    .map(( aTest ) => aTest.sPath ),
  vaUnresolved: vaTestParsed.flatMap(( aTest ) => (
    fvaUnresolvedForTest( aTest, asPathSpec )
  )),
  vaRemovable: vaTestParsed.flatMap( fvaRemovableForTest )
});

const aFilesNone = {
  fsKind: () => null,
  fsTextAt: () => null,
  fvsPathFile: () => [],
  fbPathInSpec: ( sPath ) => sPath === "specs"
    || sPath.startsWith( "specs/" )
    || sPath === "intent" || sPath.startsWith( "intent/" ),
  fvaSpecCollection: () => ({ vsPath: [], sReason: "no collection reader" })
};

const aObsInputNone = {
  sPathObs: null, sTextObs: null, vaRules: [], vaCode: []
};

// @implements s-qln1ta
// @implements s-fc4ubx
// @implements s-dglucu
// #im-b4438aae
// @tested-by #it-x2za6w
// @tested-by #it-iw4p0w
// @tested-by #it-6yum7p
// @tested-by #it-85yeev
// @tested-by #ut-zg0ivf
const ffsTextIncluded = ( vaInclusion ) => {
  const avaInclusionForMarker = favxGrouped(
    vaInclusion.filter(( aIncl ) => aIncl.sReason === null ),
    ( aIncl ) => aIncl.aMarker,
    ( aIncl ) => aIncl
  );
  const asTextForMarker = new Map();
  const fsText = ( aMarker ) => {
    if( !asTextForMarker.has( aMarker )){
      const sRaw = ( avaInclusionForMarker.get( aMarker ) || [])
        .slice()
        .sort(( aA, aB ) => aB.nRel - aA.nRel )
        .reduce(( sAcc, aIncl ) => (
          sAcc.slice( 0, aIncl.nRel ) + fsText( aIncl.aTarget )
          + sAcc.slice( aIncl.nRel + aIncl.sWritten.length )
        ), aMarker.sTextRaw );
      asTextForMarker.set( aMarker, fsNormal( sRaw ));
    }
    return asTextForMarker.get( aMarker );
  };
  return fsText;
};

// @implements s-qln1ta
// @implements s-fc4ubx
// @implements s-83mryk
// #im-ecd95fd1
// @tested-by #ut-5rshuy
const fvaSpecIncluded = ( vaSpecRaw, aParseCache ) => {
  const vaMarkerRaw = vaSpecRaw.flatMap(( aSpec ) => aSpec.vaMarker );
  const fsText = ffsTextIncluded( faRootRefs({
    vaMarker: vaMarkerRaw, ...faIndexForMarkers( vaMarkerRaw )
  }).vaInclusion );
  const faIncluded = ( aMarker ) => {
    if( aMarker.vaInclusion.length === 0 ){ return aMarker;}
    const sTextIncluded = fsText( aMarker );
    return {
      ...aMarker,
      sTextIncluded,
      sHash: aParseCache === undefined
        ? fsHashForText( sTextIncluded )
        : aParseCache.fsHash( sTextIncluded, fsHashForText )
    };
  };
  return vaSpecRaw.map(( aSpec ) => ({
    ...aSpec, vaMarker: aSpec.vaMarker.map( faIncluded )
  }));
};

// @implements s-vwsyne
// #im-c0080467
// @tested-by #ut-loph47
const faModel = ({
  vaSpec, vaTest, vaCiter, vaGuided, vaSideBad, vaRecord, fbExists, aFiles, aObsInput,
  aParseCache, sDirRoot
}) => {
  // @implements s-etnggy
  // #im-964ae814
  // @tested-by #ut-6zb1ko
  const faParseSpecCached = ( aSpec ) => {
    const aInput = {
      sPath: fsPosix( aSpec.sPath ),
      sText: aSpec.sText,
      nSize: aSpec.nSize,
      sMtimeNs: aSpec.sMtimeNs
    };
    return aParseCache === undefined
      ? faParseSpec( aInput )
      : aParseCache.fxParse( "spec", aInput, faParseSpec );
  };
  const vaSpecParsed = fvaSpecIncluded(
    vaSpec.map( faParseSpecCached ), aParseCache
  );
  const vaMarker = vaSpecParsed.flatMap(( aSpec ) => aSpec.vaMarker );
  const aIndex = faIndexForMarkers( vaMarker );
  const aMotiveSupersession = faMotiveSupersession(
    vaMarker, aIndex.avaMarkerForId
  );
  const aRootRefs = faRootRefs({ vaMarker, ...aIndex });
  const vaTestParsed = fvaTestResolved( vaTest, aIndex, aParseCache );
  const vaCode = vaCiter || [];
  const aModel = {
    vaSpecParsed,
    vaMarker,
    ...aIndex,
    vaSupersession: aMotiveSupersession.vaSupersession,
    vaSupersessionBad: aMotiveSupersession.vaBad,
    aRootRefs,
    vaObsoleteSpec: fvaObsoleteSpecForModel({
      vaMarker, vaSupersession: aMotiveSupersession.vaSupersession, aRootRefs
    }),
    vaTestParsed,
    vaCallTest: vaTestParsed.flatMap(( aTest ) => (
      aTest.vaCall.filter(( aCall ) => aCall.sKind === "test" )
    )),
    vaLink: vaTestParsed.flatMap(( aTest ) => aTest.vaLink ),
    vaGuard: vaTestParsed.flatMap(( aTest ) => aTest.vaGuard ),
    vaLinkAny: vaTestParsed.flatMap( fvaLinkAny ),
    vaCode,
    aFiles,
    vaSideBad: vaSideBad || [],
    aParseCache,
    aUseTextForBlock: new WeakMap(),
    vaCodeRef: [],
    vaTestParsed,
    aObsInput: aObsInput || aObsInputNone
  };
  const aLines = faLines( aModel, {
      vaGuided: vaGuided || vaCiter || [],
      vaRecord: vaRecord || [],
      fbExists: fbExists || (() => false ),
      aFiles: aFiles || aFilesNone
    });
  const aIdentity = faImplementationIdentityState(
    vaCode, aLines.vaCodeRef, aFiles?.aConfig
  );
  aLines.vaCodeRef = aIdentity.vaCodeRef;
  aLines.vaImplements = aIdentity.vaCodeRef.filter(( aRef ) => (
    aRef.sKind === "implements" && aRef.sReason === null
  ));
  aLines.vaImplementationGroup = aIdentity.vaImplementationGroup;
  aLines.vaImplementationIdentityBad = aIdentity.vaImplementationIdentityBad;
  aModel.vaCodeRef = aIdentity.vaCodeRef;
  return { ...aModel, aLines };
};

const faBadForMarker = ( aMarker, sReason ) => ({
  sPath: aMarker.sPath,
  nLine: aMarker.nLine,
  sText: aMarker.sToken,
  sReason,
  sId: null
});

// @implements s-7llevg
// @implements s-n10cb0
// @implements s-johg6m
// @implements s-mijuu3
// @implements s-4qpk97
// #im-02e79ef8
// @tested-by #it-9hy0dv
// @tested-by #it-8znvj6
// @tested-by #it-h2qwih
// @tested-by #it-hjo5nz
// @tested-by #ut-8elbg6
const fvaMarkerBad = ( aModel ) => (
  aModel.vaMarker
    .filter(( aMarker ) => aMarker.bMalformed )
    .map(( aMarker ) => faBadForMarker( aMarker, aMarker.sReasonMalformed ))
    .concat( fvaLineWell( aModel ).flatMap(( aMarker ) => (
      aMarker.vsReasonAttr.map(( sReason ) => (
        faBadForMarker( aMarker, sReason )
      ))
    )))
    .concat( aModel.aLines.vaDefinition
      .concat( aModel.aLines.vaCheck )
      .filter(( aEntry ) => aEntry.sReason !== null )
      .map(( aEntry ) => faBadForMarker( aEntry.aMarker, aEntry.sReason )))
    .concat( Array.from( aModel.avaMarkerForBody.values())
      .filter(( vaPlace ) => vaPlace.length > 1 )
      .flat()
      .map(( aMarker ) => ({
        sPath: aMarker.sPath,
        nLine: aMarker.nLine,
        sText: aMarker.sId,
        sReason: "duplicate",
        sId: aMarker.sId
      })))
);

// @implements s-bzlx4r
// @implements s-m46ilp
// @implements s-06hocw
// #im-1856bb7d
// @tested-by #it-x0ohf0
// @tested-by #it-gaoaym
// @tested-by #ut-o6a5xn
const faMotiveSupersession = ( vaMarker, avaMarkerForId ) => {
  const vaBad = [];
  const vaEntry = [];
  const vaMarked = vaMarker.filter(( aMarker ) => (
    aMarker.sSupersededBy !== null
  ));
  vaMarked.forEach(( aMarker ) => {
    const sText = aMarker.sId + " superseded-by=" + aMarker.sSupersededBy;
    const fBad = ( sReason ) => vaBad.push({
      sPath: aMarker.sPath, nLine: aMarker.nLine, sText, sReason
    });
    if( aMarker.sType !== "m" ){
      fBad( "superseded-by attribute may only be carried by a motive" );
      return;
    }
    if( !aMarker.bClosed || !reStableLineId.test( aMarker.sSupersededBy )){
      fBad( "malformed superseded-by attribute" );
      return;
    }
    const vaOld = avaMarkerForId.get( aMarker.sId ) || [];
    const vaNew = avaMarkerForId.get( aMarker.sSupersededBy ) || [];
    if( vaOld.length !== 1 || vaOld[ 0 ].sType !== "m" ){
      fBad( vaOld.length === 0 ? "superseded motive does not resolve"
        : vaOld.length > 1 ? "superseded motive is ambiguous"
          : "superseded reference is not a motive" );
      return;
    }
    if( vaNew.length !== 1 || vaNew[ 0 ].sType !== "m" ){
      fBad( vaNew.length === 0 ? "replacement motive does not resolve"
        : vaNew.length > 1 ? "replacement motive is ambiguous"
          : "replacement reference is not a motive" );
      return;
    }
    if( aMarker.sId === aMarker.sSupersededBy ){
      fBad( "a motive cannot supersede itself" );
      return;
    }
    vaEntry.push({
      sOld: aMarker.sId,
      sNew: aMarker.sSupersededBy,
      aOld: vaOld[ 0 ],
      aNew: vaNew[ 0 ],
      sPath: aMarker.sPath,
      nLine: aMarker.nLine,
      sText
    });
  });
  const maNext = new Map( vaEntry.map(( aEntry ) => [ aEntry.sOld, aEntry.sNew ]) );
  const fbHasCycleFrom = ( sFrom ) => {
    const asSeen = new Set();
    let sAt = sFrom;
    while( maNext.has( sAt )){
      if( asSeen.has( sAt )){ return true;}
      asSeen.add( sAt );
      sAt = maNext.get( sAt );
    }
    return false;
  };
  const asCycle = new Set( vaEntry.filter(( aEntry ) => (
    fbHasCycleFrom( aEntry.sOld )
  )));
  asCycle.forEach(( aEntry ) => vaBad.push({
    sPath: aEntry.sPath, nLine: aEntry.nLine,
    sText: aEntry.sText, sReason: "supersession relationships contain a cycle"
  }));
  return {
    vaSupersession: vaEntry.filter(( aEntry ) => !asCycle.has( aEntry )),
    vaBad
  };
};

const fvaLineWell = ( aModel ) => aModel.vaMarker.filter(( aMarker ) => (
  !aMarker.bMalformed
));

// @implements s-jvsu3w
// #im-7afb945b
// @tested-by #it-93ufpm
// @tested-by #ut-gonbvy
const fvaLineOfType = ( aModel, sType ) => fvaLineWell( aModel ).filter((
  aMarker
) => aMarker.sType === sType );

// @implements s-ar1i87
// @implements s-nb9o4b
// #im-0bfb7700
// @tested-by #it-yhdny5
// @tested-by #ut-h81cdz
const fvaStmtForModel = ( aModel ) => (
  aModel.vaMarker.filter(( aMarker ) => (
    aMarker.sId !== null
    && !aMarker.bMalformed
    && aMarker.sType === "s"
    && aModel.avaMarkerForId.get( aMarker.sId ).length === 1
  ))
);

// @implements s-1yuomz
// @implements s-5i1owy
// #im-34a32686
// @tested-by #ut-0ora38
const fvaUnprovedForModel = ( vaStmt, asIdProved, asMarkerRoot ) => (
  vaStmt.filter(( aStmt ) => (
    !asIdProved.has( aStmt.sId ) && !asMarkerRoot.has( aStmt )
  ))
);

// @implements s-bmgkci
// @implements s-irjox3
// @implements s-fgmj0s
// #im-8457ba63
// @tested-by #it-snokg5
// @tested-by #it-m1svk6
// @tested-by #ut-ktn8hp
const reTermBold = /^\*\*(.*?)\*\*/;
const reTermEnd = /[.:]$/;
const reMeaningLead = /^[\s\p{P}]+/u;
const faTermForText = ( sText ) => {
  const vsGroup = sText.match( reTermBold );
  if( vsGroup === null ){
    return { sReason: "definition does not open with its term in bold" };
  }
  const sTerm = vsGroup[ 1 ].trim().replace( reTermEnd, "" ).trim();
  const sMeaning = sText.slice( vsGroup[ 0 ].length )
    .replace( reMeaningLead, "" );
  if( sTerm === "" ){ return { sReason: "definition with an empty term" };}
  if( sMeaning === "" ){
    return { sReason: "definition with an empty meaning" };
  }
  return { sReason: null, sTerm };
};

const fsBlanked = ( sText, nStart, nEnd ) => (
  sText.slice( 0, nStart ) + " ".repeat( nEnd - nStart ) + sText.slice( nEnd )
);

// @implements s-ly5nn3
// @tested-by #ut-g0tg83
// #im-bc66f3bd
const fsTextForUse = ( aBlock, aMarkerOwn, aModel ) => {
  if( aMarkerOwn === null && aModel.aUseTextForBlock.has( aBlock )){
    return aModel.aUseTextForBlock.get( aBlock );
  }
  const sOwn = aMarkerOwn === null
    ? aBlock.sText
    : fsBlanked( aBlock.sText, aMarkerOwn.nPosBlock, aMarkerOwn.nEndBlock );
  const sTextUse = fsNormal( fvtSpanForText( sOwn ).reduce(( sAcc, tSpan ) => (
    fsBlanked( sAcc, tSpan[ 0 ], tSpan[ 1 ] + tSpan[ 2 ])
  ), sOwn ));
  if( aMarkerOwn === null ){
    aModel.aUseTextForBlock.set( aBlock, sTextUse );
  }
  return sTextUse;
};

// @implements s-ly5nn3
// #im-44c80624
// @tested-by #ut-47rtnw
const reEscape = /[.*+?^${}()|[\]\\]/g;
const freForTerm = ( sTerm ) => new RegExp(
  "(?<![\\p{L}\\p{N}])" + sTerm.replace( reEscape, "\\$&" )
  + "s?(?![\\p{L}\\p{N}])",
  "iu"
);

// @implements s-ly5nn3
// #im-97683d78
// @tested-by #ut-zu79d4
const fvaUseForTerm = ( aModel, aMarker, sTerm ) => {
  const reTerm = freForTerm( sTerm );
  return aModel.vaSpecParsed.flatMap(( aSpec ) => aSpec.vaBlock
    .filter(( aBlock ) => reTerm.test( fsTextForUse(
      aBlock,
      aSpec.sPath === aMarker.sPath && aBlock.nBlock === aMarker.nBlock
        ? aMarker
        : null,
      aModel
    )))
    .map(( aBlock ) => ({ sPath: aSpec.sPath, nLine: aBlock.vnLine[ 0 ] + 1 }))
  );
};

// @implements s-atk0wi
// #im-805354cf
// @tested-by #ut-ncxv4z
const fsReasonForDuplicateTerm = ( aEntry, vaSame ) => {
  const vaOther = vaSame.filter(( aOther ) => aOther !== aEntry );
  return vaOther.length === 0
    ? null
    : "term " + aEntry.sTerm + " also defined at "
      + vaOther.map(( aOther ) => fsPlace( aOther.aMarker )).join( ", " );
};

// @implements s-atk0wi
// #im-f4e2b23a
// @tested-by #ut-6ywvpu
const fsKeyForTerm = ( sTerm ) => (
  sTerm.replace( reArticleLead, "" ).toLowerCase()
);

// @implements s-c05xna
// @implements s-atk0wi
// #im-51f24fac
// @tested-by #it-n4gabt
// @tested-by #it-snokg5
// @tested-by #it-gj65ap
// @tested-by #ut-uskfwp
const fvaDefinitionForModel = ( aModel ) => {
  const vaEntry = fvaLineOfType( aModel, "d" ).map(( aMarker ) => ({
    aMarker, ...faTermForText( aMarker.sText )
  }));
  const avaSameForTerm = favxGrouped(
    vaEntry.filter(( aEntry ) => aEntry.sReason === null ),
    ( aEntry ) => fsKeyForTerm( aEntry.sTerm ),
    ( aEntry ) => aEntry
  );
  return vaEntry.map(( aEntry ) => {
    if( aEntry.sReason !== null ){
      return { ...aEntry, bForm: false, vaUse: [], bValid: false };
    }
    const sReason = fsReasonForDuplicateTerm(
      aEntry, avaSameForTerm.get( fsKeyForTerm( aEntry.sTerm ))
    );
    const vaUse = fvaUseForTerm( aModel, aEntry.aMarker, aEntry.sTerm );
    return {
      ...aEntry,
      sReason,
      bForm: true,
      vaUse,
      bValid: sReason === null && vaUse.length > 0
    };
  });
};

// @implements s-u2gns6
// #im-310f9526
// @tested-by #ut-9x5e2u
const fsTextForSlug = ( aModel, sTarget ) => {
  const vsGroup = sTarget.match( reTargetSlug );
  const aSpec = aModel.vaSpecParsed.find(( aSpecParsed ) => (
    aSpecParsed.sPath === vsGroup[ 1 ]
  ));
  const fbHeading = ( n ) => aSpec.vsKind[ n ] === "heading";
  const nHeading = aSpec.vsLine.findIndex(( sLine, n ) => (
    fbHeading( n ) && fsSlugForHeading( sLine ) === vsGroup[ 2 ]
  ));
  const nLevel = fnLevelHeading( aSpec.vsLine[ nHeading ]);
  const nEnd = aSpec.vsLine.findIndex(( sLine, n ) => (
    n > nHeading && fbHeading( n ) && fnLevelHeading( sLine ) <= nLevel
  ));
  return aSpec.vsLine.slice( nHeading, nEnd < 0 ? undefined : nEnd )
    .join( "\n" );
};

class TargetHasher {
  constructor( aModel, aEnv ){
    this.aModel = aModel;
    this.aEnv = aEnv;
    this.asHashForKey = new Map();
  }

  fsMemo( sKey, fsHash ){
    if( !this.asHashForKey.has( sKey )){
      this.asHashForKey.set( sKey, fsHash());
    }
    return this.asHashForKey.get( sKey );
  }

  fsHash( sTarget ){
    return this.fsMemo( "target " + sTarget, () => this.fsHashFresh( sTarget ));
  }

  // @implements s-zqlnzb
  // #im-0b69f93f
  // @tested-by #ut-uy4l4m
  fsHashFresh( sTarget ){
    const sKind = fsKindForTarget( sTarget );
    const bInSpec = this.aEnv.aFiles.fbPathInSpec === undefined
      ? !fbCodeTarget( sTarget )
      : this.aEnv.aFiles.fbPathInSpec( sTarget );
    if( sKind === "path" && !bInSpec ){
      return this.aEnv.aFiles.fsKind( sTarget ) === "file"
        ? this.fsHashForFile( fsPathClean( sTarget ))
        : this.aEnv.aFiles.fsKind( sTarget ) === "dir"
          ? this.fsHashForDir( fsPathClean( sTarget ))
          : null;
    }
    if(
      sKind === null
      || fsReasonForTargetFound( this.aModel, this.aEnv, sTarget ) !== null
    ){
      return null;
    }
    if( sKind === "id" ){
      return faLineForId( this.aModel, sTarget ).aLine.sHash;
    }
    if( sKind === "slug" ){
      return fsHashForText( fsNormal( fsTextForSlug( this.aModel, sTarget )));
    }
    return this.aEnv.aFiles.fsKind( sTarget ) === "file"
      ? this.fsHashForFile( fsPathClean( sTarget ))
      : this.fsHashForDir( fsPathClean( sTarget ));
  }

  // @implements s-h9tc2m
  // #im-81ea4701
  // @tested-by #it-uncew2
  // @tested-by #ut-vne3qe
  fsHashForFile( sPath ){
    return this.fsMemo( "file " + sPath, () => {
      const aSide = ( this.aModel.vaCode || [] ).find(( aFile ) => (
        aFile.bSide && aFile.sPath === sPath
      ));
      return aSide === undefined
        ? fsHashForText( fsNormalForFile(
          sPath, this.aEnv.aFiles.fsTextAt( sPath )
        ))
        : fsHashForBytes( this.aEnv.aFiles.fyBytesAt( sPath ));
    });
  }

  // @implements s-oy6kxo
  // @implements s-tclcd8
  // @implements s-g8r0ur
  // @implements s-zcb6gq
  // @implements s-3bftr3
  // @implements s-wp3dpp
  // #im-0225e670
  // @tested-by #it-riyrqp
  // @tested-by #it-sge4pr
  // @tested-by #it-x5zo05
  // @tested-by #it-j45ymk
  // @tested-by #it-spowq6
  // @tested-by #it-7rxirq
  // @tested-by #it-dw9zix
  // @tested-by #it-gwlwsx
  // @tested-by #it-c0gq7z
  // @tested-by #it-mg9k2a
  // @tested-by #it-lbmygb
  // @tested-by #it-q4z9lq
  // @tested-by #it-m2bvb2
  // @tested-by #it-jp0kz1
  // @tested-by #it-dwmwy2
  // @tested-by #it-jpkbmz
  // @tested-by #ut-tum7tq
  fsHashForCheckTarget( sPath, sId ){
    return this.fsMemo( "check target " + sPath + " " + sId, () => {
      const aFile = ( this.aModel.vaCode || []).find(( aEntry ) => (
        aEntry.sPath === sPath
      ));
      if( aFile === undefined ){ return null;}
      const vaCheckRef = this.aModel.vaCodeRef
        .filter(( aRef ) => aRef.sKind === "checks" && aRef.sReason === null
          && aRef.sId === sId && ( aRef.sPathCode || aRef.sPath ) === sPath );
      // Preserve the raw-byte hash for legacy file-wide sidecar references.
      // A diff sidecar's body groups can hash just their mapped source lines.
      if( aFile.bSide && vaCheckRef.every(( aRef ) => aRef.bFileWide )){
        return this.fsHashForFile( sPath );
      }
      const vaRange = vaCheckRef
        .map(( aRef ) => [ aRef.nSourceStartLine, aRef.nSourceEndLine ])
        .sort(( aA, aB ) => aA[ 0 ] - aB[ 0 ]);
      if( vaRange.length === 0 ){ return null;}
      const vaMerged = [];
      vaRange.forEach(([ nStart, nEnd ]) => {
        const aLast = vaMerged[ vaMerged.length - 1 ];
        if( aLast !== undefined && nStart <= aLast[ 1 ] ){
          aLast[ 1 ] = Math.max( aLast[ 1 ], nEnd );
        }
        else { vaMerged.push([ nStart, nEnd ]);}
      });
      const sSource = aFile.bSide ? aFile.sTextTarget : aFile.sText;
      const vsLine = sSource.split( "\n" );
      const sNormalized = vaMerged.map(([ nStart, nEnd ]) => (
        fsNormalForFile( sPath, vsLine.slice( nStart - 1, nEnd - 1 ).join( "\n" ))
      )).join( "" );
      return fsHashForText( sNormalized );
    });
  }

  fsHashForDir( sDir ){
    return fsHashForText( this.aEnv.aFiles.fvsPathFile( sDir )
      .map(( sPath ) => (
        path.posix.relative( sDir, sPath ) + " " + this.fsHashForFile( sPath )
      ))
      .join( "\n" ));
  }
}

// @implements s-j8ahje
// @implements s-t8un02
// @implements s-dhs2hx
// @implements s-0f78mr
// @implements s-u2gns6
// @implements s-vjgnay
// #im-3d463d26
// @tested-by #it-hwfuk6
// @tested-by #it-wuv5kc
// @tested-by #it-eamwn2
// @tested-by #it-hcsjkf
// @tested-by #it-3vgho2
// @tested-by #it-sggtec
// @tested-by #it-xfsi7c
// @tested-by #it-y6yxez
// @tested-by #it-b3gw0p
// @tested-by #ut-xl70fg
const fsReasonForTargetFound = ( aModel, aEnv, sTarget ) => {
  const sKind = fsKindForTarget( sTarget );
  if( sKind === "id" ){
    return fsReasonForFound(
      faLineForId( aModel, sTarget ),
      "no marker holds it",
      "held by more than one marker"
    );
  }
  if( sKind === "collection" ){
    return aEnv.aFiles.fvaSpecCollection( sTarget ).sReason;
  }
  if( sKind === "path" ){
    const sPath = fsPathClean( sTarget );
    const bInSpec = aEnv.aFiles.fbPathInSpec === undefined
      ? sPath === "specs" || sPath.startsWith( "specs/" )
      : aEnv.aFiles.fbPathInSpec( sPath );
    if( !bInSpec ){
      return "pointer target is outside specs";
    }
    if( !sPath.endsWith( ".md" )){ return "target is not a spec file";}
    return aEnv.fbExists( sTarget ) ? null : "no such file or directory";
  }
  const vsGroup = sTarget.match( reTargetSlug );
  const bInSpec = aEnv.aFiles.fbPathInSpec === undefined
    ? vsGroup[ 1 ] === "specs"
      || vsGroup[ 1 ].startsWith( "specs/" )
    : aEnv.aFiles.fbPathInSpec( vsGroup[ 1 ] );
  if( !bInSpec ){
    return "pointer target is outside specs";
  }
  const aSpec = aModel.vaSpecParsed.find(( aSpecParsed ) => (
    aSpecParsed.sPath === vsGroup[ 1 ]
  ));
  if( aSpec === undefined ){ return "no such spec";}
  return aSpec.asSlug.has( vsGroup[ 2 ]) ? null : "no heading with that slug";
};

// @implements s-en1xk7
// @implements s-dhs2hx
// @implements s-0f78mr
// @implements s-u2gns6
// @implements s-gueyj8
// @implements s-j8ahje
// @implements s-t8un02
// @implements s-vjgnay
// @implements s-9zllrl
// @implements s-d2n4qy
// #im-ad975f54
// @tested-by #ut-d3zuuj
const faTargetResolved = ( aModel, aEnv, aMarker, sTarget ) => {
  const bForm = fsReasonForTargetForm( sTarget ) === null;
  const sKind = fsKindForTarget( sTarget );
  const aCollection = bForm && sKind === "collection"
    ? aEnv.aFiles.fvaSpecCollection( sTarget )
    : { vsPath: [] };
  const sIdRetyped = bForm && fsKindForTarget( sTarget ) === "id"
    ? faLineForId( aModel, sTarget ).sIdRetyped
    : null;
  return {
    aMarker,
    sPath: aMarker.sPath,
    nLine: aMarker.nLine,
    sRelationship: aMarker.sType === "p" ? "points-to" : "derived-from",
    sTarget,
    vsChildSpec: aCollection.vsPath,
    bForm,
    sIdRetyped,
    sReason: bForm ? fsReasonForTargetFound( aModel, aEnv, sTarget ) : null
  };
};

// @implements s-7h4j0s
// #im-1416a90b
// @tested-by #ut-83o43h
const fvaTargetForModel = ( aModel, aEnv ) => fvaLineWell( aModel )
  .filter(( aMarker ) => (
    sTypeTargeted.includes( aMarker.sType ) && aMarker.sTargets !== null
  ))
  .flatMap(( aMarker ) => aMarker.sTargets.split( "," ).map(( sTarget ) => (
    faTargetResolved( aModel, aEnv, aMarker, sTarget )
  )));

// @implements s-0eydbi
// @implements s-zac0m4
// @implements s-g8vx0p
// #im-800d43e0
// @tested-by #it-sge4pr
// @tested-by #it-frhmea
// @tested-by #it-ww4d3w
// @tested-by #ut-soqx4t
const sLabelDo = "**Do:**";
const sLabelLook = "**Look for:**";
const faCheckForText = ( sText ) => {
  const nDo = sText.indexOf( sLabelDo );
  const nLook = sText.indexOf( sLabelLook );
  if( nDo < 0 || nLook < 0 ){
    return { sReason: "interactive check lacks " + sLabelDo + " or "
      + sLabelLook };
  }
  if( nLook < nDo ){
    return { sReason: sLabelLook + " before " + sLabelDo };
  }
  const sDo = sText.slice( nDo + sLabelDo.length, nLook ).trim();
  const sLook = sText.slice( nLook + sLabelLook.length ).trim();
  return sDo === "" || sLook === ""
    ? { sReason: "interactive check with no text after a label" }
    : { sReason: null, sDo, sLook };
};

// @implements s-oy6kxo
// @implements s-tclcd8
// @implements s-ipidyd
// #im-50c05e3c
// @tested-by #it-sge4pr
// @tested-by #it-x5zo05
// @tested-by #it-j45ymk
// @tested-by #it-c0gq7z
// @tested-by #ut-97grrw
const fasHashForRecord = ( aRecord ) => (
  aRecord.asHashForTarget !== null
  && typeof aRecord.asHashForTarget === "object"
    ? aRecord.asHashForTarget
    : {}
);

const fbRecordCurrent = ( aRecord, aMarker, hasher ) => {
  const asHash = fasHashForRecord( aRecord );
  const vsTarget = hasher.aModel.vaCodeRef
    .filter(( aRef ) => aRef.sKind === "checks" && aRef.sReason === null
      && aRef.sId === aMarker.sId )
    .map(( aRef ) => aRef.sPathCode || aRef.sPath );
  const vsUniqueTarget = Array.from( new Set( vsTarget )).sort();
  return aRecord.sHash === aMarker.sHash
    && Object.keys( asHash ).sort().join( "\n" ) === vsUniqueTarget.join( "\n" )
    && vsUniqueTarget.every(( sTarget ) => {
      const sHash = hasher.fsHashForCheckTarget( sTarget, aMarker.sId );
      return sHash !== null
        && Object.hasOwn( asHash, sTarget )
        && asHash[ sTarget ] === sHash;
    });
};

// @implements s-oy6kxo
// @implements s-32o5r7
// @implements s-zunww7
// #im-a205575a
// @tested-by #it-sge4pr
// @tested-by #it-x5zo05
// @tested-by #ut-e6ocd1
const fsStatusForRecord = ( aRecord, aMarker, hasher ) => {
  if( aRecord === null ){ return "unchecked";}
  if( aRecord.sVerdict === "pass" ){
    return fbRecordCurrent( aRecord, aMarker, hasher ) ? "passed" : "stale";
  }
  return aRecord.sVerdict === "fail" ? "failed" : "unchecked";
};

// @implements s-oy6kxo
// @tested-by #ut-rkrpgm
// #im-1d428bb1
const faCheckForMarker = ( aMarker, vaRecord, hasher ) => {
  const vaRecordNamed = aMarker.sId === null
    ? []
    : vaRecord.filter(( aRecord ) => aRecord.sId === aMarker.sId );
  const aRecordLast = vaRecordNamed.length === 0
    ? null
    : vaRecordNamed[ vaRecordNamed.length - 1 ];
  return {
    sDo: "",
    sLook: "",
    ...faCheckForText( aMarker.sText ),
    aMarker,
    sPath: aMarker.sPath,
    vaRecord: vaRecordNamed,
    aRecordLast,
    sStatus: fsStatusForRecord( aRecordLast, aMarker, hasher )
  };
};

const fsNoteForRecord = ( aRecord ) => (
  typeof aRecord.sNote === "string" ? aRecord.sNote : ""
);

// @implements s-ddsepn
// #im-712980fa
// @tested-by #it-c0gq7z
// @tested-by #ut-zhv4yt
const faProblemForCheck = ( aCheck ) => {
  const aRecord = aCheck.vaRecord
    .filter(( aRecordNamed ) => aRecordNamed.sVerdict !== "reset" )
    .pop();
  if( aRecord === undefined ){ return null;}
  const bOpen = aRecord.sVerdict === "fail" || (
    ( aRecord.sVerdict === "pass" || aRecord.sVerdict === "unable" )
    && fsNoteForRecord( aRecord ) !== ""
  );
  return bOpen ? { ...aCheck, aRecord } : null;
};

// @implements s-ddsepn
// @tested-by #it-c0gq7z
// @tested-by #ut-2suzkw
// #im-9f22c788
const fvaProblemForChecks = ( vaCheck ) => (
  vaCheck.map( faProblemForCheck ).filter( Boolean )
);

// @implements s-ocpfpw
// @implements s-ol2dmr
// #im-9b69e9c2
// @tested-by #it-frhmea
// @tested-by #it-y4bnx6
// @tested-by #ut-15b3lv
const fvaNoCodeForChecks = ( vaCheck, vaChecks ) => vaCheck.filter(( aCheck ) => (
  !vaChecks.some(( aRef ) => aRef.sId === aCheck.aMarker.sId )
));

// @implements s-fbqdbv
// #im-16a16819
// @tested-by #it-hnuja0
// @tested-by #ut-8ekv3q
const faRegionIndent = ( aRef, vsLine ) => {
  const nLine = aRef.nRegionLine || aRef.nLine;
  const sLine = vsLine[ nLine - 1 ] || aRef.sText || "";
  let nCol = 0;
  for( const ch of sLine.match( /^\s*/ )?.[ 0 ] || "" ){
    nCol = ch === "\t" ? nCol + 8 - nCol % 8 : nCol + 1;
  }
  return nCol;
};

// @implements s-1829aw
// @implements s-coib03
// #im-e581eaa2
// @tested-by #it-mv8wav
// @tested-by #it-kaorwk
// @tested-by #ut-61cifn
const faImplementationIdentityLine = ( sLine, bSide = false ) => {
  const sTrim = sLine.trim();
  let sValue = null;
  if( sTrim.startsWith( "#im-" ) && bSide ){ sValue = sTrim; }
  else{
    const vsMatch = [
      sTrim.match( /^(?:\/\/+|#)\s*(#im-[^\s]*)\s*$/ ),
      sTrim.match( /^\/\*\s*(#im-[^\s*]*)\s*\*\/\s*$/ ),
      sTrim.match( /^<!--\s*(#im-[^\s>]*)\s*-->\s*$/ )
    ].find( Boolean );
    sValue = vsMatch?.[ 1 ] || null;
  }
  if( sValue === null ){ return null; }
  const aIndent = sLine.match( /^\s*/ )[ 0 ];
  const sId = sValue.slice( 4 );
  return {
    sId: /^[a-f0-9]{8}$/.test( sId ) ? sId : null,
    bPlaceholder: sId === "?",
    bMalformed: !/^(?:[a-f0-9]{8}|\?)$/.test( sId ),
    nIndent: faRegionIndent({ nLine: 1 }, [ aIndent ])
  };
};

// @implements s-fbqdbv
// @implements s-lm68rf
// @implements s-0hg5qn
// @implements s-7tlfzo
// @implements s-jcgn2k
// @implements s-tw3l62
// @implements s-3m6dwj
// @implements s-cs9i6p
// @implements s-01nsp8
// @implements s-fbqdbv
// @implements s-lm68rf
// @implements s-obz7rg
// @implements s-9ho983
// @implements s-lgrhug
// @implements s-coib03
// @implements s-5qkgm9
// @implements s-k6laav
// #im-a6153213
// @tested-by #it-fxm9f7
// @tested-by #ut-urvldx
// @tested-by #ut-u9c5o4
// @tested-by #it-5jqrjz
// @tested-by #it-gwlwsx
// @tested-by #it-u2xynh
// @tested-by #it-vewy0s
// @tested-by #it-ic8ws4
// @tested-by #it-80opte
// @tested-by #it-ivbhsh
// @tested-by #it-33k9ag
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #it-u3h6uq
// @tested-by #it-bi81d3
// @tested-by #it-hnuja0
// @tested-by #it-kaorwk
// @tested-by #ut-w6c4aj
// @tested-by #ut-w41tcv
// @tested-by #ut-2vicrm
const fvaRegionScope = (
  vaRef, sText, bFileWideHeader = false, vaHeaderRef = vaRef, bSide = false
) => {
  const vsLine = sText.split( "\n" );
  const nLineCount = vsLine.length - ( sText.endsWith( "\n" ) ? 1 : 0 );
  const vnLineStart = fvnLineStart( vsLine );
  // Only an uninterrupted directive group at the physical start of a file is
  // the file-wide header. A blank or ordinary comment closes it; subsequent
  // directives are source-region groups, even before the first code line.
  const asHeaderLine = new Set();
  for( let n = 0; n < vsLine.length; n++ ){
    const sTrim = vsLine[ n ].trim();
    if( faImplementationIdentityLine( vsLine[ n ], bSide ) !== null ){
      continue;
    }
    if( n === 0 && sTrim.startsWith( "#!" ) ){ continue;}
    const vaAtLine = vaHeaderRef.filter(( aRef ) => (
      ( aRef.nRegionLine || aRef.nLine ) === n + 1
    ));
    if( vaAtLine.length > 0 && vaAtLine.every(( aRef ) => (
      aRef.sKind === "implements" || aRef.sKind === "tested-by"
        || aRef.sKind === "checks"
    ))){
      asHeaderLine.add( n + 1 );
      continue;
    }
    break;
  }
  const vaScoped = vaRef.map(( aRef ) => ({
    ...aRef,
    nScopeLine: aRef.nRegionLine || aRef.nLine,
    nIndent: faRegionIndent( aRef, vsLine )
  }));
  const vaGroup = [];
  vaScoped.sort(( aA, aB ) => aA.nScopeLine - aB.nScopeLine).forEach(( aRef ) => {
    let aGroup = vaGroup[ vaGroup.length - 1 ];
    const bGapBlank = aGroup !== undefined
      && vsLine.slice( aGroup.nLastLine, aRef.nScopeLine - 1 )
        .every(( sLine ) => sLine.trim() === ""
          || faImplementationIdentityLine( sLine, bSide ) !== null );
    if( aGroup === undefined || aGroup.nIndent !== aRef.nIndent
      || !bGapBlank
    ){
      aGroup = { nIndent: aRef.nIndent, nFirstLine: aRef.nScopeLine,
        nLastLine: aRef.nScopeLine, vaRef: [] };
      vaGroup.push( aGroup );
    }
    aGroup.nLastLine = aRef.nScopeLine;
    aGroup.vaRef.push( aRef );
  });
  const maGroup = new Map();
  vaGroup.forEach(( aGroup, n ) => {
    const nEndLine = vaGroup.slice( n + 1 )
      .find(( aNext ) => aNext.nIndent <= aGroup.nIndent )?.nFirstLine
      || nLineCount + 1;
    let nDirectiveEndLine = aGroup.nLastLine;
    while( nDirectiveEndLine < nLineCount ){
      const sLine = vsLine[ nDirectiveEndLine ] || "";
      if( faImplementationIdentityLine( sLine, bSide ) !== null ){
        nDirectiveEndLine += 1;
        continue;
      }
      const vaAtLine = vaHeaderRef.filter(( aRef ) => (
        ( aRef.nRegionLine || aRef.nLine ) === nDirectiveEndLine + 1
          && [ "implements", "tested-by", "checks" ].includes( aRef.sKind )
          && aRef.nIndent >= aGroup.nIndent
      ));
      if( vaAtLine.length === 0 ){ break;}
      nDirectiveEndLine += 1;
    }
    const nSourceStartLine = nDirectiveEndLine + 1;
    maGroup.set( aGroup, {
      nSourceStartLine,
      nSourceEndLine: nEndLine,
      nRegionStart: vnLineStart[ Math.min( nSourceStartLine - 1, vsLine.length ) ],
      nRegionEnd: vnLineStart[ Math.min( nEndLine - 1, vsLine.length ) ]
        ?? sText.length,
      bFileWide: false
    });
  });
  return vaScoped.flatMap(( aRef ) => {
    const aGroup = vaGroup.find(( aEntry ) => aEntry.vaRef.includes( aRef ));
    if( bFileWideHeader && asHeaderLine.has( aRef.nScopeLine ) ){
      return [{ ...aRef, nSourceStartLine: 1,
        nSourceEndLine: nLineCount + 1, nRegionStart: 0,
        nRegionEnd: sText.length, bFileWide: true }];
    }
    return [{ ...aRef, ...( maGroup.get( aGroup ) || {}) }];
  });
};

// @implements s-mhktj1
// @implements s-1829aw
// @implements s-e86s05
// #im-ded5b9e3
// @tested-by #it-m4rgmc
// @tested-by #it-ka2nqk
// @tested-by #it-z3g9rr
// @tested-by #it-mv8wav
// @tested-by #ut-kzi1gw
// @tested-by #ut-ys5436
const fsImplementationGroupKey = ( aRef ) => JSON.stringify([
  aRef.sPathCode || aRef.sPath,
  aRef.nRegionStart, aRef.nRegionEnd, aRef.nIndent,
  Boolean( aRef.bFileWide )
]);

const fasCommentOffsetForFile = ( aFile ) => {
  if( aFile.bSide ){ return null; }
  const aLanguage = faLanguageForPath( aFile.sPath, aFile.sText );
  if( !aLanguage || typeof aLanguage.ftComments !== "function"
    || aLanguage.sName === "html"
  ){ return null; }
  const [ anLine, vnBlock ] = aLanguage.ftComments( aFile );
  return new Set([ ...anLine, ...vnBlock ]);
};

// @implements s-93643t
// #im-4745604c
// @tested-by #ut-agp6df
const faImplementationIdentityState = ( vaCode, vaCodeRef, aConfig = {}) => {
  const maFile = new Map( vaCode.map(( aFile ) => [ aFile.sPath, aFile ]));
  const maGroup = new Map();
  vaCodeRef.filter(( aRef ) => aRef.sKind === "implements").forEach(( aRef ) => {
    const sKey = fsImplementationGroupKey( aRef );
    const aGroup = maGroup.get( sKey ) || {
      sKey, sPath: aRef.sPathCode || aRef.sPath,
      sPathReport: aRef.sPath, bSide: Boolean( aRef.nRegionLine ),
      nIndent: aRef.nIndent, bFileWide: Boolean( aRef.bFileWide ),
      nLastLine: 0, vaRef: [], sId: null, aMarker: null
    };
    aGroup.nLastLine = Math.max(
      aGroup.nLastLine, aRef.nRegionLine || aRef.nLine
    );
    aGroup.vaRef.push( aRef );
    maGroup.set( sKey, aGroup );
  });
  const vaMarker = [];
  const vaProblem = [];
  for( const aFile of vaCode ){
    const vsLine = aFile.sText.split( "\n" );
    const vnLineStart = fvnLineStart( vsLine );
    const asCommentOffset = fasCommentOffsetForFile( aFile );
    vsLine.forEach(( sLine, n ) => {
      if( !sLine.includes( "#im-" )){ return; }
      if( asCommentOffset !== null ){
        const nIndent = sLine.search( /\S/ );
        const nCommentOffset = nIndent < 0 ? -1
          : vnLineStart[ n ] + nIndent;
        if( !asCommentOffset.has( nCommentOffset )){ return; }
      }
      const aMarker = faImplementationIdentityLine( sLine, aFile.bSide );
      if( aMarker === null ){
        if( /^\s*(?:\/\/+|#|\/\*|<!--).*#im-/.test( sLine )){
          vaProblem.push({ sPath: aFile.sPathSidecar || aFile.sPath,
            nLine: n + 1, sProblem: "malformed implementation-group identity marker" });
        }
        return;
      }
      vaMarker.push({ ...aMarker, aFile, nLine: n + 1, bUsed: false });
    });
  }
  maGroup.forEach(( aGroup ) => {
    const aFile = maFile.get( aGroup.sPath );
    aGroup.aFile = aFile;
    let nMarkerLine = aGroup.nLastLine + 1;
    const vsSourceLine = aFile?.sText.split( "\n" ) || [];
    const reTrailingDirective = aGroup.bSide
      ? /^\s*@(?:tested-by|checks|follows)\b/
      : /^(?:\s*\/\/|\s*#|\s*\/\*|\s*<!--)\s*\+?@(?:tested-by|checks|follows)\b/;
    while( reTrailingDirective.test( vsSourceLine[ nMarkerLine - 1 ] || "" )){
      nMarkerLine += 1;
    }
    const sLine = vsSourceLine[ nMarkerLine - 1 ] || "";
    const aMarker = vaMarker.find(( aEntry ) => (
      aEntry.aFile.sPath === aFile?.sPath && aEntry.nLine === nMarkerLine
    ));
    if( aMarker === undefined ){
      if( aConfig.nImplementationIdentityVersion === 1 ){
        vaProblem.push({ sPath: aGroup.sPathReport, nLine: aGroup.nLastLine,
          sProblem: "implementation group has no persistent #im- identity marker" });
      }
      return;
    }
    if( aMarker.nIndent !== aGroup.nIndent ){
      vaProblem.push({ sPath: aGroup.sPathReport, nLine: nMarkerLine,
        sProblem: "implementation-group identity marker has the wrong indentation" });
      return;
    }
    aMarker.bUsed = true;
    aGroup.aMarker = aMarker;
    if( aMarker.bMalformed ){
      vaProblem.push({ sPath: aGroup.sPathReport, nLine: nMarkerLine,
        sProblem: "malformed implementation-group identity marker" });
      return;
    }
    if( aMarker.bPlaceholder ){
      vaProblem.push({ sPath: aGroup.sPathReport, nLine: nMarkerLine,
        sProblem: "implementation-group identity is a placeholder; run concord remap" });
      return;
    }
    aGroup.sId = aMarker.sId;
  });
  vaMarker.filter(( aMarker ) => !aMarker.bUsed).forEach(( aMarker ) => (
    vaProblem.push({ sPath: aMarker.aFile.sPathSidecar || aMarker.aFile.sPath,
      nLine: aMarker.nLine,
      sProblem: "implementation-group identity marker is not attached to exactly one @implements group" })
  ));
  const maId = new Map();
  maGroup.forEach(( aGroup ) => {
    if( aGroup.sId === null ){ return; }
    const va = maId.get( aGroup.sId ) || [];
    va.push( aGroup ); maId.set( aGroup.sId, va );
  });
  maId.forEach(( vaGroupWithId, sId ) => {
    if( vaGroupWithId.length < 2 ){ return; }
    vaGroupWithId.forEach(( aGroup ) => vaProblem.push({
      sPath: aGroup.sPathReport, nLine: aGroup.aMarker.nLine,
      sProblem: "duplicate implementation-group identity #im-" + sId
    }));
  });
  const maGroupId = new Map( Array.from( maGroup.values()).map(( aGroup ) => (
    [ aGroup.sKey, aGroup.sId ]
  )));
  const vaRefWithId = vaCodeRef.map(( aRef ) => aRef.sKind !== "implements"
    ? aRef : ({ ...aRef,
      sImplementationId: maGroupId.get( fsImplementationGroupKey( aRef )) || null
    }));
  return { vaImplementationIdentityBad: vaProblem, vaImplementationGroup:
    Array.from( maGroup.values()), vaCodeRef: vaRefWithId };
};

// @implements s-m544u1
// @implements s-m5inu7
// @implements s-3m6dwj
// @implements s-01nsp8
// @implements s-23wmhe
// @implements s-wt7bpq
// @implements s-gkhfa4
// @implements s-tmfilh
// @implements s-473kbr
// @implements s-0y4x9b
// #im-19ea53e5
// @tested-by #it-u2xynh
// @tested-by #it-fxm9f7
// @tested-by #it-0rbd15
// @tested-by #it-gwlwsx
// @tested-by #it-y4bnx6
// @tested-by #it-abub43
// @tested-by #ut-9repip
// @tested-by #ut-erqpor
// @tested-by #ut-8d7k2m
const fvaCodeReferenceForFile = ( aFile ) => {
  const vaRef = aFile.bSide
    ? fvaCodeReferenceForSide( aFile )
    : ( faLanguageForPath( aFile.sPath, aFile.sText ) || { fvaCodeReference: () => [] })
      .fvaCodeReference( aFile );
  const vaScoped = fvaRegionScope(
    vaRef, aFile.sText, true, vaRef, Boolean( aFile.bSide )
  );
  const vaMapped = aFile.bSide
    ? vaScoped.map(( aRef ) => {
      const vnTargetLine = aFile.vnLineMap.slice(
        aRef.nSourceStartLine - 1, aRef.nSourceEndLine - 1
      ).filter(( nLine ) => nLine !== null );
      if( vnTargetLine.length === 0 ){
        return { ...aRef, bSourceTargetRange: true, bEmptySourceRegion: true };
      }
      return {
        ...aRef,
        bSourceTargetRange: true,
        nSourceStartLine: Math.min( ...vnTargetLine ),
        nSourceEndLine: Math.max( ...vnTargetLine ) + 1
      };
      })
    : vaScoped;
  const vnKindOrder = { implements: 0, "tested-by": 1, checks: 2 };
  vaMapped.sort(( aA, aB ) => (
    vnKindOrder[ aA.sKind ] - vnKindOrder[ aB.sKind ]
      || aA.nLine - aB.nLine
  ));
  return aFile.bSide ? vaMapped : vaMapped.concat( vaRef.filter(( aRef ) => (
    ![ "implements", "tested-by", "checks" ].includes( aRef.sKind )
  )));
};

const vtKindCodeReference = [
// @implements s-dkjdl0
// #im-ec284c1a
// @tested-by #ut-cv46k9
  [ "implements", reImplementsText, reImplementsLoose ],
  [ "tested-by", reTestedByText, reTestedByLoose ],
  [ "checks", reChecksText, reChecksLoose ]
];

const faRefMisplacedAt = ( aFile, vsLine, nLine, sAfter, nComment ) => {
  const nLineStart = fvnLineStart( vsLine )[ nLine ];
  const sBefore = vsLine[ nLine ].slice( 0, nComment - nLineStart );
  if( sBefore.trim() === "" ){ return [];}
  return vtKindCodeReference
    .filter(([ , reText ]) => reText.test( sAfter ))
    .map(([ sKind, , reLoose ]) => {
      const vsLoose = sAfter.match( reLoose );
      return {
        sPath: fsPosix( aFile.sPath ),
        nLine: nLine + 1,
        sKind,
        sTarget: vsLoose === null ? "" : vsLoose[ 1 ],
        sStamp: vsLoose === null ? "" : vsLoose[ 2 ] || "",
        bWell: false,
        bMisplaced: true,
        sText: vsLine[ nLine ].trim()
      };
    });
};

// @implements s-22a0wo
// @implements s-v7ww36
// #im-cdedfd7f
// @tested-by #it-0e7gjp
// @tested-by #ut-jp70wa
const aSidecarDirective = {
  implements: {
    reLoose: reImplementsLoose,
    reWell: /^@implements +[a-z]-[a-z0-9]{6}(?:@[0-9a-f]{7})?$/
  },
  "tested-by": {
    reLoose: reTestedByLoose,
    reWell: /^@tested-by +\S+$/
  },
  checks: {
    reLoose: reChecksLoose,
    reWell: /^@checks +[a-z]-[a-z0-9]{6}@[0-9a-f]{7}$/
  },
  follows: {
    reLoose: reFollowsLoose,
    reWell: /^@follows +[a-z]-[a-z0-9]{6}@[0-9a-f]{7}$/
  }
};
const vsSidecarMisplaced = [ "spec", "proves", "guards", "test-wrapper" ];
const fvaSidecarLine = ( aFile ) => ( aFile.vaOverlayDirective || [])
  .map(( aOverlay ) => ({
    sText: aOverlay.sText.trim(),
    sPath: aFile.sPathSidecar,
    sPathCode: fsPosix( aFile.sPath ),
    nLine: aOverlay.nSidecarLine,
    nRegionLine: aOverlay.nVirtualLine
  }))
  .map(( aLine ) => {
    const sKind = Object.keys( aSidecarDirective ).concat(
      vsSidecarMisplaced
    ).find(( sName ) => aLine.sText.startsWith( "@" + sName )) || null;
    const aDirective = aSidecarDirective[ sKind ];
    const vsLoose = aDirective === undefined
      ? null : aLine.sText.match( aDirective.reLoose );
    return {
      ...aLine,
      sKind: sKind || "none",
      sTarget: vsLoose === null ? "" : vsLoose[ 1 ],
      sStamp: vsLoose === null ? "" : vsLoose[ 2 ] || "",
      bWell: aDirective !== undefined && aDirective.reWell.test( aLine.sText ),
      bMisplaced: vsSidecarMisplaced.includes( sKind )
    };
  });

// @implements s-22a0wo
// #im-ee7a8594
// @tested-by #it-0e7gjp
// @tested-by #ut-n3rrbg
const fvaCodeReferenceForSide = ( aFile ) => fvaSidecarLine( aFile )
  .filter(( aLine ) => !/^#im-(?:[a-f0-9]{8}|\?)$/.test( aLine.sText ))
  .filter(( aLine ) => aLine.sKind !== "follows" )
// @implements s-v7ww36
// #im-1bf8bef8
// @tested-by #ut-2ml5ji
  .map(( aLine ) => ({
    ...aLine,
    bMisplaced: aLine.bMisplaced || aLine.sKind === "none"
  }));

// @implements s-dkjdl0
// #im-f20caf22
// @tested-by #ut-3r0lrr
const fvaMisplacedForFile = ( aFile, nLineHeaderEnd ) => {
  const vsLine = aFile.sText.split( "\n" );
  const vnLineStart = fvnLineStart( vsLine );
  const [ vnLine, vnBlock ] = ftCommentsForCiter( aFile );
  return Array.from( new Set( vnLine.concat( vnBlock )))
    .flatMap(( nComment ) => {
      const nLine = fnLineAt( vnLineStart, nComment );
      if( nLine < nLineHeaderEnd ){ return [];}
      const sAfter = vsLine[ nLine ]
        .slice( nComment - vnLineStart[ nLine ] + 2 );
      return faRefMisplacedAt( aFile, vsLine, nLine, sAfter, nComment );
    })
    .sort(( aA, aB ) => aA.nLine - aB.nLine );
};

// @implements s-k3sml3
// @implements s-3qxx5r
// @implements s-sd2ek1
// @implements s-4f3e10
// @implements s-9bf0e6
// #im-77fb0c58
// @tested-by #ut-9p7fwi
// @tested-by #ut-g0hkkx
const faResolvedForCodeRef = ( aModel, aRef ) => {
  const vsId = aRef.sTarget.match( /^([a-z]-[a-z0-9]{6})$/ );
  const aFound = vsId === null ? null : faLineForId( aModel, vsId[ 1 ] );
  const sReason = aRef.bEmptySourceRegion ? "empty source region"
    : aRef.bMisplaced ? "misplaced"
    : !aRef.bWell || vsId === null
    ? "malformed"
    : aFound.cPlace !== 1 ? "statement id does not resolve uniquely"
      : aFound.aLine.sType !== "s" ? "names a line of type " + fsTypeLine( aFound.aLine.sType )
        : aFound.aLine.sType === "s" && aRef.sStamp !== ""
          && !fbLegacySpecificationLinkHashes()
          ? "hash-qualified specification reference is no longer supported"
        : aRef.sStamp !== "" && aFound.aLine.sHash !== aRef.sStamp
          ? "stale hash" : null;
  return {
    ...aRef, sReason, sId: sReason === null ? vsId[ 1 ] : null
  };
};

// @implements s-23wmhe
// @implements s-27bqmr
// @implements s-50dzy6
// @implements s-d4b5k9
// @implements s-gkhfa4
// @implements s-xnjvmq
// @implements s-yyl1i0
// @implements s-uc5ici
// @implements s-dugs24
// @implements s-5pn25t
// @implements s-se9cfh
// @implements s-jn9ps5
// @implements s-lnueks
// #im-8b85b593
// @tested-by #ut-5sau87
const faResolvedForTestedByRef = ( aModel, aRef, vaTestPath ) => {
  const vsStableTarget = /^#((?:ut|it|t)-[a-z0-9]{6})$/.exec( aRef.sTarget );
  const vsLegacyTarget = /^(.+)#(tu-[0-9a-f]{8})$/.exec( aRef.sTarget );
  const bUnitTarget = vsStableTarget !== null || vsLegacyTarget !== null;
  let sReason = null;
  let aTest = null;
  let sTestPath = null;
  let sTestUnitId = null;
  if( aRef.bMisplaced ){ sReason = "misplaced";}
  else if( !aRef.bWell ){ sReason = "malformed";}
  if( sReason === null && !bUnitTarget && aRef.sTarget.includes( "#" )){
    sReason = "malformed test-unit target";
  }
  let aTestUnit = null;
  if( sReason === null && vsStableTarget !== null ){
    const vaFound = aModel.vaTestParsed.flatMap(( aEntry ) => (
      aEntry.vaCall.filter(( aCall ) => aCall.sKind === "test"
        && aCall.sUnitId === vsStableTarget[ 1 ] )
        .map(( aCall ) => ({ aTest: aEntry, aCall }))
    ));
    if( vaFound.length !== 1 ){
      sReason = vaFound.length === 0
        ? "no test unit has that id" : "test unit id is ambiguous";
    }
    else{
      aTestUnit = vaFound[ 0 ];
      const sPrefixKind = vsStableTarget[ 1 ].startsWith( "ut-" )
        ? "unit" : vsStableTarget[ 1 ].startsWith( "it-" )
          ? "integration" : null;
      if( sPrefixKind !== null
        && aTestUnit.aCall.sTestKind !== sPrefixKind
      ){
        sReason = "test-unit identity kind does not match its marker";
        aTestUnit = null;
      }
    }
  }
  else if( sReason === null && vsLegacyTarget !== null ){
    const aLegacyTest = aModel.vaTestParsed.find(( aEntry ) => (
      aEntry.sPath === vsLegacyTarget[ 1 ]
    ));
    const vaFound = ( aLegacyTest?.vaCall || [])
      .filter(( aCall ) => aCall.sKind === "test"
        && aCall.sLegacyUnitId === vsLegacyTarget[ 2 ] );
    if( vaFound.length !== 1 ){
      sReason = vaFound.length === 0
        ? "no test unit has that legacy id" : "test unit id is ambiguous";
    }
    else{ aTestUnit = { aTest: aLegacyTest, aCall: vaFound[ 0 ] };}
  }
  else if( sReason === null ){
    const sPath = aRef.sTarget;
    aTest = aModel.vaTestParsed.find(( aEntry ) => aEntry.sPath === sPath );
    sTestPath = sPath;
    if( !vaTestPath.has( sPath )){ sReason = "no such declared test file";}
  }
  if( sReason === null && bUnitTarget ){
    aTest = aTestUnit.aTest;
    sTestPath = aTest.sPath;
    sTestUnitId = aTestUnit.aCall.sUnitId;
    aRef.sTestKind = aTestUnit.aCall.sTestKind || "unclassified";
    aRef.bLegacyTestUnit = vsLegacyTarget !== null
      || vsStableTarget?.[ 1 ].startsWith( "t-" ) === true;
  }
  if( sReason === null ){
    const sPathCode = aRef.sPathCode || aRef.sPath;
    const asImpl = new Set( aModel.vaCodeRef
      .filter(( aImpl ) => aImpl.sReason === null
        && ( aImpl.sPathCode || aImpl.sPath ) === sPathCode
        && aImpl.nSourceStartLine < aRef.nSourceEndLine
        && aImpl.nSourceEndLine > aRef.nSourceStartLine )
      .map(( aImpl ) => aImpl.sId ));
    let vaProof;
    if( !bUnitTarget ){
      vaProof = aTest.vaLink.filter(( aLink ) => aLink.sReason === null );
    }
    else {
      vaProof = [ aTestUnit.aCall ].flatMap(( aCall ) => aTest.vaLink
        .filter(( aLink ) => aLink.sReason === null
          && aLink.nRegionStart < aCall.nEnd
          && aLink.nRegionEnd > aCall.nStart )
        .map(( aLink ) => aLink.aStmt ));
    }
    if( !vaProof.some(( aStmt ) => asImpl.has( aStmt.sId )) ){
      sReason = !bUnitTarget
        ? "test proves no statement implemented in this region"
        : "named test unit proves no statement implemented in this region";
    }
    else if( bUnitTarget && aRef.bFileWide
      && Array.from( asImpl ).some(( sId ) => !vaProof.some(( aStmt ) => (
        aStmt.sId === sId
      )))
    ){
      sReason = "named test unit does not prove every statement implemented by this file";
    }
    aRef.bLegacyTestFile = !bUnitTarget;
  }
  return { ...aRef, sReason, sId: null, sTestPath, sTestUnitId };
};

// @implements s-bw4530
// @implements s-271vlg
// @implements s-tghouh
// @implements s-5i9gec
// #im-b9ea5d4c
// @tested-by #ut-e4e2wq
// @tested-by #ut-zjd1p3
// @tested-by #it-23tlbh
// @tested-by #it-jzl074
// @tested-by #it-xcwnkh
// @tested-by #it-9jwv28
// @tested-by #it-1fmsk6
// @tested-by #it-3vd6vr
// @tested-by #it-iw4p0w
const fvaCodeReferenceResolved = ( aModel ) => {
  const vaTestPath = new Set( aModel.vaTestParsed.map(( aTest ) => aTest.sPath ));
  const aResolvedForRef = new Map();
  const vaRef = aModel.vaCode.flatMap(( aFile ) => (
    aModel.aParseCache === undefined
      ? fvaCodeReferenceForFile( aFile )
      : aModel.aParseCache.fxParse(
        "code", aFile, ( aInput ) => fvaCodeReferenceForFile({
          ...aInput,
          bSide: aFile.bSide,
          sPathSidecar: aFile.sPathSidecar,
          vaOverlayDirective: aFile.vaOverlayDirective,
          vnLineMap: aFile.vnLineMap
        })
      )
  ));
  aModel.vaCodeRef = vaRef.filter(( aRef ) => aRef.sKind === "implements" )
    .map(( aRef ) => {
      const aResolved = faResolvedForCodeRef( aModel, aRef );
      aResolvedForRef.set( aRef, aResolved );
      return aResolved;
    });
  const vaResolved = vaRef.map(( aRef ) => {
    if( aRef.sKind === "implements" ){
      return aResolvedForRef.get( aRef );
    }
// @implements s-4hsltb
// @implements s-x8xwmn
// #im-a5baa815
// @tested-by #it-ovl6oa
// @tested-by #ut-avtzj3
    if( aRef.sKind === "tested-by" ){
      return faResolvedForTestedByRef( aModel, aRef, vaTestPath );
    }
// @implements s-bqioq5
// #im-5bc59012
// @tested-by #ut-b3v745
    const vsId = aRef.sTarget.match( /^([a-z]-[a-z0-9]{6})$/ );
    const vsStamped = ( aRef.sTarget + "@" + aRef.sStamp ).match(
      /^([a-z]-[a-z0-9]{6})@([0-9a-f]{7})$/
    );
    let sReason = null;
    let aLine = null;
    if( aRef.bMisplaced ){ sReason = "misplaced";}
    else if( !aRef.bWell ){ sReason = "malformed";}
    else{
      const sId = vsId === null ? null : vsId[ 1 ];
      const aFound = sId === null ? null : faLineForId( aModel, sId );
      if( vsId === null ){ sReason = "malformed";}
      else if( aFound.cPlace !== 1 ){ sReason = "statement id does not resolve uniquely";}
      else {
        aLine = aFound.aLine;
        const sExpectedType = aRef.sKind === "implements" ? "s" : "i";
        if( aLine.sType !== sExpectedType ){
          sReason = "names a line of type " + fsTypeLine( aLine.sType );
        }
        else if( sExpectedType === "i" && vsStamped === null ){
          sReason = "malformed";
        }
        else if( sExpectedType === "s" && aRef.sStamp !== ""
          && !fbLegacySpecificationLinkHashes()){
          sReason = "hash-qualified specification reference is no longer supported";
        }
        else if( aRef.sStamp !== "" && aLine.sHash !== aRef.sStamp ){
          sReason = "stale hash";
        }
      }
    }
    return { ...aRef, sReason, sId: aLine === null ? null : aLine.sId };
  });
// @implements s-0n3sm5
// @implements s-k3nucf
// @implements s-sy7274
// @implements s-w4wun2
// #im-1cf3a4b7
// @tested-by #it-u3h6uq
// @tested-by #it-5jqrjz
// @tested-by #it-bi81d3
// @tested-by #it-r2298f
// @tested-by #it-rjuxmq
// @tested-by #ut-urvq15
  return vaResolved.concat( aModel.vaTestParsed.flatMap(( aTest ) => (
    aTest.vaImplements.concat( aTest.vaRefMisplaced )
  )));
};

// @implements s-dkjdl0
// #im-5cca855e
// @tested-by #it-fxm9f7
// @tested-by #ut-urtj3p
const ftCommentsForCiter = ( aFile ) => {
  const aLanguage = faLanguageForPath( aFile.sPath, aFile.sText );
  return aLanguage === null ? [ [], [] ] : aLanguage.ftComments( aFile );
};

// @implements s-aw5cvb
// @implements s-5un01z
// #im-bf176681
// @tested-by #it-rf1p53
// @tested-by #it-co7hbp
// @tested-by #it-8d97xl
// @tested-by #it-slw7gw
// @tested-by #ut-nrcpa4
const faFollowsAt = ( aFile, vnLineStart, nComment, bBlock ) => {
  const nLine = fnLineAt( vnLineStart, nComment );
  const sLine = aFile.sText.slice(
    vnLineStart[ nLine ], vnLineStart[ nLine + 1 ] - 1
  );
  const aLanguage = faLanguageForPath( aFile.sPath, aFile.sText );
  const sDirective = aLanguage !== null
    && typeof aLanguage.fsDirectiveLine === "function"
    ? aLanguage.fsDirectiveLine( sLine, nComment - vnLineStart[ nLine ])
    : sLine;
  const sAfterRaw = sDirective.slice( nComment - vnLineStart[ nLine ] + 2 );
  const nClose = bBlock ? sAfterRaw.indexOf( "*/" ) : -1;
  const sAfter = nClose < 0 ? sAfterRaw : sAfterRaw.slice( 0, nClose );
  if( !reFollowsText.test( sAfter )){ return null;}
  const vsWell = sDirective.match( bBlock ? reFollowsBlock : reFollowsLine );
  const vsLoose = sAfter.match( reFollowsLoose );
  return {
    sPath: fsPosix( aFile.sPath ),
    nLine: nLine + 1,
    sText: sLine.trim(),
    bWell: vsWell !== null,
    sId: vsLoose === null ? "" : vsLoose[ 1 ],
    sHash: vsLoose === null ? "" : vsLoose[ 2 ]
  };
};

// @implements s-aw5cvb
// @implements s-z28ucn
// #im-4f553405
// @tested-by #ut-7pvqge
const fvaFollowsForFile = ( aFile ) => aFile.bSide
  ? fvaSidecarLine( aFile )
    .filter(( aLine ) => aLine.sKind === "follows" )
    .map(( aLine ) => ({
      sPath: aLine.sPath,
      nLine: aLine.nLine,
      sText: aLine.sText,
      bWell: aLine.bWell,
      sId: aLine.sTarget,
      sHash: aLine.sStamp
    }))
  : ( faLanguageForPath( aFile.sPath, aFile.sText ) || { fvaFollows: () => [] })
    .fvaFollows( aFile );

// @implements s-aw5cvb
// @implements s-z28ucn
// #im-aa8bc416
// @tested-by #ut-yu0mms
const fvaFollowsForScript = ( aFile ) => {
  const vnLineStart = fvnLineStart( aFile.sText.split( "\n" ));
  const [ vnLine, vnBlock ] = ftCommentsForCiter( aFile );
  return vnLine
    .map(( n ) => faFollowsAt( aFile, vnLineStart, n, false ))
    .concat( vnBlock.map(( n ) => faFollowsAt( aFile, vnLineStart, n, true )))
    .filter( Boolean )
    .sort(( aA, aB ) => aA.nLine - aB.nLine );
};

// @implements s-rh750h
// @implements s-3fzgrr
// @implements s-k9xdwy
// @implements s-p54hx2
// #im-c09c3b8f
// @tested-by #it-tybit5
// @tested-by #ut-lrzlmu
const maLanguage = faReaders({
  fsNormal,
  fsCodeNormal,
  fvnLineStart,
  fnLineAt,
  fsPosix,
  fvaMisplacedForFile,
  ftCommentAt,
  reImplementsText, reImplementsLine, reImplementsLoose,
  reTestedByText, reTestedByLine, reTestedByLoose,
  reChecksText, reChecksLine, reChecksLoose,
  fvaCallForRe,
  fvaFollowsForCommentReader: ( aFile ) => fvaFollowsForScript( aFile )
});

// @implements s-3fzgrr
// #im-474dd945
// @tested-by #ut-hp3oum
// @tested-by #it-tybit5
const faLanguageForPath = ( sPath, sText = "" ) => Array.from( maLanguage.values() )
  .find(( aLanguage ) => (
    typeof aLanguage.fbCanReadPath === "function"
      ? aLanguage.fbCanReadPath( sPath, sText )
      : aLanguage.vsExtension.some(( sExt ) => sPath.endsWith( sExt ))
  )) || null;

// @implements s-3oxidy
// @implements s-te9wza
// @implements s-0abyvp
// #im-e0a40ba9
// @tested-by #it-co7hbp
// @tested-by #it-gzmspd
// @tested-by #it-xjngq2
// @tested-by #it-k0wnno
// @tested-by #it-ck5b46
// @tested-by #it-gm843l
// @tested-by #it-lmsxuc
// @tested-by #ut-vpf3ef
const fbTestPathForLanguage = ( aLanguage, sPath ) => (
  typeof aLanguage.fbIsTestPath === "function"
    ? aLanguage.fbIsTestPath( sPath )
    : new RegExp( "\\.test\\.(?:" + ( aLanguage.vsTestSuffix || []).join( "|" ) + ")$" )
      .test( sPath )
);

// @implements s-b05h80
// @implements s-j8ahje
// @implements s-ewt3rr
// @implements s-dohidn
// @tested-by #it-rf1p53
// @tested-by #ut-gchild
// @tested-by #ut-u9enhk
// #im-7d802f56
const faFollowsResolved = ( aModel, aFollows ) => {
  const aFound = aFollows.bWell
    ? faLineForId( aModel, aFollows.sId )
    : { aLine: null, cPlace: 0, sIdRetyped: null, aNamed: null };
  const sReasonFound = aFollows.bWell
    ? fsReasonForFound( aFound, "no such guidance", "duplicate id" )
    : "malformed";
  const sReason = sReasonFound === null && aFound.aLine.sType !== "g"
    ? "names a line of type " + fsTypeLine( aFound.aLine.sType )
    : sReasonFound;
  const aLine = sReason === null ? aFound.aLine : null;
  return {
    ...aFollows,
    sReason,
    aLine,
    sPathNamed: aFound.aNamed === null ? null : aFound.aNamed.sPath,
    bStale: aLine !== null && aLine.sHash !== aFollows.sHash,
    bIdAbsent: aFollows.bWell && !aModel.avaMarkerForId.has( aFollows.sId )
  };
};

// @implements s-3k6zj0
// @implements s-a1ownx
// #im-8196ca75
// @tested-by #it-93ufpm
// @tested-by #it-n4gabt
// @tested-by #ut-2t9ukz
const fasMarkerSatisfiedOwn = ( aModel, aLines ) => new Set(
  fvaLineWell( aModel )
    .filter(( aMarker ) => aMarker.vsReasonAttr.length === 0 )
    .filter(( aMarker ) => aMarker.sType === "p" || aMarker.sType === "g" )
    .filter(( aMarker ) => !aLines.vaTarget.some(( aTarget ) => (
      aTarget.aMarker === aMarker && aTarget.sReason !== null
    )))
    .concat(
      aLines.vaDefinition
        .filter(( aEntry ) => aEntry.bValid )
        .map(( aEntry ) => aEntry.aMarker ),
      aLines.vaCheck
        .filter(( aEntry ) => aEntry.sStatus === "passed" )
        .map(( aEntry ) => aEntry.aMarker )
    )
);

// @implements s-a6m648
// @implements s-4w8ezi
// @implements s-l3t1bu
// #im-891f1605
// @tested-by #ut-84p8og
// @tested-by #ut-d7vib1
const fvaNoUnitCoverage = ( aModel, aLines ) => aLines.vaImplements.filter(( aImpl ) => {
  const sPathCode = aImpl.sPathCode || aImpl.sPath;
  return !aLines.vaTestedBy.some(( aRef ) => {
    if( aRef.bLegacyTestFile || aRef.sTestUnitId === null
      || ( aRef.sPathCode || aRef.sPath ) !== sPathCode
      || aRef.nSourceStartLine >= aImpl.nSourceEndLine
      || aRef.nSourceEndLine <= aImpl.nSourceStartLine
    ){ return false;}
    const aTest = aModel.vaTestParsed.find(( aEntry ) => (
      aEntry.sPath === aRef.sTestPath
    ));
    return aTest !== undefined && aTest.vaCall.some(( aCall ) => (
      aCall.sUnitId === aRef.sTestUnitId
      && aCall.sTestKind === "unit"
      && aCall.vaStmt.some(( aStmt ) => aStmt.sId === aImpl.sId )
    ));
  });
});

// @implements s-6rxsc2
// @implements s-qsqazd
// @implements s-8efsh0
// @implements s-f8d5fw
// @implements s-efynm1
// @implements s-zujel9
// @implements s-ndiby3
// @implements s-xx7u73
// @implements s-3jeh04
// @implements s-28bef2
// @implements s-v7zzs5
// @implements s-licdno
// #im-872a5624
// @tested-by #it-rrpzd3
// @tested-by #it-3ghz0u
// @tested-by #it-tb1ht8
// @tested-by #it-rqraxm
// @tested-by #ut-3626e8
const fvaTestIdentityBad = ( aModel ) => {
  const vaBad = [];
  const vaAllMarker = [];
  aModel.vaTestParsed.forEach(( aTest ) => {
    if( aTest.sSideProblem !== null ){
      vaBad.push({ sPath: aTest.sPathSidecar || aTest.sPath, nLine: 1,
        sProblem: "invalid test identity sidecar: " + aTest.sSideProblem });
    }
    const vaCall = aTest.vaCall.filter(( aCall ) => aCall.sKind === "test" );
    aTest.vaTestIdentity.forEach(( aMarker ) => {
      const aCall = vaCall.find(( aEntry ) => fvaIdentityForCall(
        aTest, aEntry
      ).includes( aMarker ));
      vaAllMarker.push({ ...aMarker, sPath: aTest.sPath });
      if( !aMarker.bWell ){
        vaBad.push({ sPath: aTest.sPath, nLine: aMarker.nLine,
          sProblem: "malformed test identity marker " + aMarker.sText });
      }
      if( aCall === undefined ){
        vaBad.push({ sPath: aTest.sPath, nLine: aMarker.nLine,
          sProblem: "test identity marker is not on a test declaration line" });
      }
    });
    vaCall.forEach(( aCall ) => {
      if( aCall.vaIdentity.length !== 1 || aCall.sUnitId === null ){
        vaBad.push({
          sPath: aTest.sPath, nLine: aCall.nFirstLine,
          sProblem: aCall.vaIdentity.length === 0
            ? "test unit has no identity marker"
            : "test unit must have exactly one valid identity marker"
        });
      }
      else if( aCall.sTestKind === "unclassified" ){
        vaBad.push({
          sPath: aTest.sPath, nLine: aCall.nFirstLine,
          sProblem: `legacy test identity #${aCall.sUnitId} requires human kind classification`
        });
      }
    });
  });
  const maId = new Map();
  vaAllMarker.filter(( aMarker ) => aMarker.bWell).forEach(( aMarker ) => {
      const sBody = aMarker.sId.replace( /^(?:ut|it|t)-/, "" );
    const vaSeen = maId.get( sBody ) || [];
    vaSeen.push( aMarker );
    maId.set( sBody, vaSeen );
  });
  maId.forEach(( vaSeen, sId ) => {
    if( vaSeen.length < 2 ){ return;}
    vaSeen.forEach(( aMarker ) => vaBad.push({
      sPath: aMarker.sPath, nLine: aMarker.nLine,
      sProblem: "duplicate test identity body " + sId
    }));
  });
  const vaImplementation = ( aModel.aLines?.vaImplements || []).filter(( aRef ) => (
    aRef.sReason === null
      && Number.isInteger( aRef.nSourceStartLine )
      && Number.isInteger( aRef.nSourceEndLine )
  ));
  const vaTestedBy = ( aModel.aLines?.vaTestedBy || []).filter(( aRef ) => (
    aRef.sReason === null
      && aRef.sTestUnitId && !aRef.bLegacyTestFile && !aRef.bLegacyTestUnit
      && Number.isInteger( aRef.nSourceStartLine )
      && Number.isInteger( aRef.nSourceEndLine )
  ));
  const maProvedIdForUnit = new Map();
  aModel.vaTestParsed.forEach(( aTest ) => {
    aTest.vaCall.filter(( aCall ) => aCall.sKind === "test"
      && aCall.sUnitId !== null ).forEach(( aCall ) => {
      const vsId = new Set(( aTest.vaLink || [])
        .filter(( aLink ) => aLink.sReason === null
          && aLink.nRegionStart < aCall.nEnd
          && aLink.nRegionEnd > aCall.nStart )
        .map(( aLink ) => aLink.aStmt?.sId )
        .filter( Boolean ));
      maProvedIdForUnit.set( aCall.sUnitId, vsId );
    });
  });
  const maRegionForUnit = new Map();
  vaTestedBy.forEach(( aRef ) => {
    const sPath = aRef.sPathCode || aRef.sPath;
    const vsProved = maProvedIdForUnit.get( aRef.sTestUnitId ) || new Set();
    vaImplementation.filter(( aImpl ) => (
      ( aImpl.sPathCode || aImpl.sPath ) === sPath
      && aImpl.nSourceStartLine < aRef.nSourceEndLine
      && aImpl.nSourceEndLine > aRef.nSourceStartLine
      && vsProved.has( aImpl.sId )
    )).forEach(( aImpl ) => {
      const sKey = aImpl.sImplementationId || JSON.stringify([
        sPath, aImpl.nSourceStartLine, aImpl.nSourceEndLine
      ]);
      const maRegion = maRegionForUnit.get( aRef.sTestUnitId ) || new Map();
      maRegion.set( sKey, {
        sPath, nStart: aImpl.nSourceStartLine,
        nEnd: aImpl.nSourceEndLine
      });
      maRegionForUnit.set( aRef.sTestUnitId, maRegion );
    });
  });
  const aModules = faModules( aModel );
  aModel.vaTestParsed.flatMap(( aTest ) => aTest.vaCall
    .filter(( aCall ) => aCall.sKind === "test")
    .map(( aCall ) => ({ ...aCall, sPath: aTest.sPath })))
    .filter(( aCall ) => aCall.sTestKind === "unit")
    .forEach(( aCall ) => {
      const vaRegion = Array.from(
        maRegionForUnit.get( aCall.sUnitId )?.values() || []
      );
      if( vaRegion.length !== 1 ){
        vaBad.push({
          sPath: aCall.sPath,
          nLine: aCall.nFirstLine,
          sProblem: `unit test #${aCall.sUnitId} must name exactly one implementation region; found ${vaRegion.length}`
        });
        return;
      }
      const { sPath, nStart, nEnd } = vaRegion[ 0 ];
      const cModule = ( aModules.modules || []).filter(( aModule ) => (
        ( aModule.implementation_groups || []).some(( aGroup ) => (
          aGroup.path === sPath && aGroup.start_line === nStart
            && aGroup.end_line === nEnd
        ))
      )).length;
      if( cModule !== 1 ){
        vaBad.push({
          sPath: aCall.sPath,
          nLine: aCall.nFirstLine,
          sProblem: `unit test #${aCall.sUnitId} must belong to exactly one module; found ${cModule}`
        });
      }
    });
  return vaBad.sort(( aA, aB ) => (
    aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
  ));
};

// @implements s-z28ucn
// @implements s-8g5yno
// @implements s-mn5and
// @implements s-n1ztut
// @implements s-2vgnq6
// @implements s-4hsltb
// @implements s-tghouh
// #im-0b4d5225
// @tested-by #it-73m8gf
// @tested-by #it-71xn8m
// @tested-by #it-abwy00
// @tested-by #it-54e11h
// @tested-by #it-1fmsk6
// @tested-by #it-jzl074
// @tested-by #it-xcwnkh
// @tested-by #it-9jwv28
// @tested-by #ut-ipc32c
const faLines = ( aModel, aEnv ) => {
  const hasher = new TargetHasher( aModel, aEnv );
  aModel.vaCodeRef = fvaCodeReferenceResolved( aModel );
  const aLines = {
    hasher,
    vaDefinition: fvaDefinitionForModel( aModel ),
    vaTarget: fvaTargetForModel( aModel, aEnv ),
    vaCheck: fvaLineOfType( aModel, "i" ).map(( aMarker ) => (
      faCheckForMarker( aMarker, aEnv.vaRecord, hasher )
    )),
    vaFollows: aEnv.vaGuided
      .flatMap(( aFile ) => (
        aModel.aParseCache === undefined
          ? fvaFollowsForFile( aFile )
          : aModel.aParseCache.fxParse(
            "follows", aFile, ( aInput ) => fvaFollowsForFile({
              ...aInput,
              bSide: aFile.bSide,
              sPathSidecar: aFile.sPathSidecar,
              vaOverlayDirective: aFile.vaOverlayDirective,
              vnLineMap: aFile.vnLineMap
            })
          )
      ))
      .map(( aFollows ) => faFollowsResolved( aModel, aFollows )),
    vaCodeRef: []
  };
  aLines.vaCodeRef = aModel.vaCodeRef;
  aLines.vaImplements = aModel.vaCodeRef.filter(( aRef ) => (
    aRef.sKind === "implements" && aRef.sReason === null
  ));
  aLines.vaTestedBy = aModel.vaCodeRef.filter(( aRef ) => (
    aRef.sKind === "tested-by" && aRef.sReason === null
  ));
  aLines.vaChecks = aModel.vaCodeRef.filter(( aRef ) => (
    aRef.sKind === "checks" && aRef.sReason === null
  ));
  aLines.vaCodeRefBad = aModel.vaCodeRef.filter(( aRef ) => (
    aRef.sReason !== null
  ));
  const avaImplementsForId = new Map();
  aLines.vaImplements.forEach(( aRef ) => {
    const vaRef = avaImplementsForId.get( aRef.sId ) || [];
    vaRef.push( aRef );
    avaImplementsForId.set( aRef.sId, vaRef );
  });
  const asImplementedId = new Set( avaImplementsForId.keys());
  const asTestedByPath = new Set(
    aLines.vaTestedBy.map(( aRef ) => aRef.sPathCode || aRef.sPath )
  );
  const asCheckedId = new Set( aLines.vaChecks.map(( aRef ) => aRef.sId ));
  const asMarkerRoot = fasMarkerRoot( aModel.aRootRefs );
  aLines.vaNoImplementation = fvaLineOfType( aModel, "s" ).filter(( aStmt ) => (
    !asMarkerRoot.has( aStmt )
    && !asImplementedId.has( aStmt.sId )
  ));
  aLines.vaStatusConflict = fvaLineOfType( aModel, "s" )
    .filter(( aStmt ) => aStmt.bNotImplemented)
    .map(( aStmt ) => ({
      aMarker: aStmt,
      vaRef: avaImplementsForId.get( aStmt.sId ) || []
    }))
    .filter(( aEntry ) => aEntry.vaRef.length > 0);
  aLines.vaNoTestedBy = aModel.vaCode.filter(( aFile ) => (
    !asTestedByPath.has( fsPosix( aFile.sPath ))
  ));
  aLines.vaLegacyTestedBy = aLines.vaTestedBy.filter(( aRef ) => (
    aRef.bLegacyTestFile
  ));
  aLines.vaNoTestUnit = fvaNoUnitCoverage( aModel, aLines );
  aLines.vaNoChecks = fvaLineOfType( aModel, "i" ).filter(( aCheck ) => (
    !asCheckedId.has( aCheck.sId )
  ));
  return {
    ...aLines, asMarkerSatisfiedOwn: fasMarkerSatisfiedOwn( aModel, aLines )
  };
};

// @implements s-u2lhta
// #im-ccb7ee05
// @tested-by #ut-5ty0oh
const faIncomplete = ( sPath, nLine, sWhat ) => ({
  sPath, nLine, sLine: sPath + ":" + nLine + "  " + sWhat
});

// @implements s-ns2gme
// @implements s-8usccv
// @implements s-u2lhta
// @implements s-l9g0ah
// #im-727acc63
// @tested-by #it-brbxfb
// @tested-by #it-fsbn7r
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-vi6hip
const fvaUnprovingForSpec = ( aModel, aSpec ) => aModel.vaCallTest
  .filter(( aCall ) => aCall.asOwner.has( aSpec.sPath ))
  .filter(( aCall ) => !aCall.vaStmtCounted.some(( aStmt ) => (
    aStmt.sPath === aSpec.sPath
  )))
  .map(( aCall ) => faIncomplete(
    aCall.sPath, aCall.nLine + 1, "proves nothing: " + aCall.sName
  ));

// @implements s-u2lhta
// #im-b97371a4
// @tested-by #ut-srkkqm
const fvaIncompleteForSpec = ( aModel, aSpec ) => (
  aSpec.vaUnmarked
    .map(( aEntry ) => faIncomplete(
      aEntry.sPath, aEntry.nLine, "unmarked: " + aEntry.sWords
    ))
    .concat( fvaPlaceholderForMarker( aSpec.vaMarker ).map(( aMarker ) => (
      faIncomplete(
        aMarker.sPath, aMarker.nLine, "placeholder: " + fsWords( aMarker.sText )
    ))))
    .concat( fvaUnprovingForSpec( aModel, aSpec ))
);

// @implements s-ar1i87
// #im-776efd00
// @tested-by #it-yhdny5
// @tested-by #ut-mwiyvs
const fvaPlaceholderForMarker = ( vaMarker ) => vaMarker.filter(( aMarker ) => (
  aMarker.bPlaceholder && !aMarker.bMalformed
));

// @implements s-wakfil
// @implements s-3vhy40
// @implements s-y462l3
// @implements s-v20yz5
// #im-2a337390
// @tested-by #it-wt9ns0
// @tested-by #it-pxa8dt
// @tested-by #ut-vr2ok3
const faRefParsed = ( sRef ) => {
  const vsId = sRef.match( reRefId );
  if( vsId !== null ){
    return {
      sRef,
      sId: vsId[ 1 ],
      sStamp: vsId[ 2 ] || null,
      sLabel: null,
      sType: vsId[ 1 ][ 0 ]
    };
  }
  const vsLabel = sRef.match( reRefLabel );
  return vsLabel === null
    ? null
    : {
      sRef, sId: null, sStamp: null, sLabel: vsLabel[ 2 ], sType: vsLabel[ 1 ]
    };
};

const fsKeyLabel = ( sPath, sType, sLabel ) => (
  sPath + "\n" + sType + "-" + sLabel
);

// @implements s-wakfil
// @implements s-y462l3
// @implements s-gq9hu3
// #im-7f434e38
// @tested-by #ut-v59yg6
// @tested-by #it-wt9ns0
// @tested-by #it-ptykpo
// @tested-by #it-yhaewn
const favaMarkerForLabel = ( vaMarker ) => favxGrouped(
  vaMarker.filter(( aMarker ) => (
    aMarker.bPlaceholder && !aMarker.bMalformed && aMarker.sLabel !== ""
  )),
  ( aMarker ) => fsKeyLabel( aMarker.sPath, aMarker.sType, aMarker.sLabel ),
  ( aMarker ) => aMarker
);

// @implements s-wakfil
// @implements s-3vhy40
// @implements s-y462l3
// @implements s-v20yz5
// @implements s-gq9hu3
// #im-727af81b
// @tested-by #it-wt9ns0
// @tested-by #it-ptykpo
// @tested-by #it-pxa8dt
// @tested-by #it-yhaewn
// @tested-by #ut-1t7inp
const faTargetForLabel = ( aRef, aMarker, aCtx ) => {
  const vaTarget = aCtx.avaMarkerForLabel.get(
    fsKeyLabel( aMarker.sPath, aRef.sType, aRef.sLabel )
  ) || [];
  return {
    aTarget: vaTarget.length === 1 ? vaTarget[ 0 ] : null,
    sIdRetyped: null,
    sReason: vaTarget.length === 0
      ? "names a label marked nowhere"
      : vaTarget.length > 1 ? "names a label marked twice" : null
  };
};

// @implements s-v20yz5
// @implements s-2e7f59
// @implements s-7a11b1
// #im-bc9eeb03
// @tested-by #ut-8il33p
const faTargetForRefId = ( aRef, aCtx ) => {
  const aFound = faLineForId( aCtx, aRef.sId );
  return {
    aTarget: aFound.aLine,
    sIdRetyped: aFound.sIdRetyped,
    sReason: fsReasonForFound(
      aFound, "names an id marked nowhere", "names an id marked twice"
    )
  };
};

// @implements s-je03s2
// @implements s-6or7az
// @implements s-3b2fc6
// @implements s-9b6a12
// @implements s-bdf164
// @implements s-4f3e10
// #im-183cda12
// @tested-by #it-93ufpm
// @tested-by #it-rolihq
// @tested-by #it-ptykpo
// @tested-by #ut-cjm5ug
const faTargetForRef = ( aRef, aMarker, aCtx ) => {
  const aFound = aRef.sId === null
    ? faTargetForLabel( aRef, aMarker, aCtx )
    : faTargetForRefId( aRef, aCtx );
  if( aFound.aTarget === null ){
    return aFound;
  }
  if( aFound.aTarget.sType === "s" && aRef.sStamp !== null
    && !fbLegacySpecificationLinkHashes()){
    return {
      ...aFound,
      aTarget: null,
      sReason: "hash-qualified specification reference is no longer supported"
    };
  }
  if( sTypeRoot.includes( aFound.aTarget.sType )){ return aFound;}
  return {
    aTarget: null,
    sIdRetyped: null,
    sReason: "names a line of type " + fsTypeLine( aFound.aTarget.sType )
  };
};

// @implements s-6or7az
// @implements s-l2muht
// #im-af4a3656
// @tested-by #it-bl91kn
// @tested-by #it-ptykpo
// @tested-by #ut-1fgzjl
const sArch = "arch";
const fsReasonForForm = ( vsEntry ) => {
  if( vsEntry.filter(( sEntry ) => sEntry === sArch ).length > 1 ){
    return "arch written twice";
  }
  return vsEntry.every(( sEntry ) => (
    sEntry === sArch || faRefParsed( sEntry ) !== null
  ))
    ? null
    : "not a root list";
};

// @implements s-6or7az
// #im-d4c944d6
// @tested-by #ut-jck875
const fsReasonForRefs = ( vaRef, aMarker ) => {
  const aRefBad = vaRef.find(( aRef ) => aRef.sReason !== null );
  if( aRefBad !== undefined ){ return aRefBad.sReason;}
  if( vaRef.some(( aRef ) => aRef.aTarget === aMarker )){
    return "names its own statement";
  }
  const cTarget = new Set( vaRef.map(( aRef ) => aRef.aTarget )).size;
  return cTarget < vaRef.length ? "names the same statement twice" : null;
};

const fsReasonRetypedForRefs = ( vaRef ) => {
  const aRef = vaRef.find(( aRefT ) => aRefT.sIdRetyped !== null );
  return aRef === undefined
    ? null
    : "names " + aRef.sId + ", " + fsReasonRetyped( aRef.sIdRetyped );
};

// @implements s-kgnjaq
// @implements s-je03s2
// @implements s-cp0cte
// #im-807a5fbc
// @tested-by #it-93ufpm
// @tested-by #it-rolihq
// @tested-by #it-dkoggn
// @tested-by #it-rwnyd2
// @tested-by #ut-hsnyfd
const faListForMarker = ( aMarker, aCtx ) => {
  const vsEntry = aMarker.sList.split( "," );
  const nArch = vsEntry.indexOf( sArch );
  const aList = {
    aMarker,
    bArch: nArch >= 0,
    nArch,
    vaRef: [],
    sReason: null,
    sReasonBase: null,
    bIdAbsent: false
  };
  if( aMarker.sType === "p" ){
    const sReason = "root list on a line of type " + fsTypeLine( "p" );
    return { ...aList, bArch: false, sReason, sReasonBase: sReason };
  }
  const sReasonForm = fsReasonForForm( vsEntry );
  if( sReasonForm !== null ){
    return { ...aList, sReason: sReasonForm, sReasonBase: sReasonForm };
  }
  const vsRef = vsEntry.filter(( sEntry ) => sEntry !== sArch );
  const vaRef = vsRef.map( faRefParsed ).map(( aRef ) => ({
    ...aRef, ...faTargetForRef( aRef, aMarker, aCtx )
  }));
  const sReasonBase = fsReasonForRefs(
    vaRef.filter(( aRef ) => aRef.sIdRetyped === null ), aMarker
  );
  return {
    ...aList,
    vaRef,
    sReasonBase,
    sReason: sReasonBase || fsReasonRetypedForRefs( vaRef ),
    bIdAbsent: vaRef.some(( aRef ) => (
      aRef.sId !== null && !aCtx.avaMarkerForId.has( aRef.sId )
    ))
  };
};

// @implements s-6or7az
// @implements s-bbaxpr
// #im-d518d71a
// @tested-by #it-ptykpo
// @tested-by #it-9rreph
// @tested-by #ut-q1gyef
const sReasonCycleList = "leads back to itself through its roots";
const sReasonCycleInclusion = "lies on a cycle of root references";
const sReasonInclusionForm = "not in the form {s-xxxxxx}";

const favaNextForRefs = ( vaList, vaInclusion ) => {
  const avaNext = new Map();
  const fAdd = ( aFrom, aTo ) => {
    let vaNext = avaNext.get( aFrom );
    if( vaNext === undefined ){
      vaNext = [];
      avaNext.set( aFrom, vaNext );
    }
    vaNext.push( aTo );
  };
  vaList
    .filter(( aList ) => aList.sReason === null )
    .forEach(( aList ) => aList.vaRef.forEach(( aRef ) => (
      fAdd( aList.aMarker, aRef.aTarget )
    )));
  vaInclusion
    .filter(( aIncl ) => aIncl.sReason === null )
    .forEach(( aIncl ) => fAdd( aIncl.aMarker, aIncl.aTarget ));
  return avaNext;
};

const faCycleIndexForGraph = ( avaNext ) => {
  const asNode = new Set( avaNext.keys());
  avaNext.forEach(( vaNext ) => vaNext.forEach(( aTo ) => asNode.add( aTo )));
  const asSeen = new Set();
  const vaFinish = [];
  asNode.forEach(( aStart ) => {
    if( asSeen.has( aStart )){ return;}
    asSeen.add( aStart );
    const vaStack = [{ aNode: aStart, nNext: 0 }];
    while( vaStack.length > 0 ){
      const aTop = vaStack[ vaStack.length - 1 ];
      const vaNext = avaNext.get( aTop.aNode ) || [];
      if( aTop.nNext < vaNext.length ){
        const aTo = vaNext[ aTop.nNext++ ];
        if( !asSeen.has( aTo )){
          asSeen.add( aTo );
          vaStack.push({ aNode: aTo, nNext: 0 });
        }
      }
      else{
        vaFinish.push( aTop.aNode );
        vaStack.pop();
      }
    }
  });

  const avaPrevious = new Map();
  asNode.forEach(( aNode ) => avaPrevious.set( aNode, [] ));
  avaNext.forEach(( vaNext, aFrom ) => vaNext.forEach(( aTo ) => {
    avaPrevious.get( aTo ).push( aFrom );
  }));
  const aComponentForNode = new Map();
  const vaComponentSize = [];
  for( let n = vaFinish.length - 1; n >= 0; n-- ){
    const aStart = vaFinish[ n ];
    if( aComponentForNode.has( aStart )){ continue;}
    const nComponent = vaComponentSize.length;
    let cNode = 0;
    const vaTodo = [ aStart ];
    aComponentForNode.set( aStart, nComponent );
    while( vaTodo.length > 0 ){
      const aNode = vaTodo.pop();
      cNode++;
      ( avaPrevious.get( aNode ) || []).forEach(( aPrevious ) => {
        if( !aComponentForNode.has( aPrevious )){
          aComponentForNode.set( aPrevious, nComponent );
          vaTodo.push( aPrevious );
        }
      });
    }
    vaComponentSize.push( cNode );
  }
  const asCycleNode = new Set();
  aComponentForNode.forEach(( nComponent, aNode ) => {
    if( vaComponentSize[ nComponent ] > 1
      || ( avaNext.get( aNode ) || []).includes( aNode )
    ){
      asCycleNode.add( aNode );
    }
  });
  return { aComponentForNode, asCycleNode };
};

// @implements s-6or7az
// @implements s-bbaxpr
// #im-e11bab41
// @tested-by #it-ptykpo
// @tested-by #it-9rreph
// @tested-by #ut-n08ew2
const faRootRefsCycleMarked = ( vaList, vaInclusion ) => {
  const avaNext = favaNextForRefs( vaList, vaInclusion );
  const aCycles = faCycleIndexForGraph( avaNext );
  return {
    vaList: vaList.map(( aList ) => (
      aList.sReason === null && aCycles.asCycleNode.has( aList.aMarker )
        ? { ...aList, sReason: sReasonCycleList, sReasonBase: sReasonCycleList }
        : aList
    )),
    vaInclusion: vaInclusion.map(( aIncl ) => (
      aIncl.sReason === null
        && aCycles.asCycleNode.has( aIncl.aMarker )
        && aCycles.aComponentForNode.get( aIncl.aMarker )
          === aCycles.aComponentForNode.get( aIncl.aTarget )
        ? { ...aIncl, aTarget: null, sReason: sReasonCycleInclusion }
        : aIncl
    ))
  };
};

const fsReasonForInclusion = ( aFound, aMarker, asTargetList ) => {
  if( aFound.sReason !== null ){ return aFound.sReason;}
  if( aFound.aTarget === aMarker ){ return "names its own statement";}
  return asTargetList.has( aFound.aTarget )
    ? "names a line its root list also names"
    : null;
};

// @implements s-13qcjo
// @implements s-bbaxpr
// @implements s-ixasv4
// @implements s-ickx1f
// #im-a65a5dac
// @tested-by #it-drbjys
// @tested-by #it-pxa8dt
// @tested-by #it-9rreph
// @tested-by #ut-0xkkmk
const faInclusionResolved = ( aIncl, aMarker, aCtx, asTargetList ) => {
  const aFound = aIncl.aRef === null
    ? { aTarget: null, sReason: sReasonInclusionForm }
    : faTargetForRef( aIncl.aRef, aMarker, aCtx );
  const sReason = fsReasonForInclusion( aFound, aMarker, asTargetList );
  return {
    ...aIncl,
    aMarker,
    aTarget: sReason === null ? aFound.aTarget : null,
    sReason,
    bIdAbsent: aIncl.aRef !== null && aIncl.aRef.sId !== null
      && !aCtx.avaMarkerForId.has( aIncl.aRef.sId )
  };
};

// @implements s-13qcjo
// #im-0e928f4d
// @tested-by #it-drbjys
// @tested-by #ut-iml4nk
const fvaInclusionForMarker = ( aMarker, aCtx, aList ) => {
  const asTargetList = new Set(( aList === undefined ? [] : aList.vaRef )
    .map(( aRef ) => aRef.aTarget )
    .filter( Boolean ));
  return aMarker.vaInclusion.map(( aIncl ) => (
    faInclusionResolved( aIncl, aMarker, aCtx, asTargetList )
  ));
};

// @implements s-cid631
// @implements s-gymqyq
// @implements s-lkfk0g
// @implements s-ixasv4
// #im-be0e4b25
// @tested-by #it-93ufpm
// @tested-by #it-ae4gs6
// @tested-by #it-ptykpo
// @tested-by #it-drbjys
// @tested-by #it-pxa8dt
// @tested-by #ut-xecqcn
const faRootRefs = ( aModel ) => {
  const aCtx = {
    avaMarkerForId: aModel.avaMarkerForId,
    avaMarkerForBody: aModel.avaMarkerForBody,
    avaMarkerForLabel: favaMarkerForLabel( aModel.vaMarker )
  };
  const vaMarkerWell = aModel.vaMarker.filter(( aMarker ) => (
    !aMarker.bMalformed
  ));
  const vaList = vaMarkerWell
    .filter(( aMarker ) => aMarker.sList !== null )
    .map(( aMarker ) => faListForMarker( aMarker, aCtx ));
  const alistForMarker = new Map( vaList.map(( aList ) => [
    aList.aMarker, aList
  ]));
  return faRootRefsCycleMarked( vaList, vaMarkerWell.flatMap(( aMarker ) => (
    fvaInclusionForMarker( aMarker, aCtx, alistForMarker.get( aMarker ))
  )));
};

// @implements s-uet4sd
// @implements s-2xqt09
// #im-078811c7
// @tested-by #ut-cascad
// @tested-by #it-casgad
const fvaObsoleteSpecForModel = ( aModel ) => {
  const asSuperseded = new Set(( aModel.vaSupersession || [])
    .map(( aEntry ) => aEntry.sOld ));
  if( asSuperseded.size === 0 ){ return [];}
  const maParent = new Map();
  const fAddParent = ( aMarker, aParent ) => {
    if( aMarker === null || aParent === null ){ return;}
    const vaParent = maParent.get( aMarker ) || [];
    vaParent.push( aParent );
    maParent.set( aMarker, vaParent );
  };
  ( aModel.aRootRefs.vaList || [])
    .filter(( aList ) => aList.sReason === null )
    .forEach(( aList ) => aList.vaRef.forEach(( aRef ) => (
      fAddParent( aList.aMarker, aRef.aTarget )
    )));
  ( aModel.aRootRefs.vaInclusion || [])
    .filter(( aInclusion ) => aInclusion.sReason === null )
    .forEach(( aInclusion ) => (
      fAddParent( aInclusion.aMarker, aInclusion.aTarget )
    ));
  return aModel.vaMarker
    .filter(( aMarker ) => (
      aMarker.sType === "s" && aMarker.sId !== null && !aMarker.bMalformed
    ))
    .map(( aMarker ) => {
      const vaFound = new Set();
      const asSeen = new Set();
      const vaToVisit = [ aMarker ];
      while( vaToVisit.length > 0 ){
        const aAt = vaToVisit.pop();
        if( asSeen.has( aAt )){ continue;}
        asSeen.add( aAt );
        if( aAt.sType === "m" && asSuperseded.has( aAt.sId )){
          vaFound.add( aAt.sId );
        }
        ( maParent.get( aAt ) || []).forEach(( aParent ) => (
          vaToVisit.push( aParent )
        ));
      }
      return vaFound.size === 0 ? null : {
        sPath: aMarker.sPath,
        nLine: aMarker.nLine,
        sId: aMarker.sId,
        vaSupersededMotive: Array.from( vaFound ).sort()
      };
    })
    .filter( Boolean )
    .sort(( aA, aB ) => (
      aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
    ));
};

// @implements s-cid631
// @implements s-gymqyq
// @implements s-13qcjo
// #im-c77e35fe
// @tested-by #ut-h3idfo
// @tested-by #it-93ufpm
// @tested-by #it-ae4gs6
// @tested-by #it-drbjys
const favaConclusionForRefs = ( vaRefEntry, vaInclusion ) => {
  const avaConclusionForRoot = favxGrouped(
    vaRefEntry
      .map(( aEntry ) => ({
        aTarget: aEntry.aRef.aTarget, aMarker: aEntry.aMarker
      }))
      .concat( vaInclusion.filter(( aIncl ) => aIncl.sReason === null )),
    ( aEntry ) => aEntry.aTarget,
    ( aEntry ) => aEntry.aMarker
  );
  return new Map( Array.from( avaConclusionForRoot, ([ aRoot, vaC ]) => [
    aRoot, Array.from( new Set( vaC ))
  ]));
};

// @implements s-df84cf
// @implements s-2vyccd
// #im-f70df12c
// @tested-by #it-z62p02
// @tested-by #ut-l22qpl
const fasMarkerRoot = ( aRootRefs ) => new Set( favaConclusionForRefs(
  fvaRefEntry( aRootRefs.vaList.filter(( aList ) => aList.sReason === null )),
  aRootRefs.vaInclusion
).keys());

// @implements s-gq9hu3
// #im-ba77dcc1
// @tested-by #it-ptykpo
// @tested-by #ut-36yj9v
const fvaLabelTwice = ( vaMarker ) => (
  Array.from( favaMarkerForLabel( vaMarker ).values())
    .filter(( vaPlace ) => vaPlace.length > 1 )
    .flat()
    .map(( aMarker ) => ({
      sPath: aMarker.sPath,
      nLine: aMarker.nLine,
      sText: aMarker.sToken,
      sReason: "label carried by two placeholders",
      bIdAbsent: false
    }))
);

// @implements s-cn2j53
// @implements s-ickx1f
// @implements s-w8oal2
// @implements s-880seq
// @tested-by #ut-p92khq
// @tested-by #it-ptykpo
// @tested-by #it-9rreph
// #im-a2fd4137
const fvaRootBad = ( aRootRefs, vaMarker ) => (
  aRootRefs.vaList
    .filter(( aList ) => aList.sReason !== null )
    .map(( aList ) => ({
      sPath: aList.aMarker.sPath,
      nLine: aList.aMarker.nLine,
      sText: aList.aMarker.sToken,
      sReason: aList.sReason,
      bIdAbsent: aList.bIdAbsent
    }))
    .concat( aRootRefs.vaInclusion
      .filter(( aIncl ) => aIncl.sReason !== null )
      .map(( aIncl ) => ({
        sPath: aIncl.sPath,
        nLine: aIncl.nLine,
        sText: aIncl.sWritten,
        sReason: aIncl.sReason,
        bIdAbsent: aIncl.bIdAbsent
      })))
    .concat( fvaLabelTwice( vaMarker ))
    .sort(( aA, aB ) => (
      aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
    ))
);

// @implements s-3k6zj0
// @implements s-6p2zp4
// @implements s-gg0pvt
// @implements s-1yuomz
// @implements s-i21z0t
// #im-b4918c33
// @tested-by #it-93ufpm
// @tested-by #it-n4gabt
// @tested-by #it-ae4gs6
// @tested-by #it-rwnyd2
// @tested-by #it-mznspq
// @tested-by #it-drbjys
// @tested-by #ut-8celul
const fabSatisfiedForMarker = ( avaConclusionForRoot, asIdProved, asOwn ) => {
  const abSatisfied = new Map();
  const fbSatisfied = ( aMarker ) => {
    if( !abSatisfied.has( aMarker )){
      const vaConclusion = avaConclusionForRoot.get( aMarker );
      abSatisfied.set( aMarker, (
        ( aMarker.sType === "s" && asIdProved.has( aMarker.sId ))
        || asOwn.has( aMarker )
        || ( vaConclusion !== undefined && vaConclusion.every( fbSatisfied ))
      ));
    }
    return abSatisfied.get( aMarker );
  };
  return fbSatisfied;
};

// @implements s-lkfk0g
// #im-7e12e3fd
// @tested-by #it-ptykpo
// @tested-by #ut-ek3241
const fvaRefEntry = ( vaListValid ) => vaListValid.flatMap(( aList ) => (
  aList.vaRef.map(( aRef ) => ({
    sPath: aList.aMarker.sPath, aMarker: aList.aMarker, aRef
  }))
));

// @implements s-6p2zp4
// @implements s-gg0pvt
// #im-dbe7f9cc
// @tested-by #it-ae4gs6
// @tested-by #it-rwnyd2
// @tested-by #it-drbjys
// @tested-by #ut-2qoqcd
const faRootForMarker = ( aMarker, avaConclusionForRoot, fbSatisfied ) => {
  const vaConclusion = avaConclusionForRoot.get( aMarker ).map((
    aConclusion
  ) => ({ aMarker: aConclusion, bSatisfied: fbSatisfied( aConclusion ) }));
  const cSatisfied = vaConclusion.filter(( aC ) => aC.bSatisfied ).length;
  return {
    sPath: aMarker.sPath,
    aMarker,
    vaConclusion,
    cSatisfied,
    bCovered: cSatisfied === vaConclusion.length
  };
};

// @implements s-jvsu3w
// @implements s-cid631
// @implements s-3k6zj0
// @implements s-kgnjaq
// @implements s-gymqyq
// @implements s-6p2zp4
// @implements s-8haq5h
// @implements s-jie6z5
// @implements s-13qcjo
// @implements s-cp0cte
// @implements s-lqyq1i
// @implements s-irfhbh
// @tested-by #it-93ufpm
// @tested-by #it-n4gabt
// @tested-by #it-3vgho2
// @tested-by #it-dkoggn
// @tested-by #it-2axdi1
// @tested-by #it-ae4gs6
// @tested-by #it-rwnyd2
// @tested-by #it-4xsrvz
// @tested-by #it-drbjys
// @tested-by #it-6yum7p
// @tested-by #ut-1cv493
// #im-e406af26
const faRoots = ( aModel, asIdProved ) => {
  const aRootRefs = aModel.aRootRefs || faRootRefs( aModel );
  const vaList = aRootRefs.vaList;
  const vaListValid = vaList.filter(( aList ) => aList.sReason === null );
  const vaRefEntry = fvaRefEntry( vaListValid );
  const avaConclusionForRoot = favaConclusionForRefs(
    vaRefEntry, aRootRefs.vaInclusion
  );
  const fbSatisfied = fabSatisfiedForMarker(
    avaConclusionForRoot,
    asIdProved,
    aModel.aLines === undefined
      ? new Set()
      : aModel.aLines.asMarkerSatisfiedOwn
  );
  return {
    fbSatisfied,
    alistForMarker: new Map(
      vaList
        .filter(( aList ) => aList.sReasonBase === null )
        .map(( aList ) => [ aList.aMarker, aList ])
    ),
    vaInclusion: aRootRefs.vaInclusion,
    asMarkerRoot: new Set( avaConclusionForRoot.keys()),
    vaRootBad: fvaRootBad( aRootRefs, aModel.vaMarker ),
    vaRoot: aModel.vaMarker
      .filter(( aMarker ) => avaConclusionForRoot.has( aMarker ))
      .map(( aMarker ) => (
        faRootForMarker( aMarker, avaConclusionForRoot, fbSatisfied )
      )),
    vaArch: vaListValid
      .filter(( aList ) => aList.bArch )
      .map(( aList ) => ({
        sPath: aList.aMarker.sPath,
        aMarker: aList.aMarker,
        vsRef: aList.vaRef.map(( aRef ) => aRef.sId || aRef.sRef )
      })),
    vaRederive: vaRefEntry.filter(( aEntry ) => (
      aEntry.aRef.sStamp !== null
      && ( aEntry.aRef.aTarget.sType !== "s"
        || fbLegacySpecificationLinkHashes())
      && aEntry.aRef.sStamp !== aEntry.aRef.aTarget.sHash
    )),
    vaUnstamped: vaRefEntry.filter(( aEntry ) => aEntry.aRef.sStamp === null )
  };
};

// @implements s-6p2zp4
// @implements s-uny6ly
// @implements s-1yuomz
// @implements s-i21z0t
// #im-4aef57b2
// @tested-by #it-ae4gs6
// @tested-by #it-drbjys
// @tested-by #it-mznspq
// @tested-by #ut-w0bh08
const fasIdProved = ( aModel ) => new Set(
  aModel.vaCallTest
    .flatMap(( aCall ) => aCall.vaStmt.map(( aStmt ) => aStmt.sId ))
);

// @implements s-jmslkk
// #im-1d6bc376
// @tested-by #it-u09qph
// @tested-by #ut-s8p1sp
const reRuling = /RULING \((?:CEO|architect)\)/g;
const reRulingWhole = /^RULING \((?:CEO|architect)\)$/;
const reRulingLead = /^[*\s]*/;
const fvaRulingForText = ( sText, nEnd ) => {
  const vtSpan = fvtSpanForText( sText );
  const nLead = sText.match( reRulingLead )[ 0 ].length;
  const tSpanLead = vtSpan.find(( tSpan ) => tSpan[ 0 ] === nLead );
  const sLabelLead = tSpanLead === undefined || tSpanLead[ 1 ] >= nEnd
    ? ""
    : sText.slice( tSpanLead[ 0 ] + tSpanLead[ 2 ], tSpanLead[ 1 ]).trim();
  const vaLead = reRulingWhole.test( sLabelLead )
    ? [{ n: nLead, sLabel: sLabelLead }]
    : [];
  return vaLead.concat( Array.from( sText.matchAll( reRuling ), ( vs ) => ({
    n: vs.index, sLabel: vs[ 0 ]
  })).filter(( aRuling ) => (
    aRuling.n < nEnd && !fbInSpan( vtSpan, aRuling.n )
  ))).map(( aRuling ) => ({ ...aRuling, bOpening: aRuling.n === nLead }));
};

// @implements s-jmslkk
// @implements s-263wnp
// #im-b4227b59
// @tested-by #ut-1q3v0j
const sRulingArch = "RULING (architect)";
const fsRulingForMarker = ( aMarker ) => {
  const vaRuling = fvaRulingForText( aMarker.sText, Infinity );
  if( aMarker.sType !== "m" && vaRuling.length === 0 ){ return null;}
  if( aMarker.sType !== "m" ){
    return vaRuling[ 0 ].bOpening ? "opening" : "mid-line";
  }
  const bArch = ( aMarker.sList || "" ).split( "," ).includes( sArch );
  return !bArch && vaRuling.some(( aRuling ) => (
    aRuling.sLabel === sRulingArch
  )) ? "root list lacks arch" : null;
};

// @implements s-wc98ss
// @implements s-263wnp
// #im-477849cb
// @tested-by #ut-bmae57
const fvaRulingForMarkers = ( aModel ) => fvaLineWell( aModel )
  .map(( aMarker ) => ({ aMarker, sRuling: fsRulingForMarker( aMarker ) }))
  .filter(( aEntry ) => aEntry.sRuling !== null )
  .map(( aEntry ) => ({
    sPath: aEntry.aMarker.sPath,
    nLine: aEntry.aMarker.nLine,
    sWhat: fsIdShown( aEntry.aMarker ) + "  " + aEntry.sRuling
  }));

// @implements s-72fjkw
// #im-c541df54
// @tested-by #ut-ofv3l2
const fvaRulingForBlocks = ( aModel ) => aModel.vaSpecParsed.flatMap((
  aSpec
) => aSpec.vaBlock
  .filter(( aBlock ) => {
    const vnMarker = fvnMarkerForText( aBlock.sText );
    const nEnd = vnMarker.length === 0 ? Infinity : vnMarker[ 0 ];
    return fvaRulingForText( aBlock.sText, nEnd ).length > 0;
  })
  .map(( aBlock ) => ({
    sPath: aSpec.sPath, nLine: aBlock.vnLine[ 0 ] + 1, sWhat: "unmarked"
  })));

// @implements s-wc98ss
// #im-da55a660
// @tested-by #it-u09qph
// @tested-by #ut-631vom
const fvaRulingForModel = ( aModel ) => fvaRulingForMarkers( aModel )
  .concat( fvaRulingForBlocks( aModel ))
  .sort(( aA, aB ) => (
    aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
  ));

// @implements s-erendz
// @implements s-gueyj8
// @implements s-k4mfcb
// @implements s-bmkxya
// #im-c77e90a2
// @tested-by #it-hwfuk6
// @tested-by #it-93ufpm
// @tested-by #it-rf1p53
// @tested-by #it-g64rwx
// @tested-by #it-rolihq
// @tested-by #ut-qh8nox
const faTypeLists = ( aModel, aRoots ) => {
  const aLines = aModel.aLines;
  return {
    vaSupersessionBad: aModel.vaSupersessionBad || [],
    vaObsoleteSpec: aModel.vaObsoleteSpec || [],
    vaDangling: aLines.vaTarget.filter(( aTarget ) => (
      aTarget.bForm && aTarget.sReason !== null
    )),
    vaUnused: aLines.vaDefinition
      .filter(( aEntry ) => aEntry.bForm && aEntry.vaUse.length === 0 )
      .map(( aEntry ) => ({ ...aEntry, sPath: aEntry.aMarker.sPath })),
    vaUnderived: fvaLineOfType( aModel, "m" ).filter(( aMarker ) => (
      !aRoots.asMarkerRoot.has( aMarker )
    )),
    vaRuling: fvaRulingForModel( aModel ),
    vaFollowsBad: aLines.vaFollows
      .filter(( aFollows ) => aFollows.sReason !== null || aFollows.bStale )
      .sort(( aA, aB ) => (
        aA.sPath.localeCompare( aB.sPath ) || aA.nLine - aB.nLine
      )),
    vaUncited: fvaLineOfType( aModel, "g" ).filter(( aMarker ) => (
      !aMarker.bViaPrompt && !aLines.vaFollows.some(( aFollows ) => (
        aMarker.sId !== null && aFollows.sId === aMarker.sId
      ))
    )),
    vaNoCode: fvaNoCodeForChecks( aLines.vaCheck, aLines.vaChecks ),
    vaNoImplementation: aLines.vaNoImplementation,
    vaStatusConflict: aLines.vaStatusConflict,
    vaNoTestedBy: aLines.vaNoTestedBy,
    vaNoTestUnit: aLines.vaNoTestUnit,
    vaLegacyTestedBy: aLines.vaLegacyTestedBy,
    vaLegacyTestUnit: aLines.vaTestedBy.filter(( aRef ) => aRef.bLegacyTestUnit ),
    vaTestIdentityBad: aLines.vaTestIdentityBad,
    vaImplementationIdentityBad: aLines.vaImplementationIdentityBad,
    vaCodeRefBad: aLines.vaCodeRefBad,
    vaSideBad: aModel.vaSideBad,
    vaImplements: aLines.vaImplements,
    vaProblem: fvaProblemForChecks( aLines.vaCheck )
  };
};

// @implements s-erendz
// @implements s-xuw25u
// @implements s-gg0pvt
// #im-9505c0f6
// @tested-by #it-btyqry
// @tested-by #it-93ufpm
// @tested-by #it-rwnyd2
// @tested-by #ut-ozrehr
const fvaIncompleteForTypes = ( aTypes, sPathSpec ) => (
  aTypes.vaUnused
    .filter(( aEntry ) => aEntry.sPath === sPathSpec )
    .map(( aEntry ) => faIncomplete(
      aEntry.aMarker.sPath, aEntry.aMarker.nLine,
      "unused definition: " + aEntry.sTerm
    ))
    .concat( aTypes.vaUnderived
      .filter(( aMarker ) => aMarker.sPath === sPathSpec )
      .map(( aMarker ) => faIncomplete(
        aMarker.sPath, aMarker.nLine,
        "underived motive: " + fsWords( aMarker.sText )
      )))
);

// @implements s-0yoabr
// #im-3be2da6e
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-10sm21
const fvaUnbackedGuard = ( vaGuard ) => vaGuard.filter(( aGuard ) => (
  aGuard.sReason === null && !aGuard.bBacked
));

const faStatements = ( aModel ) => {
  const asIdProved = fasIdProved( aModel );
  const aRoots = faRoots( aModel, asIdProved );
  const vaStmt = fvaStmtForModel( aModel );
  const aTypes = faTypeLists( aModel, aRoots );
  return {
    ...aTypes,
    fbSatisfied: aRoots.fbSatisfied,
    vaStmt,
    vaRootBad: aRoots.vaRootBad,
    vaRoot: aRoots.vaRoot,
    vaArch: aRoots.vaArch,
    vaRederive: aRoots.vaRederive,
    vaUnstamped: aRoots.vaUnstamped,
    vaMarkerBad: fvaMarkerBad( aModel ),
    vaUnproved: fvaUnprovedForModel(
      vaStmt, asIdProved, aRoots.asMarkerRoot
    ),
    vaLinkBad: aModel.vaLinkAny.filter(( aLink ) => aLink.sReason !== null ),
    vaStale: aModel.vaLinkAny.filter(( aLink ) => aLink.bStale ),
    vaUnbacked: fvaUnbackedGuard( aModel.vaGuard ),
    vaStaleSibling: [],
    vaIncomplete: aModel.vaSpecParsed
      .filter(( aSpec ) => aSpec.bComplete )
      .flatMap(( aSpec ) => (
        fvaIncompleteForSpec( aModel, aSpec )
          .concat( fvaIncompleteForTypes( aTypes, aSpec.sPath ))
          .map(( aEntry ) => ({ ...aEntry, sPathSpec: aSpec.sPath }))
      )),
    vaPlaceholder: fvaPlaceholderForMarker( aModel.vaMarker ),
    vaFenceUnclosed: aModel.vaSpecParsed.flatMap(( aSpec ) => (
      aSpec.vaFenceUnclosed
    )),
    vaTestIdentityBad: fvaTestIdentityBad( aModel )
  };
};

// @implements s-0yoabr
// @tested-by #ut-rt6h54
// #im-bba1d09c
const fvaUnbackedForSpec = ( vaUnbacked, sPathSpec ) => (
  vaUnbacked.filter(( aEntry ) => aEntry.aStmt.sPath === sPathSpec )
);

// @implements s-0pez47
// #im-ea1decb9
// @tested-by #ut-5mgb3q
const fvaLegacyTestUnitForScope = ( vaLegacyTestUnit, asPathTest ) => (
  vaLegacyTestUnit.filter(( aRef ) => asPathTest.has( aRef.sTestPath ))
);

// @implements s-f1np35
// @implements s-wc98ss
// @implements s-263wnp
// @implements s-bmkxya
// @implements s-mbcxy1
// @implements s-nudxy0
// @implements s-2vgnq6
// @implements s-hgk19s
// @implements s-fsp1a2
// #im-f60d418c
// @tested-by #it-rolihq
// @tested-by #it-u09qph
// @tested-by #it-rf1p53
// @tested-by #it-ti5uob
// @tested-by #it-ghfc68
// @tested-by #it-4xsrvz
// @tested-by #it-6gw50b
// @tested-by #it-dzjykg
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-4pyp3n
// @tested-by #ut-h706by
const faStatementsScoped = ( aStmtList, aScope, aModel ) => {
  if( aScope === null ){ return aStmtList;}
  const fbSpec = ( aEntry ) => aEntry.sPath === aScope.sPathSpec;
  const fbSpecMarker = ( aEntry ) => fbSpec( aEntry.aMarker );
  return {
    vaStmt: aStmtList.vaStmt.filter( fbSpec ),
    vaRootBad: aStmtList.vaRootBad.filter( fbSpec ),
    vaRoot: aStmtList.vaRoot.filter(( aRoot ) => (
      fbSpec( aRoot ) || aRoot.vaConclusion.some( fbSpecMarker )
    )),
    vaArch: aStmtList.vaArch.filter( fbSpec ),
    vaRederive: aStmtList.vaRederive.filter(( aEntry ) => (
      fbSpec( aEntry ) || fbSpec( aEntry.aRef.aTarget )
    )),
    vaUnstamped: aStmtList.vaUnstamped.filter( fbSpec ),
    vaMarkerBad: aStmtList.vaMarkerBad.filter(( aEntry ) => (
      fbSpec( aEntry ) || aScope.asIdStmt.has( aEntry.sId )
    )),
    vaSupersessionBad: aStmtList.vaSupersessionBad,
    vaObsoleteSpec: aStmtList.vaObsoleteSpec.filter( fbSpec ),
    vaUnproved: aStmtList.vaUnproved.filter( fbSpec ),
    vaLinkBad: aStmtList.vaLinkBad.filter(( aEntry ) => (
      aScope.asPathTest.has( aEntry.sPath )
    )),
    vaStale: aStmtList.vaStale.filter(( aEntry ) => fbSpec( aEntry.aStmt )),
    vaUnbacked: fvaUnbackedForSpec( aStmtList.vaUnbacked, aScope.sPathSpec ),
    // @tested-by #ut-4pyp3n
    vaStaleSibling: aStmtList.vaStale.filter(( aEntry ) => (
      !fbSpec( aEntry.aStmt ) && aScope.asPathTest.has( aEntry.sPath )
    )),
    vaIncomplete: aStmtList.vaIncomplete.filter(( aEntry ) => (
      aEntry.sPathSpec === aScope.sPathSpec
    )),
    vaPlaceholder: aStmtList.vaPlaceholder.filter( fbSpec ),
    vaFenceUnclosed: aStmtList.vaFenceUnclosed.filter( fbSpec ),
    vaDangling: aStmtList.vaDangling.filter( fbSpec ),
    vaUnused: aStmtList.vaUnused.filter( fbSpec ),
    vaUnderived: aStmtList.vaUnderived.filter( fbSpec ),
    vaRuling: aStmtList.vaRuling.filter( fbSpec ),
    vaFollowsBad: aStmtList.vaFollowsBad.filter(( aFollows ) => (
      aFollows.sPathNamed === aScope.sPathSpec
    )),
    vaUncited: aStmtList.vaUncited.filter( fbSpec ),
    vaNoCode: aStmtList.vaNoCode.filter( fbSpec ),
    vaNoImplementation: aStmtList.vaNoImplementation.filter( fbSpec ),
    vaStatusConflict: aStmtList.vaStatusConflict.filter( fbSpecMarker ),
    vaNoTestedBy: aStmtList.vaNoTestedBy.filter(( aFile ) => (
      aModel.aLines.vaImplements.some(( aRef ) => (
        ( aRef.sPathCode || aRef.sPath ) === fsPosix( aFile.sPath )
        && aScope.asIdStmt.has( aRef.sId )
      ))
    )),
    vaNoTestUnit: aStmtList.vaNoTestUnit.filter(( aImpl ) => (
      aScope.asIdStmt.has( aImpl.sId )
    )),
    vaFileWide: aModel.aLines.vaCodeRef.filter(( aRef ) => (
      aRef.sReason === null && aRef.bFileWide
        && aScope.asIdStmt.has( aRef.sId )
    )),
    vaLegacyTestedBy: aStmtList.vaLegacyTestedBy.filter(( aRef ) => (
      aModel.aLines.vaImplements.some(( aImpl ) => (
        aImpl.sId !== null && aScope.asIdStmt.has( aImpl.sId )
        && ( aImpl.sPathCode || aImpl.sPath ) === ( aRef.sPathCode || aRef.sPath )
        && aImpl.nSourceStartLine < aRef.nSourceEndLine
        && aImpl.nSourceEndLine > aRef.nSourceStartLine
      ))
    )),
    vaLegacyTestUnit: fvaLegacyTestUnitForScope(
      aStmtList.vaLegacyTestUnit, aScope.asPathTest
    ),
    vaTestIdentityBad: aStmtList.vaTestIdentityBad.filter(( aEntry ) => (
      aScope.asPathTest.has( aEntry.sPath )
    )),
    vaImplementationIdentityBad: aStmtList.vaImplementationIdentityBad,
    vaSideBad: [],
    vaCodeRefBad: aStmtList.vaCodeRefBad.filter(( aRef ) => (
      aRef.sId === null || aScope.asIdStmt.has( aRef.sId )
    )),
    vaProblem: aStmtList.vaProblem.filter( fbSpec )
  };
};

// @implements s-tvuwev
// @implements s-zvzlp8
// @implements s-8usccv
// #im-20621e7f
// @tested-by #it-t8jrlw
// @tested-by #it-y9pbvy
// @tested-by #it-0dik4l
// @tested-by #it-x36pkz
// @tested-by #ut-qttocm
const fbCallUnlinked = ( aCall ) => (
  aCall.vaStmt.length === 0 && aCall.vaStmtGuard.length === 0
);

// @implements s-tvuwev
// @implements s-ggaonb
// @implements s-8usccv
// #im-581b8db8
// @tested-by #ut-pltdm9
const faUnlinkedForCalls = ( vaCallTest ) => {
  const vaCallUnlinked = vaCallTest.filter( fbCallUnlinked );
  return {
    cTestRead: vaCallTest.length,
    cUnlinked: vaCallUnlinked.length,
    vaUnlinkedFile: Array.from( favxGrouped(
      vaCallUnlinked, ( aCall ) => aCall.sPath, () => 1
    ))
      .map(( tEntry ) => ({ sPath: tEntry[ 0 ], c: tEntry[ 1 ].length }))
      .sort(( aA, aB ) => aB.c - aA.c || aA.sPath.localeCompare( aB.sPath ))
  };
};

const fbInScope = ( asPathScope, aEntry ) => (
  asPathScope === null || asPathScope.has( aEntry.sPath )
);

const fasPathNaming = ( vaTestParsed, sPathSpec ) => new Set(
  vaTestParsed
    .filter(( aTest ) => fasPathOwner( aTest.vaOwner ).has( sPathSpec ))
    .map(( aTest ) => aTest.sPath )
);

// @implements s-aku8n2
// #im-81233e9e
// @tested-by #it-c8ib35
// @tested-by #ut-zgglbi
const fasPathLinking = ( vaLink, asIdStmt ) => new Set(
  vaLink
    .filter(( aLink ) => asIdStmt.has( aLink.sId ))
    .map(( aLink ) => aLink.sPath )
);

// @implements s-3pkw1n
// #im-72b0df26
// @tested-by #it-wxi8qo
// @tested-by #it-h84tw1
// @tested-by #it-d7phtz
// @tested-by #it-anttxs
// @tested-by #ut-0csmtw
const faOwnershipScoped = ( aOwnership, asPathScope ) => ({
  vsPathNoOwner: aOwnership.vsPathNoOwner.filter(( sPath ) => (
    fbInScope( asPathScope, { sPath })
  )),
  vaUnresolved: aOwnership.vaUnresolved.filter(( aEntry ) => (
    fbInScope( asPathScope, aEntry )
  )),
  vaRemovable: aOwnership.vaRemovable.filter(( aEntry ) => (
    fbInScope( asPathScope, aEntry )
  ))
});

const fasIdStmtForSpec = ( aModel, sPathSpec ) => new Set(
  Array.from( aModel.avaMarkerForId.entries())
    .filter(( tEntry ) => tEntry[ 1 ].some(( aMarker ) => (
      aMarker.sPath === sPathSpec
    )))
    .map(( tEntry ) => tEntry[ 0 ])
);

const fbCompleteSpec = ( aModel, sPathSpec ) => aModel.vaSpecParsed.some((
  aSpec
) => aSpec.sPath === sPathSpec && aSpec.bComplete );

const faMap = ( aInput ) => {
  const aModel = faModel( aInput );
  return faMapForModel( aModel, faAnalysis( aModel ), aInput.sPathSpec );
};

const fbCheckPassed = ( aModel, aMarker ) => aModel.aLines.vaCheck.some((
  aCheck
) => aCheck.aMarker === aMarker && aCheck.sStatus === "passed" );

// @implements s-v4j8pk
// @implements s-a1ownx
// #im-9516bcfe
// @tested-by #ut-azc72b
const faKitForModel = ( aModel, fbSatisfied ) => {
  const aKit = {
    fvsKindForLines,
    fvaBlockForKind,
    fvtSpanForText,
    fbInSpan,
    fvnLineStart,
    fnLineAt,
    fsWords,
    fsTypeLine,
    fvsClassForFile,
    faMarkerForId: ( sId ) => {
      const vaMarker = aModel.avaMarkerForId.get( sId ) || [];
      return vaMarker.length === 1 ? vaMarker[ 0 ] : null;
    },
    fbBodyInSpec: ( sBody ) => aModel.avaMarkerForBody.has( sBody )
  };
  if( fbSatisfied !== undefined ){
    aKit.fbSatisfied = ( aMarker ) => (
      aMarker.sType === "i"
        ? fbCheckPassed( aModel, aMarker )
        : fbSatisfied( aMarker )
    );
  }
  return aKit;
};

const faObservationsForModel = ( aModel, fbSatisfied ) => faObservations(
  {
    ...aModel.aObsInput,
    vaSpec: aModel.vaSpecParsed,
    aParseCache: aModel.aParseCache
  },
  faKitForModel( aModel, fbSatisfied )
);

const aObsListsNone = {
  bObs: false, vaObsBad: [], vaCitationDangling: [], vaObsLike: []
};

const faObsLists = ( aModel, aAnalysis, sPathSpec ) => (
  sPathSpec === undefined
    ? {
      bObs: true,
      ...faObservationsForModel( aModel, aAnalysis.aStmtList.fbSatisfied )
    }
    : aObsListsNone
);
;

const fsRegion = ( aEntry ) => (
  aEntry.bEmptySourceRegion ? "  empty source region"
    : aEntry.nSourceStartLine === undefined ? ""
    : "  lines " + aEntry.nSourceStartLine + "-"
      + Math.max( aEntry.nSourceStartLine, aEntry.nSourceEndLine - 1 )
);
const fsIdShown = ( aMarker ) => aMarker.sId || "placeholder";
// @implements s-6gfnun
// @implements s-qr72mj
// @implements s-b9q7x3
// #im-988be8a7
// @tested-by #it-wavb0v
// @tested-by #it-snx3h6
// @tested-by #it-jxkrrs
// @tested-by #it-hnuja0
// @tested-by #it-85dco0
// @tested-by #ut-6sv2nn
const fsStateForCodeRef = ( aRef ) => {
  if( aRef.sReason === null ){ return "current";}
  return aRef.sReason === "stale hash" ? "stale" : aRef.sReason;
};

// @implements s-ihqgan
// #im-ff889201
// @tested-by #ut-9uda3q
const fvsTermForText = ( sText ) => Array.from( new Set(
  fvsSpanContent( sText ).concat( fvsMatch( reQuoted, sText ))
)).filter(( sTerm ) => sTerm.length >= cTermMin );

// @implements s-wrdbhk
// #im-97c7a48e
// @tested-by #ut-z2o182
const faScoreForCall = ( aCall, vsTermStmt ) => {
  const sHay = aCall.vsNameEnclosing.concat( aCall.sBody ).join( "\n" );
  const vsTerm = vsTermStmt.filter(( sTerm ) => sHay.includes( sTerm ));
  return { aCall, vsTerm, zScore: vsTerm.length };
};

// @implements s-wrdbhk
// #im-33e1c572
// @tested-by #ut-hu9ysq
const fzCompareScore = ( aA, aB ) => (
  aB.zScore - aA.zScore
  || aA.aCall.sPath.localeCompare( aB.aCall.sPath )
  || aA.aCall.nLine - aB.aCall.nLine
);

// @implements s-kzyb2a
// #im-d9c77270
// @tested-by #ut-jvb6nf
const fsProblemForId = ( sId, cMarker ) => (
  cMarker === 0
    ? "query: no spec marks " + sId + "\n"
    : "query: " + sId + " is marked at " + cMarker + " places\n"
);

class IdMinter {
  constructor( asBodyTaken ){
    this.asBodyTaken = asBodyTaken;
  }

  // @implements s-m69cme
  // @implements s-2deigh
  // @implements s-2a7d9c
  // #im-8d917ab2
  // @tested-by #ut-5usseh
  // @tested-by #it-gqa607
  // @tested-by #it-oc61ng
  fsId( sType ){
    for(;;){
      const sBody = Array.from(
        { length: cIdChar },
        () => sIdChar[ crypto.randomInt( sIdChar.length )]
      ).join( "" );
      if( !this.asBodyTaken.has( sBody )){
        this.asBodyTaken.add( sBody );
        return sType + "-" + sBody;
  }}}
}

// @implements s-i63o6a
// @implements s-53ztk4
// #im-0583a64f
// @tested-by #it-zcq4qb
// @tested-by #it-6yum7p
// @tested-by #ut-moq1w3
const fsTextReplaced = ( sText, vaReplace ) => (
  vaReplace
    .slice()
    .sort(( aA, aB ) => aB.nOffset - aA.nOffset )
    .reduce(( sAcc, aReplace ) => (
      sAcc.slice( 0, aReplace.nOffset ) + aReplace.sText
      + sAcc.slice( aReplace.nOffset + aReplace.nLength )
    ), sText )
);

const faReplaceForEdit = ( aEdit ) => ({
  nOffset: aEdit.aMarker.nOffset,
  nLength: aEdit.aMarker.sToken.length,
  sText: aEdit.sToken
});

// @implements s-jhjrqa
// @implements s-53ztk4
// @implements s-dglucu
// #im-9cf6e170
// @tested-by #it-pnudln
// @tested-by #it-6yum7p
// @tested-by #ut-4khke3
const fvaReplaceForInclusions = ( vaInclusion, sPath, asIdNewForMarker ) => (
  vaInclusion
    .filter(( aIncl ) => (
      aIncl.sPath === sPath
      && aIncl.sReason === null
      && aIncl.aRef.sLabel !== null
      && asIdNewForMarker.has( aIncl.aTarget )
    ))
    .map(( aIncl ) => ({
      nOffset: aIncl.nOffset,
      nLength: aIncl.sWritten.length,
      sText: "{" + asIdNewForMarker.get( aIncl.aTarget ) + "}"
    }))
);

// @implements s-60d2be
// @implements s-68ab71
// #im-fb5fe7ce
// @tested-by #ut-vv365h
const fsRefStamped = ( aRef, asIdNewForMarker ) => {
  if( aRef.sIdRetyped !== null ){ return null;}
  if( aRef.sLabel !== null ){
    const sId = asIdNewForMarker.get( aRef.aTarget );
    return aRef.aTarget.sType === "s" ? sId : sId + "@" + aRef.aTarget.sHash;
  }
  if( aRef.aTarget.sType === "s" ){
    return aRef.sStamp === null ? null : aRef.sId;
  }
  return aRef.sStamp === null ? aRef.sId + "@" + aRef.aTarget.sHash : null;
};

const fsRefRetyped = ( aRef ) => (
  aRef.sIdRetyped === null
    ? null
    : aRef.sIdRetyped.startsWith( "s-" ) ? aRef.sIdRetyped
      : aRef.sIdRetyped + ( aRef.sStamp ? "@" + aRef.sStamp : "" )
);

const fsTargetsAssigned = ( aMarker, vaTargetRetyped ) => (
  aMarker.sTargets === null
    ? null
    : aMarker.sTargets.split( "," ).map(( sTarget ) => {
      const aTarget = vaTargetRetyped.find(( aT ) => aT.sTarget === sTarget );
      return aTarget === undefined ? sTarget : aTarget.sIdRetyped;
    }).join( "," )
);

const fsViaToken = ( aMarker ) => (
  aMarker.sVia === null ? "" : " via=" + aMarker.sVia
);

// @implements s-41v1mp
// #im-0e4544ee
// @tested-by #it-h7r3l6
// @tested-by #ut-j5fa8k
const fsTokenAssigned = ( aMarker, sId, sList, sTargets ) => (
  "{#" + sId
  + ( sList === null ? "" : " <" + sList )
  + ( sTargets === null ? "" : " >" + sTargets )
  + ( aMarker.sParts === null ? "" : " parts=" + aMarker.sParts )
  + ( aMarker.sSurface === null ? "" : " surface=" + aMarker.sSurface )
  + ( aMarker.bViaEarly ? fsViaToken( aMarker ) : "" )
  + ( aMarker.sFor === null ? "" : " for=" + aMarker.sFor )
  + ( aMarker.bViaEarly ? "" : fsViaToken( aMarker ))
  + ( aMarker.bProbe ? " probe" : "" )
  + ( aMarker.bNotImplemented ? " not-yet-implemented" : "" ) + "}"
);

const fsListWithArch = ( aList, vsRef ) => (
  aList.nArch < 0
    ? vsRef
    : vsRef.slice( 0, aList.nArch ).concat( sArch, vsRef.slice( aList.nArch ))
).join( "," );

// @implements s-41v1mp
// @implements s-psysjj
// @implements s-i63o6a
// @implements s-jhjrqa
// @implements s-n7yhjf
// @implements s-tzxhy9
// @implements s-wqdxix
// #im-fa64407a
// @tested-by #it-zcq4qb
// @tested-by #it-h7r3l6
// @tested-by #it-pnudln
// @tested-by #ut-5z0xh9
const faEditForMarker = (
  aMarker, aList, asIdNewForMarker, vaTargetRetyped
) => {
  const sIdNew = asIdNewForMarker.get( aMarker );
  const sId = sIdNew || aMarker.sIdPart;
  const vaRef = aList === undefined ? [] : aList.vaRef;
  const vsStamp = vaRef.map(( aRef ) => fsRefStamped( aRef, asIdNewForMarker ));
  const vsRetyped = vaRef.map( fsRefRetyped );
  const sListResolved = vaRef.length === 0
    ? aMarker.sList
    : fsListWithArch( aList, vaRef.map(( aRef, n ) => (
      vsStamp[ n ] || vsRetyped[ n ] || aRef.sRef
    )));
  const sList = sListResolved === null ? null : sListResolved.replace(
    /\b(s-[a-z0-9]{6})@[0-9a-f]{7}\b/g, "$1"
  );
  const fsPlaced = ( s ) => fsPlace( aMarker ) + "  " + s + "\n";
  return {
    aMarker,
    sIdNew,
    bListChanged: sList !== aMarker.sList,
    vsStamp: vsStamp.filter( Boolean ).map(( sStamp ) => (
      fsPlaced( sId + "  <" + sStamp )
    )),
    vsRetype: vaRef
      .filter(( aRef ) => aRef.sIdRetyped !== null )
      .concat( vaTargetRetyped.map(( aTarget ) => ({
        sId: aTarget.sTarget, sIdRetyped: aTarget.sIdRetyped
      })))
      .map(( aRef ) => fsPlaced( aRef.sId + " -> " + aRef.sIdRetyped )),
    sToken: fsTokenAssigned(
      aMarker, sId, sList, fsTargetsAssigned( aMarker, vaTargetRetyped )
    )
  };
};

// @implements s-psysjj
// @implements s-i63o6a
// @implements s-s0vyhy
// @implements s-wqdxix
// #im-389adff3
// @tested-by #ut-v7wgmr
const fvaEditForSpec = ( aModel, vaMarker, aRoots, asIdNewForMarker ) => (
  vaMarker
    .map(( aMarker ) => faEditForMarker(
      aMarker,
      aRoots.alistForMarker.get( aMarker ),
      asIdNewForMarker,
      aModel.aLines.vaTarget.filter(( aTarget ) => (
        aTarget.aMarker === aMarker && aTarget.sIdRetyped !== null
      ))
    ))
    .filter(( aEdit ) => (
      aEdit.sIdNew !== undefined
      || aEdit.bListChanged
      || aEdit.vsStamp.length > 0
      || aEdit.vsRetype.length > 0
    ))
);

// @implements s-bpzckm
// #im-237fe08f
// @tested-by #ut-6efnfk
// @tested-by #ut-7f6l71
const fbPathIgnored = ( sPath, vsDirIgnored ) => sPath.split( path.sep )
  .some(( sPart ) => vsDirIgnored.includes( sPart ));

// @implements s-2l6ys1
// @implements s-71c3e9
// #im-0f1d9a82
// @tested-by #it-u2xynh
// @tested-by #it-zej257
// @tested-by #it-ozztbt
// @tested-by #ut-8z3eyc
const fbFileForLanguages = ( sPath, vsLanguage, sDirRoot ) => {
  const vaLanguage = vsLanguage.map(( sLanguage ) => maLanguage.get( sLanguage ))
    .filter( Boolean );
  if( vaLanguage.some(( aLanguage ) => aLanguage.vsExtension.some(( sExt ) => (
    sPath.endsWith( sExt )
  )))){ return true;}
  if( !vaLanguage.some(( aLanguage ) => (
    typeof aLanguage.fbCanReadPath === "function"
  ))){ return false;}
  let sFirstLine = "";
  let nFd;
  try{
    const vBuffer = Buffer.alloc( 4096 );
    nFd = fs.openSync( path.join( sDirRoot, sPath ), "r" );
    const cRead = fs.readSync( nFd, vBuffer, 0, vBuffer.length, 0 );
    sFirstLine = vBuffer.toString( "utf8", 0, cRead ).split( "\n", 1 )[ 0 ];
  } catch( xError ){
    return false;
  } finally {
    if( nFd !== undefined ){ fs.closeSync( nFd );}
  }
  return vaLanguage.some(( aLanguage ) => {
    if( typeof aLanguage.fbCanReadPath !== "function"
      || !aLanguage.fbCanReadPath( sPath, sFirstLine )
    ){ return false;}
    if( !aLanguage.fbRequiresExecutable ){ return true;}
    try{
      return ( fs.statSync( path.join( sDirRoot, sPath )).mode & 0o111 ) !== 0;
    } catch( xError ){
      return false;
    }
  });
};

// @implements s-sg7zoy
// #im-b677c3c3
// @tested-by #it-rjuxmq
// @tested-by #ut-e801j7
const fvaCodeWithoutSuiteFiles = ( vaGuided, vsDirSuite ) => (
  vaGuided.filter(( aFile ) => aFile.bSide || !vsDirSuite.some(( sDir ) => (
    aFile.sPath === sDir || aFile.sPath.startsWith( sDir + path.sep )
  )))
);

const faRecordForLine = ( sLine ) => {
  try{
    const aRecord = JSON.parse( sLine );
    return aRecord !== null && typeof aRecord.sId === "string"
      ? aRecord
      : null;
  }
  catch( e ){
    return null;
  }
};

// @implements s-zpv3y7
// #im-a33a24d9
// @tested-by #ut-a5ui1w
const fsSidecarTargetState = (
  sPathFile, sKind, vsTestPath, fsTextAt, fbFileRead
) => sKind === null ? "absent"
  : sKind !== "file" ? "not a regular file"
  : sPathFile.endsWith( ".concord" ) ? "side file"
  : vsTestPath.has( sPathFile )
    ? typeof faLanguageForPath( sPathFile, fsTextAt( sPathFile ))
      ?.fInsertTestIdentity === "function"
        ? "test file" : "test identity sidecar"
    : fbFileRead( sPathFile ) ? "commentable" : "read";

const faModelForReader = ( reader, bTest ) => faModel({
  sDirRoot: reader.sDirRoot,
  vaSpec: reader.fvaSpec(),
  vaTest: bTest ? reader.fvaTest() : [],
  ...reader.faFilesRead(),
  vaRecord: reader.fvaRecord(),
  fbExists: ( sPath ) => reader.fbExists( sPath ),
  aFiles: reader,
  aObsInput: reader.faObservationInput(),
  aParseCache: reader.aParseCache
});

// @implements s-n9ifqc
// @implements s-abvpic
// @implements s-jrmhcf
// #im-9791ad50
// @tested-by #it-56co0i
// @tested-by #ut-zhg9i0
// @tested-by #ut-3eb84t
const faContextModel = ( sDirRoot ) => {
  const aRead = new ConfigReader( sDirRoot ).faConfig();
  if( aRead.sProblem !== null ){ return { sProblem: aRead.sProblem };}
  const aParseCache = new ParseCache(
    sDirRoot, fsFingerprintParser( aRead.aConfig )
  );
  const reader = new TreeReader( sDirRoot, aRead.aConfig, aParseCache );
  const aModel = faModelForReader( reader, true );
  const maTestText = new Map(
    reader.fvaTest().map(( aFile ) => [ fsPosix( aFile.sPath ), aFile.sText ])
  );
  aModel.vaTestParsed.forEach(( aTest ) => {
    aTest.sText = maTestText.get( fsPosix( aTest.sPath ));
  });
  aParseCache.fSave();
  return {
    sProblem: null,
    reader,
    aModel
  };
};

// @implements s-2deigh
// #im-04b87864
// @tested-by #ut-skjg8m
const fasBodyTaken = ( vaSpec, aModel ) => {
  const reBodyAny = /[a-z]-([a-z0-9]{6})/g;
  return new Set(
    vaSpec
      .flatMap(( aSpec ) => Array.from(
        aSpec.sText.matchAll( reBodyAny ), ( vs ) => vs[ 1 ]
      ))
      .concat( aModel.vaMarker
        .map(( aMarker ) => aMarker.sBody )
        .filter( Boolean ))
  );
};

// @implements s-a40yzg
// @implements s-h5caok
// @implements s-q1vbs8
// #im-952b5215
// @tested-by #it-scg6kw
// @tested-by #ut-nd7m01
const fvsLineAssignObservations = ( reader, aModel, minter ) => {
  const aFile = reader.faObservationFile();
  if( aFile === null ){ return [];}
  const aAssign = faAssignObservations(
    aFile,
    () => minter.fsId( "o" ),
    faKitForModel( aModel )
  );
  if( aAssign.bChanged ){ reader.fWriteAt( aFile.sPath, aAssign.sText );}
  return aAssign.vsLine;
};

// @implements s-m9jtjo
// #im-1a19ae0a
// @tested-by #it-btgnda
// @tested-by #ut-y9lmt2
const fvaCodeReferenceRetyped = ( aModel, aFile, maLegacyTarget = new Map()) => {
  const vsKindRetypableCode = [ "implements", "checks" ];
  return fvaCodeReferenceForFile( aFile )
    .filter(( aRef ) => aRef.bWell && (
      vsKindRetypableCode.includes( aRef.sKind )
      || ( aRef.sKind === "implements" && aRef.sTarget.startsWith( "s-" )
        && aRef.sStamp !== "" )
      || ( aRef.sKind === "tested-by" && maLegacyTarget.has( aRef.sTarget ))
    ))
    .map(( aRef ) => ({
      ...aRef,
      sIdRetyped: aRef.sKind === "tested-by"
        ? maLegacyTarget.get( aRef.sTarget )
        : faLineForId( aModel, aRef.sTarget ).sIdRetyped
          || ( aRef.sKind === "implements"
            && aRef.sTarget.startsWith( "s-" ) && aRef.sStamp !== ""
            ? aRef.sTarget : null )
    }))
    .filter(( aRef ) => aRef.sIdRetyped !== null );
};

// @implements s-m9jtjo
// #im-972a73c9
// @tested-by #ut-hevg65
const fsCodeTextRetyped = ( sText, vaRef ) => sText.split( "\n" )
  .map(( sLine, n ) => vaRef
    .filter(( aRef ) => aRef.nLine === n + 1 )
    .reduce(( sAcc, aRef ) => {
      const sTarget = ( aRef.sTarget
        + ( aRef.sStamp ? "@" + aRef.sStamp : "" )
      ).replace( /[.*+?^${}()|[\]\\]/g, "\\$&" );
      return sAcc.replace(
        new RegExp( "(@" + aRef.sKind + "\\s+)" + sTarget ),
        "$1" + fsRefRetyped( aRef )
      );
    }, sLine ))
  .join( "\n" );

// @implements s-zby0sx
// @implements s-w9e7ta
// @implements s-ovfhvf
// @implements s-0hpg5i
// @implements s-unp9g6
// @implements s-7uo4ag
// #im-0c7461ba
// @tested-by #it-3jstkx
// @tested-by #ut-0oyel3
// @tested-by #ut-wiv7uj
// @tested-by #ut-sgq9m9
const fsImplementationIdentityComment = ( sLine, sId, bSide ) => {
  const sIndent = sLine.match( /^\s*/ )[ 0 ];
  if( bSide ){ return sIndent + "#im-" + sId; }
  if( /^\s*\/\/+\s*@implements\b/.test( sLine )){
    return sIndent + sLine.match( /^\s*(\/\/+)/ )[ 1 ] + " #im-" + sId;
  }
  if( /^\s*#\s*@implements\b/.test( sLine )){
    return sIndent + "# #im-" + sId;
  }
  if( /^\s*\/\*\s*@implements\b/.test( sLine )){
    return sIndent + "/* #im-" + sId + " */";
  }
  if( /^\s*<!--\s*@implements\b/.test( sLine )){
    return sIndent + "<!-- #im-" + sId + " -->";
  }
  throw new Error( "cannot write an implementation identity beside this language directive" );
};

const fsLegacyImplementationIdentity = ( aGroup ) => {
  const aRef = aGroup.vaRef[ 0 ];
  const sRange = aGroup.bFileWide ? "whole-file"
    : `L${aRef.nSourceStartLine}-L${aRef.nSourceEndLine - 1}`;
  return crypto.createHash( "sha256" )
    .update( `${aGroup.sPath}:${sRange}`, "utf8" )
    .digest( "hex" ).slice( 0, 8 );
};

const fsNewImplementationIdentity = ( aGroup, asUsed ) => {
  const aRef = aGroup.vaRef[ 0 ];
  const sCreationLocation = aGroup.bFileWide
    ? `L${aGroup.nLastLine}`
    : `L${aRef.nSourceStartLine}-L${aRef.nSourceEndLine - 1}`;
  for( let nTry = 0; nTry < 32; nTry++ ){
    const sNonce = crypto.randomBytes( 16 ).toString( "hex" );
    const sId = crypto.createHash( "sha256" ).update(
      `${aGroup.sPath}:${sCreationLocation}:${sNonce}`,
      "utf8"
    ).digest( "hex" ).slice( 0, 8 );
    if( !asUsed.has( sId )){ return sId; }
  }
  throw new Error( "unable to generate a unique implementation-group identity" );
};

const fvsPreflightImplementationIdentity = ( aModel, bMigrate ) => {
  const aConfig = aModel.aFiles?.aConfig || {};
  const vaBad = ( aModel.aLines.vaImplementationIdentityBad || []).filter(( aEntry ) => {
    if( aEntry.sProblem === "implementation group has no persistent #im- identity marker" ){
      return !bMigrate && aConfig.nImplementationIdentityVersion !== 1;
    }
    if( aEntry.sProblem === "implementation-group identity is a placeholder; run concord remap" ){
      return false;
    }
    return true;
  });
  if( vaBad.length > 0 ){
    throw new Error( "implementation identities need repair before remap: "
      + vaBad.slice( 0, 12 ).map(( aEntry ) => (
        aEntry.sPath + ":" + aEntry.nLine + " " + aEntry.sProblem
      )).join( "; " ));
  }
};

const fvsLineImplementationIdentity = ( reader, aModel, bMigrate = false ) => {
  const vaGroup = aModel.aLines.vaImplementationGroup || [];
  fvsPreflightImplementationIdentity( aModel, bMigrate );
  const asUsed = new Set( vaGroup.map(( aGroup ) => aGroup.sId ).filter( Boolean ));
  const vaEdit = [];
  vaGroup.forEach(( aGroup ) => {
    const aMarker = aGroup.aMarker;
    const bPlaceholder = aMarker?.bPlaceholder === true;
    const bMissing = aMarker === null;
    const bVersioned = reader.aConfig.nImplementationIdentityVersion === 1;
    if( !bPlaceholder && !( bMigrate && bMissing )
      && !( bVersioned && bMissing )
    ){ return; }
    const sId = bMigrate && bMissing
      ? fsLegacyImplementationIdentity( aGroup )
      : fsNewImplementationIdentity( aGroup, asUsed );
    if( asUsed.has( sId )){
      throw new Error( "implementation identity collision for " + aGroup.sPath
        + ":" + aGroup.nLastLine );
    }
    asUsed.add( sId );
    let nLine = aMarker?.nLine || aGroup.nLastLine + 1;
    if( aMarker === null ){
      const vsLine = aGroup.aFile.sText.split( "\n" );
      const reTrailingDirective = aGroup.bSide
        ? /^\s*@(?:tested-by|checks|follows)\b/
        : /^(?:\s*\/\/|\s*#|\s*\/\*|\s*<!--)\s*\+?@(?:tested-by|checks|follows)\b/;
      while( reTrailingDirective.test( vsLine[ nLine - 1 ] || "" )){
        nLine += 1;
      }
    }
    vaEdit.push({ aGroup, sId, bReplace: aMarker !== null, nLine });
  });
  const maEdit = new Map();
  vaEdit.forEach(( aEdit ) => {
    const aFile = aEdit.aGroup.aFile;
    const va = maEdit.get( aFile ) || [];
    va.push( aEdit ); maEdit.set( aFile, va );
  });
  maEdit.forEach(( va, aFile ) => {
    const vsLine = aFile.sText.split( "\n" );
    const vnLineMap = aFile.vnLineMap?.slice();
    va.sort(( aA, aB ) => aB.nLine - aA.nLine ).forEach(( aEdit ) => {
      const sDirective = vsLine[ aEdit.aGroup.nLastLine - 1 ] || "";
      const sMarker = fsImplementationIdentityComment(
        sDirective, aEdit.sId, Boolean( aFile.bSide )
      );
      if( aEdit.bReplace ){
        vsLine[ aEdit.nLine - 1 ] = sMarker;
      }
      else{
        vsLine.splice( aEdit.nLine - 1, 0, sMarker );
        if( vnLineMap ){ vnLineMap.splice( aEdit.nLine - 1, 0, null ); }
      }
    });
    const sNew = vsLine.join( "\n" );
    if( aFile.bSide ){
      reader.fWriteText( aFile.sPathSidecar, fsDiffForOverlay(
        aFile.sTextTarget, aFile.sPath, sNew, vnLineMap
      ));
    }
    else{
      reader.fWriteText( aFile.sPath, sNew );
    }
  });
  if( bMigrate && reader.aConfig.nImplementationIdentityVersion !== 1 ){
    const sPath = path.join( reader.sDirRoot, "concord.json" );
    const sText = fs.readFileSync( sPath, "utf8" );
    let sNew;
    if( /"implementation_identity_version"\s*:/.test( sText )){
      sNew = sText.replace(
        /("implementation_identity_version"\s*:\s*)\d+/,
        "$1" + "1"
      );
    }
    else{
      const nClose = sText.lastIndexOf( "}" );
      if( nClose < 0 ){ throw new Error( "concord.json is not a JSON object" ); }
      const sBefore = sText.slice( 0, nClose ).trimEnd();
      const sComma = sBefore.endsWith( "{" ) ? "" : ",";
      sNew = sText.slice( 0, nClose ).trimEnd() + sComma
        + "\n  \"implementation_identity_version\": 1\n"
        + sText.slice( nClose );
    }
    if( sNew !== sText ){ reader.fWriteText( "concord.json", sNew ); }
  }
  return vaEdit.map(( aEdit ) => (
    aEdit.aGroup.sPath + ":" + aEdit.nLine + "  #im-" + aEdit.sId + "\n"
  ));
};

// @implements s-j8bplx
// @implements s-m9jtjo
// @implements s-rmpj20
// @implements s-smwwmb
// #im-3c3de5ed
// @tested-by #it-h7r3l6
// @tested-by #it-btgnda
// @tested-by #ut-wqyq1g
const fsRewritten = ( sPath, nLine, sIdOld, sIdNew ) => (
  sPath + ":" + nLine + "  " + sIdOld + " -> " + sIdNew + "\n"
);

const fvsLineAssignCode = ( reader, aModel, maLegacyTarget ) => {
  const aRead = reader.faFilesRead();
  return aRead.vaCiter
    .slice()
    .sort(( aA, aB ) => (
      ( aA.bSide ? aA.sPathSidecar : aA.sPath ).localeCompare(
        aB.bSide ? aB.sPathSidecar : aB.sPath
      )
    ))
    .flatMap(( aFile ) => {
      const vaRef = fvaCodeReferenceRetyped(
        aModel, aFile, maLegacyTarget
      );
      if( vaRef.length === 0 ){ return [];}
      const sPath = aFile.bSide ? aFile.sPathSidecar : aFile.sPath;
      reader.fWriteText( sPath, fsCodeTextRetyped(
        aFile.bSide ? aFile.sTextSidecar : aFile.sText, vaRef
      ));
      return vaRef.map(( aRef ) => fsRewritten(
        aRef.sPath, aRef.nLine, aRef.sTarget, aRef.sIdRetyped
      ));
    });
};

// @implements s-20552a
// @implements s-68ab71
// #im-e6eab71a
// @tested-by #ut-x0kbb2
const fvsLineAssignTestSpecificationLinks = ( reader, aModel ) => {
  if( !fbLegacySpecificationLinkHashes()){ return []; }
  return aModel.vaTestParsed.flatMap(( aTest ) => {
    const vaRef = aTest.vaLink.concat( aTest.vaGuard, aTest.vaImplements )
      .filter(( aRef ) => aRef.sHash !== "" && aRef.sId?.startsWith( "s-" ))
      .map(( aRef ) => ({
        ...aRef,
        sKind: aRef.bGuard ? "guards"
          : aTest.vaImplements.includes( aRef ) ? "implements" : "proves",
        sTarget: aRef.sId,
        sStamp: aRef.sHash,
        sIdRetyped: aRef.sId
      }));
    if( vaRef.length === 0 ){ return []; }
    const sText = fsCodeTextRetyped( aTest.sText, vaRef );
    if( sText !== aTest.sText ){ reader.fWriteText( aTest.sPath, sText ); }
    return vaRef.map(( aRef ) => fsRewritten(
      aTest.sPath, aRef.nLine, aRef.sTarget + "@" + aRef.sStamp,
      aRef.sIdRetyped
    ));
  });
};

// @implements s-r7jx8p
// @implements s-3s9zlj
// @implements s-8yqeh5
// @implements s-w1c1et
// #im-85a8d02b
// @tested-by #it-c2q3wz
// @tested-by #it-d3q4xr
// @tested-by #ut-5o77ty
// @tested-by #ut-y7kcey
// @tested-by #ut-jualjm
const fsInferredLegacyTestKind = ( aModel, aCall, sTestPath ) => {
  const vaCodeRef = aModel.vaCodeRef || aModel.aLines?.vaCodeRef || [];
  const vsTarget = aCall.sUnitId?.startsWith( "t-" )
    ? [ "#" + aCall.sUnitId ]
    : [ aCall.sLegacyUnitId ].filter( Boolean ).map(( sId ) => (
      sTestPath + "#" + sId
    ));
  const vaRef = vaCodeRef.filter(( aRef ) => (
    aRef.sKind === "tested-by" && vsTarget.includes( aRef.sTarget )
  ));
  if( vaRef.length === 0 || vaRef.some(( aRef ) => aRef.sReason !== null )){
    return null;
  }
  const vaImpl = vaCodeRef.filter(( aRef ) => (
    aRef.sKind === "implements" && aRef.sReason === null
  ));
  const maRegion = new Map();
  vaRef.forEach(( aRef ) => vaImpl.filter(( aImpl ) => (
    ( aImpl.sPathCode || aImpl.sPath ) === ( aRef.sPathCode || aRef.sPath )
      && aImpl.nSourceStartLine < aRef.nSourceEndLine
      && aImpl.nSourceEndLine > aRef.nSourceStartLine
  )).forEach(( aImpl ) => {
    const sPath = aImpl.sPathCode || aImpl.sPath;
    const sKey = JSON.stringify([
      sPath, aImpl.nSourceStartLine, aImpl.nSourceEndLine
    ]);
    maRegion.set( sKey, { sPath, nStart: aImpl.nSourceStartLine,
      nEnd: aImpl.nSourceEndLine });
  }));
  if( maRegion.size === 0 ){ return null; }
  const aModules = faModules( aModel );
  const vsModule = new Set();
  for( const aRegion of maRegion.values()){
    const vaMatch = aModules.modules.filter(( aModule ) => (
      ( aModule.implementation_groups || []).some(( aGroup ) => (
        aGroup.path === aRegion.sPath
          && aGroup.start_line === aRegion.nStart
          && aGroup.end_line === aRegion.nEnd
      ))
    ));
    if( vaMatch.length !== 1 ){ return null; }
    vsModule.add( vaMatch[ 0 ].id );
  }
  return maRegion.size === 1 && vsModule.size === 1
    ? "unit" : "integration";
};

// @implements s-ph4exx
// @implements s-5nuz89
// @implements s-taoc14
// @implements s-b1hxck
// @implements s-5hx2m3
// @implements s-m6o3w8
// @implements s-96pfa4
// @implements s-noboua
// @implements s-v7zzs5
// @implements s-9cq3pa
// #im-5f0a61df
// @tested-by #ut-p6crb0
// @tested-by #it-61yis3
// @tested-by #it-i644u6
// @tested-by #it-2fsud7
// @tested-by #ut-l0j5mo
// @tested-by #ut-245753
// @tested-by #ut-mhb7y5
const faAssignTestIdentity = ( reader, aModel, minter ) => {
  const maLegacyTarget = new Map();
  const vsOutput = [];
  const fsTestIdentityMarker = ( sId ) => `{#${sId}}`;
  aModel.vaTestParsed.forEach(( aTest ) => {
    let sText = aTest.sText;
    const vaEdit = [];
    const vaSideMarkerEdit = [];
    const vaSideMarkerAdd = [];
    const aLanguage = faLanguageForPath( aTest.sPath, sText );
    aTest.vaCall.filter(( aCall ) => aCall.sKind === "test" )
      .forEach(( aCall ) => {
        const vaIdentity = aCall.vaIdentity;
        const aMarker = vaIdentity.length === 1 ? vaIdentity[ 0 ] : null;
        let sId = aMarker?.sId || null;
        let sKind = aMarker?.sKind || null;
        if( aMarker?.bLegacy ){
          sKind ||= fsInferredLegacyTestKind( aModel, aCall, aTest.sPath );
          if( sKind !== null ){
            const sBody = aMarker.sId === "t-?" ? minter.fsId(
              sKind === "unit" ? "ut" : "it"
            ).slice( 3 ) : aMarker.sId.slice( 2 );
            sId = ( sKind === "unit" ? "ut-" : "it-" ) + sBody;
            if( aMarker.bSide ){
              vaSideMarkerEdit.push({ aMarker, sId });
            }
            else{
              vaEdit.push({ nStart: aMarker.nStart,
                nEnd: aMarker.nStart + aMarker.sText.length,
                sText: fsTestIdentityMarker( sId ), sId });
            }
            maLegacyTarget.set( "#" + aMarker.sId, "#" + sId );
          }
          else{
            vsOutput.push( aTest.sPath + ":" + aCall.nFirstLine
              + "  #" + aMarker.sId
              + "  requires human kind classification\n" );
          }
        }
        else if( aMarker !== null && !aMarker.bWell
          && /^(?:ut|it)-\?$/.test( aMarker.sId )
        ){
          const sPrefix = aMarker.sId.startsWith( "ut-?" ) ? "ut" : "it";
          sId = minter.fsId( sPrefix );
          if( aMarker.bSide ){
            vaSideMarkerEdit.push({ aMarker, sId });
          }
          else{
            vaEdit.push({ nStart: aMarker.nStart,
              nEnd: aMarker.nStart + aMarker.sText.length,
              sText: fsTestIdentityMarker( sId ), sId });
          }
        }
        else if( aMarker === null && vaIdentity.length === 0 ){
          const sKind = fsInferredLegacyTestKind(
            aModel, aCall, aTest.sPath
          );
          if( sKind !== null ){
            sId = minter.fsId( sKind === "unit" ? "ut" : "it" );
            if( aTest.bSide ){
              vaSideMarkerAdd.push({ aCall, sId });
            }
            else{
              vaEdit.push({ aCall, sId });
            }
          }
        }
        if( sId !== null && /^(?:ut|it)-/.test( sId )
          && aCall.sLegacyUnitId
        ){
          maLegacyTarget.set(
            aTest.sPath + "#" + aCall.sLegacyUnitId, "#" + sId
          );
        }
        if( vaEdit.some(( aEdit ) => aEdit.sId === sId )
          || vaSideMarkerEdit.some(( aEdit ) => aEdit.sId === sId )
        ){
          vsOutput.push( aTest.sPath + ":" + aCall.nFirstLine
            + "  " + sId + "\n" );
        }
      });
    vaEdit.sort(( aA, aB ) => (
      ( aB.nStart ?? aB.aCall.nStart ) - ( aA.nStart ?? aA.aCall.nStart )
    )).forEach(( aEdit ) => {
      if( aEdit.aCall !== undefined ){
        if( typeof aLanguage?.fInsertTestIdentity !== "function" ){
          throw new Error(
            "no test identity marker insertion is defined for " + aTest.sPath
          );
        }
        sText = aLanguage.fInsertTestIdentity( sText, aEdit.aCall, aEdit.sId );
      }
      else{
        sText = sText.slice( 0, aEdit.nStart ) + aEdit.sText
          + sText.slice( aEdit.nEnd );
      }
    });
    if( aTest.bSide && vaSideMarkerEdit.length + vaSideMarkerAdd.length > 0 ){
      const vsLine = sText.split( "\n" );
      const vnLineMap = aTest.vnLineMap.slice();
      vaSideMarkerEdit.forEach(({ aMarker, sId }) => {
        const aDirective = aTest.vaOverlayDirective.find(( aEntry ) => (
          aEntry.nVirtualLine === aMarker.nLine
        ));
        if( aDirective === undefined ){
          throw new Error( "test identity sidecar marker lost its source line" );
        }
        vsLine[ aDirective.nVirtualLine - 1 ] = fsTestIdentityMarker( sId );
      });
      const anLine = vaSideMarkerAdd.map(({ aCall }) => aCall.nLine );
      if( new Set( anLine ).size !== anLine.length ){
        throw new Error(
          "cannot assign sidecar identities to multiple test units on one line"
        );
      }
      vaSideMarkerAdd.sort(( aA, aB ) => aB.aCall.nLine - aA.aCall.nLine )
        .forEach(({ aCall, sId }) => {
          vsLine.splice( aCall.nLine, 0, fsTestIdentityMarker( sId ));
          vnLineMap.splice( aCall.nLine, 0, null );
        });
      reader.fWriteText( aTest.sPathSidecar, fsDiffForOverlay(
        aTest.sTextTarget, aTest.sPath, vsLine.join( "\n" ), vnLineMap
      ));
    }
    else if( sText !== aTest.sText ){
      reader.fWriteText( aTest.sPath, sText );
    }
  });
  return { maLegacyTarget, vsOutput };
};


const fsProblemForType = ( sId, sType ) => (
  "query: " + sId + " is a line of type " + fsTypeLine( sType ) + "\n"
);

const reIdObservation = /^o-/;

// @implements s-hj6k2p
// #im-2175c8c2
// @tested-by #it-cqme54
// @tested-by #it-4w83tv
// @tested-by #ut-19yx4c
const fzSidObservation = ( reader, sId, fWrite, fWriteErr ) => {
  const aModel = faModelForReader( reader, true );
  const fbSatisfied = faRoots( aModel, fasIdProved( aModel )).fbSatisfied;
  const aSid = faSidObservation(
    faObservationsForModel( aModel, fbSatisfied ),
    sId,
    faKitForModel( aModel, fbSatisfied )
  );
  if( aSid.sErr !== null ){
    fWriteErr( aSid.sErr );
    return 1;
  }
  fWrite( aSid.sOut );
  return 0;
};

// @implements s-trjdbr
// #im-48b317d3
// @tested-by #it-0v53cu
// @tested-by #ut-fsz3da
const faInputForReader = ( reader, vaSpec ) => ({
  sDirRoot: reader.sDirRoot,
  vaSpec,
  vaTest: reader.fvaTest(),
  ...reader.faFilesRead(),
  vaRecord: reader.fvaRecord(),
  fbExists: ( sPath ) => reader.fbExists( sPath ),
  aFiles: reader,
  aObsInput: reader.faObservationInput(),
  aParseCache: reader.aParseCache
});

// @implements s-u88ict
// #im-57ee8983
// @tested-by #ut-e0jh27
// @tested-by #it-d1qs1x
const fsGateRefusalFooter = ( cRefusing ) => (
  "Gate: refused, " + cRefusing + " entries"
);

// @implements s-217nn4
// #im-cab8d4b7
// @tested-by #ut-6qgyog
// @tested-by #it-d1qs1x
const fsGatePassFooter = () => "Gate: pass";

// @implements s-q7m4bx
// #im-d852b1cd
// @tested-by #ut-95i2un
const fsOwnToolPath = ( sName ) => path.join( __dirname, sName );

// @implements s-khw3hm
// #im-bd63e2d1
// @tested-by #ut-5ueqg7
const fasHashForTargets = ( aMarker, hasher ) => Object.fromEntries(
  Array.from( new Set( hasher.aModel.vaCodeRef
    .filter(( aRef ) => aRef.sKind === "checks" && aRef.sReason === null
      && aRef.sId === aMarker.sId )
    .map(( aRef ) => aRef.sPathCode || aRef.sPath )))
    .map(( sTarget ) => [
      sTarget, hasher.fsHashForCheckTarget( sTarget, aMarker.sId )
    ])
);

const {
  fsHtmlEscaped, fsPlainForSpec, fsWhyForCheck, fsOptionHtml, fsCardHtml,
  fsJsonForScript, fsPageForChecks
} = faWorklistPageRenderers({
  asEntityForChar,
  fvtSpanForText,
  asWhyForReason,
  fsPlace,
  fasHashForTargets,
  fsOwnToolPath
});

({ faParseSpec, faParseTest } = faParser({
  fvsKindForLines, fvnLineStart, fvxH2ForLine, fvaBlockForKind, faTextForBlock,
  fsSlugForHeading, fbCompleteForLines, fvaFenceUnclosed, fvaMarkerForBlock,
  fvaUnmarkedForBlocks, faSourceForText, fvaCallForSource, fsPosix,
  fvaTestIdentityMarker, faOwnerForComment, fvaRegionScope, fvaLinkForForm,
  aFormLink, aFormGuard, aFormImplements, fvaRefMisplacedForComment
}));
const { faCreateAnalysis } = require( "./spec-map-analysis.js" );
({ faAnalysis, faMapForModel } = faCreateAnalysis({
  faOwnership, faStatements, fasIdStmtForSpec, fasPathNaming, fasPathLinking,
  faStatementsScoped, faOwnershipScoped, fbCompleteSpec, faUnlinkedForCalls,
  fbInScope, faObsLists
}));
const { faSourceReader } = require( "./spec-map-source.js" );
TreeReader = faSourceReader({
  ConfigReader, sFileConfig, fbPathIgnored, fsPosix, fsPathClean, fbTestPathForLanguage,
  faLanguageForPath, faOverlay, fsDiffForOverlay, fsSidecarTargetState,
  fbFileForLanguages, faRecordForLine, maLanguage, fvaCodeWithoutSuiteFiles
}).TreeReader;

// @implements s-k4md8p
// @tested-by #ut-n8yvnp
// #im-79bd0230
module.exports = {
  fasBodyTaken,
  faStatementsScoped,
  faStatements,
  fasIdStmtForSpec,
  fbCompleteSpec,
  faObsLists,
  fvaUnprovedForModel,
  fvaLegacyTestUnitForScope,
  faResolvedForTestedByRef,
  faMap,
  faAnalysis,
  faMapForModel,
  faLines,
  faListForMarker,
  faKitForModel,
  fvaRefEntry,
  fsPlainForSpec,
  faImplementationIdentityLine,
  faRootForMarker,
  favaConclusionForRefs,
  fsReasonForTargetFound,
  fvaNoCodeForChecks,
  fsSidecarTargetState,
  fsPosix,
  reBlockBullet,
  faLineForId,
  fsCodeTextRetyped,
  faFollowsResolved,
  fasMarkerRoot,
  faTargetForRefId,
  faTargetForRef,
  fsTextForSlug,
  fsTextReplaced,
  fsTokenAssigned,
  fvaMisplacedForFile,
  favaMarkerForBody,
  fvaCodeReferenceForFile,
  fvaCodeReferenceRetyped,
  fvsLineAssignTestSpecificationLinks,
  fvaCallForSource,
  faTokenAt,
  ffsTextIncluded,
  fsWhyForCheck,
  fsProblemForType,
  faTypeLists,
  faCallGuarded,
  faCallProved,
  fasOwnerDerived,
  faTestOwned,
  faLinkResolved,
  fvaStmtUnique,
  fsTestUnitId,
  fsOptionHtml,
  fsCardHtml,
  fsHtmlEscaped,
  fvaEditForSpec,
  fbPathIgnored,
  fzSidObservation,
  fvsLineAssignCode,
  fvaReplaceForInclusions,
  fsRefStamped,
  faScoreForCall,
  fzCompareScore,
  faReplaceForEdit,
  fsOwnToolPath,
  fasHashForTargets,
  fvsPreflightImplementationIdentity,
  fvsLineImplementationIdentity,
  faModelForReader,
  faContextModel,
  faInputForReader,
  faModel,
  faRoots,
  fasIdProved,
  fvaPlaceholderForMarker,
  fsNormal,
  fsCodeNormal,
  fsHashForText,
  fsHashForBytes,
  fvsLineAssignObservations,
  fbLineInHeader,
  fvaFollowsForFile,
  fvaFollowsForScript,
  faFollowsAt,
  fvaMarkerForBlock,
  fsLeadForBlock,
  fvxH2ForLine,
  fsWords,
  faCheckForText,
  faIndexForMarkers,
  faImplementationIdentityState,
  fvaRemovableForTest,
  ftCommentsForCiter,
  fasIdBacked,
  fvnLineStart,
  fnLineAt,
  fvaCallForRe,
  TreeReader,
  ftMaskRust,
  ftMaskForPath,
  fsNormalForFile,
  fsSlugForHeading,
  faSourceForText,
  faResolvedForCodeRef,
  faLanguageForPath,
  fbFileForLanguages,
  maLanguage,
  faOwnerForComment,
  faRefMisplacedAt,
  fvaSidecarLine,
  fvaCodeReferenceForSide,
  fvaFenceUnclosed,
  reTargetId,
  reTargetSlug,
  reTargetCollection,
  reTargetPath,
  reRefLabel,
  fbLineInSpan,
  fvsOpenAfter,
  fsTextForUse,
  fvaUseForTerm,
  reMarkerToken,
  fvsKindForLines,
  fvaBlockForKind,
  fnColForLine,
  faTextForBlock,
  faCheckForMarker,
  faProgramForPath,
  faCallBelowRun,
  faRegionIndent,
  fvaRegionScope,
  fbLineRunWhole,
  ftCommentAt,
  fnAfterGroup,
  fnAfterTemplate,
  fnAfterTable,
  fnAfterSticky,
  fnRustBlockEnd,
  fsNameAt,
  ftLiteralAt,
  fvsTargetForMarker,
  fvaTargetForModel,
  fsReasonForTargetForm,
  fsKindForTarget,
  fsPathClean,
  fbCodeTarget,
  fsReasonForSurface,
  faTermForText,
  fvaDefinitionForModel,
  fvaProblemForChecks,
  faTestLinked,
  faTargetResolved,
  fsReasonForForm,
  faRefParsed,
  faInclusionAt,
  faInclusionResolved,
  fvaInclusionForMarker,
  fvaInclusionForText,
  fnOffsetAt,
  faParseSpec,
  fvaStmtForModel,
  faTargetForLabel,
  fvaSpecIncluded,
  faMarkerAt,
  fvaRefMisplacedForComment,
  asEntityForChar,
  faOwnership,
  faOwnershipScoped,
  faParseTest,
  fbShaped,
  fbCompleteForLines,
  fvaIncompleteForSpec,
  fvaUnprovingForSpec,
  faUnlinkedForCalls,
  fbCallUnlinked,
  fbInScope,
  fasPathNaming,
  fasPathLinking,
  faIncomplete,
  fvaIncompleteForTypes,
  fvaUnresolvedForTest,
  TargetHasher,
  fsJsonForScript,
  fsPageForChecks,
  fsGateRefusalFooter,
  fsGatePassFooter,
  faAssignTestIdentity,
  fsInferredLegacyTestKind,
  fbCommentContainsOffset,
  fvaTestIdentityMarker,
  fvaIdentityForCall,
  favaNextForRefs,
  faCycleIndexForGraph,
  faRootRefsCycleMarked,
  faRootRefs,
  fsReasonForRefs,
  fsReasonRetypedForRefs,
  favaMarkerForLabel,
  fvaLabelTwice,
  fvaRootBad,
  fabSatisfiedForMarker,
  fsReasonForInclusion,
  fvaTestIdentityBad,
  fvaNoUnitCoverage,
  fsCompletenessLine,
  fsFingerprintParser,
  IdMinter,
  fvsTermForText,
  fvaCodeReferenceResolved,
  faResolvedForTestedByRef,
  fvaCodeWithoutSuiteFiles,
  fvaUnbackedGuard,
  fvaUnbackedForSpec,
  fvtSpanForText,
  fvnMarkerForText,
  aFilesNone,
  reImplementsText,
  reImplementsLine,
  reImplementsLoose,
  reChecksText,
  reChecksLine,
  reChecksBlock,
  reChecksLoose,
  reOwnerText,
  reOwnerLine,
  reLinkText,
  reLinkLine,
  reLinkLoose,
  aFormLink,
  aFormGuard,
  aFormImplements,
  fvaLinkForForm,
  reLinkPart,
  sReasonPartLink,
  sReasonPartList,
  faProblemForCheck,
  asVerdictReset,
  fsKindForLine,
  fvaRulingForText,
  fsRulingForMarker,
  fvaRulingForMarkers,
  faEditForMarker,
  fsRewritten,
  fsWhyForCheck,
  fvaRulingForBlocks,
  fvaRulingForModel,
  fsReasonForAudienceLabels,
  fbViaPrompt,
  fvsReasonForSupersededBy,
  faMotiveSupersession,
  fsReasonForDuplicateTerm,
  fsKeyForTerm,
  fbBlockEnds,
  fsFenceAfter,
  reFenceOpen,
  fsTypeLine,
  fsOnType,
  fvsReasonForTargets,
  fvaLinkAny,
  sTypeLine,
  sTypeRoot,
  sTypeTargeted,
  asNameForType,
  fvaLineOfType,
  fasMarkerSatisfiedOwn,
  fvaMarkerBad,
  fbTestPathForLanguage,
  asVerdictForFlag,
  asFlagNote,
  fsReasonForImplementsInTest,
  fsReasonForFound,
  fsReasonForLink,
  fsStatusForRecord,
  fbRecordCurrent,
  fsProblemForId,
  fsReasonForTestTargetType,
  fasOwnerForCall,
  fsReasonMalformed,
  fsReasonForParts,
  fvsPartForMarker,
  faSegAt,
  fnOffsetAt,
  fvsReasonForAttr,
  freForTerm,
};
