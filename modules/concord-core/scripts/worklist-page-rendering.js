"use strict";

const fs = require( "fs" );

// @implements s-fcd83b
// @tested-by #ut-v2m6q8
// #im-a10a258e
const asEntityForChar = {
  "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
};

// @implements s-5osko4
// @tested-by #ut-z8m3p4
// #im-676235d4
const asWhyForReason = {
  reworded: "Reworded since its pass on ",
  code: "The code it checks changed since its pass on "
};

// @implements s-g8fb3h
// @tested-by #ut-k5y6r2
// #im-b3497357
const faWorklistPageRenderers = ( aDependencies ) => {
  const {
    asEntityForChar, fvtSpanForText, asWhyForReason,
    fsPlace, fasHashForTargets, fsOwnToolPath
  } = aDependencies;
  const fnRecordResetLast = ( vaRecord ) => vaRecord.findLastIndex((
    aRecord
  ) => aRecord.sVerdict === "reset" );

  // @implements s-4kpjgj
  // @tested-by #ut-9eu092
  // @tested-by #ut-b6h68b
  // #im-843b8ed0
  const fsHtmlEscaped = ( sText ) => String( sText ).replace(
    /[&<>"']/g, ( ch ) => asEntityForChar[ ch ]
  );

  // @implements s-3m5iin
  // @implements s-4kpjgj
  // @tested-by #ut-thsiuo
  // #im-19b35f10
  const fsPlainForSpec = ( sText ) => {
    const vtSpan = fvtSpanForText( sText );
    const asnDelimiter = new Set( vtSpan.flatMap(( tSpan ) => [
      tSpan[ 0 ], tSpan[ 1 ]
    ]));
    let sPlain = "";
    for( let n = 0; n < sText.length; n++ ){
      if( asnDelimiter.has( n )){
        n += vtSpan.find(( tSpan ) => (
          tSpan[ 0 ] === n || tSpan[ 1 ] === n
        ))[ 2 ] - 1;
      }
      else{ sPlain += sText[ n ];}
    }
    return sPlain.split( "**" ).join( "" );
  };

  // @implements s-g8h2jz
  // @tested-by #ut-85oamb
  // #im-153bc0bf
  const fsWhyForCheck = ( aCheck ) => {
    const nReset = fnRecordResetLast( aCheck.vaRecord );
    const aReset = nReset < 0 ? null : aCheck.vaRecord[ nReset ];
    if( aReset === null || aReset.sVerdict !== "reset" ){ return "";}
    const aPass = aCheck.vaRecord.slice( 0, nReset )
      .filter(( aRecord ) => aRecord.sVerdict === "pass" )
      .pop();
    const sWhy = asWhyForReason[ aReset.sReason ];
    return aPass === undefined || sWhy === undefined
      ? ""
      : sWhy + aPass.sDate + ".";
  };

  // @implements s-3m5iin
  // @tested-by #ut-kczxbz
  // #im-9f2e1f2b
  const fsOptionHtml = ( sId, sKey, sHtml ) => (
    "<label class=\"opt\"><input type=\"radio\" name=\"" + sId + "\" value=\""
    + sKey + "\"><span>" + sHtml + "</span></label>"
  );

  // @implements s-3m5iin
  // @implements s-4kpjgj
  // @tested-by #ut-67i2uq
  // #im-b113ed27
  const fsCardHtml = ( aCheck, n, c ) => {
    const sId = aCheck.aMarker.sId;
    const sWhy = fsWhyForCheck( aCheck );
    const sLook = fsHtmlEscaped( fsPlainForSpec( aCheck.sLook ));
    return [
      "<section class=\"q\" data-id=\"" + sId + "\">",
      "<div class=\"num\">CHECK " + ( n + 1 ) + " OF " + c + " · "
        + fsHtmlEscaped( fsPlace( aCheck.aMarker )) + " · " + sId + "</div>",
      sWhy === "" ? "" : "<p class=\"why\">" + fsHtmlEscaped( sWhy ) + "</p>",
      "<p><b>Do:</b> <span class=\"do\">"
        + fsHtmlEscaped( fsPlainForSpec( aCheck.sDo )) + "</span></p>",
      "<p><b>Look for:</b> <span class=\"look\">" + sLook + "</span></p>",
      "<div class=\"opts\">",
      fsOptionHtml( sId, "pass", "Pass — " + sLook ),
      fsOptionHtml( sId, "fail", "Fail" ),
      fsOptionHtml( sId, "unable", "Couldn&#39;t check" ),
      "</div>",
      "<textarea placeholder=\"Note (optional)\"></textarea>",
      "<div class=\"status\"></div>",
      "</section>"
    ].filter( Boolean ).join( "\n" );
  };

  const reCharScriptUnsafe = new RegExp(
    "[<" + String.fromCharCode( 0x2028, 0x2029 ) + "]", "g"
  );

  const fsJsonForScript = ( x ) => JSON.stringify( x ).replace(
    reCharScriptUnsafe,
    ( ch ) => "\\u" + ch.charCodeAt( 0 ).toString( 16 ).padStart( 4, "0" )
  );

  // @implements s-su7q4e
  // @implements s-5406e5
  // @implements s-i5r6dl
  // @implements s-3m5iin
  // @implements s-ezm2c1
  // @implements s-3y9yt4
  // @implements s-q7m4bx
  // @implements s-3q9f1m
  // @tested-by #it-pffp29
  // @tested-by #ut-0bnaeg
  // @tested-by #it-23hvam
  // @tested-by #it-pusi5e
  // @tested-by #ut-pilaqh
  // @tested-by #ut-bkwuok
  // #im-d2bfa506
  const fsPageForChecks = ( sTemplate, sName, vaCheck, hasher ) => {
    const sCards = vaCheck.length === 0
      ? "<p class=\"empty\">Nothing to check.</p>"
      : vaCheck.map(( aCheck, n ) => (
        fsCardHtml( aCheck, n, vaCheck.length )
      )).join( "\n" );
    const sData = fsJsonForScript( vaCheck.map(( aCheck ) => ({
      sId: aCheck.aMarker.sId,
      sHash: aCheck.aMarker.sHash,
      asHashForTarget: fasHashForTargets( aCheck.aMarker, hasher )
    })));
    const sScript = fs.readFileSync(
      fsOwnToolPath( "worklist-page-script.js" ), "utf8"
    );
    return sTemplate.split( "__SCRIPT__" ).join( sScript )
      .split( "__NAME__" ).join( fsHtmlEscaped( sName ))
      .split( "__CARDS__" ).join( sCards )
      .split( "__DATA__" ).join( sData );
  };

  return {
    fsHtmlEscaped, fsPlainForSpec, fsWhyForCheck, fsOptionHtml, fsCardHtml,
    fsJsonForScript, fsPageForChecks
  };
};

module.exports = {
  asEntityForChar, asWhyForReason, faWorklistPageRenderers
};
