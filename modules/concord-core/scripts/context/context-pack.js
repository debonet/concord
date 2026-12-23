"use strict";

const nTokenBytes = 4;
const aTypeOrder = { m: 0, s: 1, t: 2, c: 3 };

// @implements s-mx8w34
// #im-c6083206
// @tested-by #ut-jgwpm4
const fvaNodesOrdered = ( vaNode ) => vaNode.sort(( aA, aB ) => (
  aA.nDistance - aB.nDistance
    || aTypeOrder[ aA.sType ] - aTypeOrder[ aB.sType ]
    || ( aA.sType === "m" && aB.sType === "m"
      ? ( aB.nIntentMatch || 0 ) - ( aA.nIntentMatch || 0 ) : 0 )
    || aA.sKey.localeCompare( aB.sKey )
));

// @implements s-hxpbqi
// #im-b495661b
// @tested-by #it-4t2cyh
// @tested-by #ut-2jiyof
const fnEstimateTokens = ( sText ) => Math.ceil(
  Buffer.byteLength( sText, "utf8" ) / nTokenBytes
);

// @implements s-2mr2du
// @tested-by #ut-cu95an
// #im-32961717
const fsFence = ( sText ) => {
  const vnRun = Array.from( sText.matchAll( /`+/g ), ( vs ) => vs[ 0 ].length );
  return "`".repeat( Math.max( 3, ...vnRun.map(( n ) => n + 1 )));
};

// @implements s-7bh252
// @implements s-ocndnd
// @implements s-q9tdw2
// @implements s-h6k4p9
// @tested-by #it-4t2cyh
// @tested-by #ut-xsguag
// @tested-by #ut-rxkf31
// #im-a5191f38
const fsBody = ( aNode ) => {
  if( aNode.sType === "m" ){
    return aNode.aMarker.sTextRaw;
  }
  if( aNode.sType === "s" ){
    return aNode.aMarker.sToken.replace(
      /(s-[a-z0-9]{6})@[a-f0-9]{7}/g, "$1"
    ) + aNode.aMarker.sTextIncluded;
  }
  return aNode.sContent;
};

// @implements s-rq77hv
// @tested-by #it-jtxnfz
// @tested-by #it-4t2cyh
// @tested-by #ut-c8qa75
// #im-0846e88d
const fsSourceLabel = ( aNode ) => (
  aNode.sPath + ( aNode.nLine === undefined ? "" : ":" + aNode.nLine )
);

const fsLocation = ( aNode ) => {
  if( aNode.vaLocation.length === 0 ){ return "";}
  return aNode.vaLocation.map(( aLocation ) => {
    const sAt = ( aLocation.sPath || aNode.sPath ) + ":" + aLocation.nLine;
    const sRange = aLocation.nStartLine === undefined ? ""
      : ` lines ${aLocation.nStartLine}-${aLocation.nEndLine ?? aLocation.nStartLine}`;
    const sExtra = aLocation.sName === undefined ? ""
      : " " + JSON.stringify( aLocation.sName );
    const sIds = aLocation.vsStatement === undefined ? ""
      : " proves/guards " + aLocation.vsStatement.join( "," );
    const sId = aLocation.sId === undefined ? "" : " implements " + aLocation.sId;
    const sRelation = aLocation.sRelation === undefined ? "" : " " + aLocation.sRelation;
    return sAt + sRange + sExtra + sIds + sId + sRelation;
  }).join( "; " );
};

const fsVia = ( aNode ) => {
  const vsVia = aNode.vsVia.slice();
  if( aNode.vsIntentMatch !== undefined ){
    vsVia.unshift( "intent match: " + aNode.vsIntentMatch.join( ", " ));
  }
  return vsVia.length === 0 ? "seed" : vsVia.join( ", " );
};

// @implements s-mttcur
// #im-d18a1b2a
// @tested-by #it-jtxnfz
// @tested-by #ut-m05r3z
const fsIntentMatch = ( aNode ) => aNode.vsIntentMatch === undefined
  ? ""
  : `Intent match: ${aNode.nIntentMatch}/${aNode.nIntentTerms} terms `
    + `(${( aNode.nIntentMatch / aNode.nIntentTerms ).toFixed( 2 )}); `
    + aNode.vsIntentMatch.join( ", " );

// @implements s-rj5i3n
// #im-5f5f8c89
// @tested-by #it-4t2cyh
// @tested-by #ut-djk4jx
const fsPointer = ( aNode ) => (
  `- [${aNode.sType}] ${aNode.sKey}`
  + ( aNode.sKey === aNode.sPath ? "" : ` — ${fsSourceLabel( aNode )}` )
  + ` — distance ${aNode.nDistance} — via ${fsVia( aNode)}`
  + ( fsIntentMatch( aNode ) === "" ? "" : " — " + fsIntentMatch( aNode ))
  + ( fsLocation( aNode ) === "" ? "" : " — " + fsLocation( aNode ))
);

// @implements s-7bh252
// @implements s-hsm1y3
// #im-baf9aac6
// @tested-by #ut-wc5x3t
const fsDetail = ( aNode ) => {
  const sBody = fsBody( aNode );
  const sFence = fsFence( sBody );
  return `### [${aNode.sType}] ${aNode.sKey}\n`
    + `Source: ${fsSourceLabel( aNode )}\n`
    + `Distance: ${aNode.nDistance}; via: ${fsVia( aNode )}\n`
    + ( fsIntentMatch( aNode ) === "" ? "" : fsIntentMatch( aNode ) + "\n" )
    + ( fsLocation( aNode ) === "" ? "" : `Related locations: ${fsLocation( aNode )}\n` )
    + `\n${sFence}\n${sBody}\n${sFence}\n`;
};

// @implements s-iokfxu
// @implements s-1fnspp
// @implements s-2mr2du
// @implements s-csxk1a
// @implements s-iucepc
// @tested-by #ut-z5rq2l
// #im-22d8a00a
const fsPackBody = ( aArgs, vaNode ) => {
  const vaDetail = vaNode.filter(( aNode ) => aNode.bDetail );
  const vaPointer = vaNode.filter(( aNode ) => !aNode.bDetail );
  const sFence = fsFence( aArgs.sIntent );
  const cMatch = vaNode.filter(( aNode ) => aNode.nIntentMatch !== undefined ).length;
  return "# Concord context pack\n\n"
    + "## Metadata\n\n"
    + `Role: ${aArgs.sRole}\nIntent:\n${sFence}\n${aArgs.sIntent}\n${sFence}\n`
    + `Lexical motive candidates: ${cMatch}\n`
    + ( cMatch === 0 ? "No recorded motives matched lexically.\n" : "" )
    + `Budget: ${aArgs.nBudget} estimated tokens\n\n`
    + "## Detailed nodes\n\n"
    + ( vaDetail.length === 0 ? "(none)\n\n"
      : vaDetail.map( fsDetail ).join( "\n" ) + "\n" )
    + "## Pointers\n\n"
    + ( vaPointer.length === 0 ? "(none)\n"
      : "Pointers are references, not reviewed content. "
        + "Read the source before relying on it.\n\n"
        + vaPointer.map( fsPointer ).join( "\n" ) + "\n" );
};

// @implements s-hxpbqi
// #im-186ec2af
// @tested-by #ut-lqp6u6
const faRender = ( aArgs, vaNode ) => {
  let nEstimate = 0;
  let sOut = "";
  for( let n = 0; n < 4; n++ ){
    const sBody = fsPackBody( aArgs, vaNode );
    sOut = sBody.replace(
      `Budget: ${aArgs.nBudget} estimated tokens\n`,
      `Budget: ${aArgs.nBudget} estimated tokens\nEstimated output: ${nEstimate} tokens\n`
    );
    const nNext = fnEstimateTokens( sOut );
    if( nNext === nEstimate ){ break;}
    nEstimate = nNext;
  }
  return { sOut, nEstimate: fnEstimateTokens( sOut ) };
};

// @implements s-iokfxu
// @implements s-1fnspp
// @implements s-iww57t
// @implements s-ujpx7b
// @tested-by #ut-jdqqsn
// @tested-by #ut-ya0m34
// #im-8504eeef
const faSelectDetails = ( aArgs, vaNode ) => {
  vaNode.forEach(( aNode ) => { aNode.bDetail = false; });
  let aPack = faRender( aArgs, vaNode );
  if( aPack.nEstimate > aArgs.nBudget ){
    return {
      sProblem: `budget ${aArgs.nBudget} is too small for the intent and `
        + `pointer manifest; minimum is ${aPack.nEstimate} estimated tokens`
    };
  }
  for( const aNode of vaNode ){
    if( aArgs.sRole === "architect" && [ "t", "c" ].includes( aNode.sType )){
      continue;
    }
    if( aNode.bPointerOnly ){ continue;}
    aNode.bDetail = true;
    const aCandidate = faRender( aArgs, vaNode );
    if( aCandidate.nEstimate <= aArgs.nBudget ){
      aPack = aCandidate;
    }
    else{
      aNode.bDetail = false;
    }
  }
  return { sProblem: null, aPack: faRender( aArgs, vaNode ) };
};

module.exports = {
  fvaNodesOrdered, fnEstimateTokens, fsFence, fsBody, fsSourceLabel,
  fsLocation, fsVia, fsIntentMatch, fsPointer, fsDetail, fsPackBody,
  faRender, faSelectDetails
};
