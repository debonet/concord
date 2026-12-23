const vaCheck = __DATA__;
const msSend = 3000;
const msNote = 700;
const aAnswerForId = {};
const asIdPending = new Set();
const eBanner = document.getElementById( "banner" );
const eSendState = document.getElementById( "sendstate" );
const eSendNow = document.getElementById( "sendnow" );
const eAnswered = document.getElementById( "answered" );
const eAnsweredList = document.getElementById( "answeredlist" );
const eAnsweredSummary = eAnswered.querySelector( "summary" );
let db = null;
let comments = null;
let sIdThread = null;
let idSend = null;

const feCard = ( sId ) => document.querySelector(
  "section[data-id=\"" + sId + "\"]"
);

const faCheck = ( sId ) => vaCheck.find(( aCheck ) => aCheck.sId === sId );

const fbHashesSame = ( asA, asB ) => {
  const vsA = Object.keys( asA || {});
  return vsA.length === Object.keys( asB ).length
    && vsA.every(( sTarget ) => asA[ sTarget ] === asB[ sTarget ]);
};

const fbAnswerCurrent = ( aAnswer ) => {
  const aCheck = faCheck( aAnswer.sId );
  return aCheck !== undefined
    && aAnswer.sHash === aCheck.sHash
    && fbHashesSame( aAnswer.asHashForTarget, aCheck.asHashForTarget );
};

function fFold( sId ){
  eAnsweredList.appendChild( feCard( sId ));
  eAnswered.hidden = false;
  eAnsweredSummary.textContent = (
    "Already answered (" + eAnsweredList.children.length + ")"
  );
}

function fShowAnswer( aAnswer ){
  const eCard = feCard( aAnswer.sId );
  const eInput = eCard.querySelector(
    "input[value=\"" + aAnswer.sKey + "\"]"
  );
  if( eInput ){ eInput.checked = true;}
  eCard.querySelector( "textarea" ).value = aAnswer.sNote || "";
}

function fStatus( sId, sText, bOk ){
  const eStatus = feCard( sId ).querySelector( ".status" );
  eStatus.textContent = sText;
  eStatus.className = bOk ? "status ok" : "status";
}

function faAnswerForCard( sId ){
  const eCard = feCard( sId );
  const eChecked = eCard.querySelector( "input:checked" );
  const aCheck = faCheck( sId );
  return eChecked === null ? null : {
    sId,
    sHash: aCheck.sHash,
    asHashForTarget: aCheck.asHashForTarget,
    sKey: eChecked.value,
    sNote: eCard.querySelector( "textarea" ).value
  };
}

// @implements s-kglaz5
// @tested-by #ut-9fdgcg
// @tested-by #ut-wps001
// @tested-by #ut-wps002
// @tested-by #ut-8aasii
// @tested-by #ut-j7zuvy
// @tested-by #it-c94c2q
// #im-c78a4a27
async function fpSave( sId ){
  const aAnswer = faAnswerForCard( sId );
  if( aAnswer === null ){ return;}
  aAnswerForId[ sId ] = aAnswer;
  if( !db ){
    fStatus( sId, "Not saved: storage isn't available in this view." );
    return;
  }
  try{
    await db.doc( "answers/" + sId ).set( aAnswer );
    fStatus( sId, "Saved.", true );
    fFold( sId );
    fQueueSend( sId );
  }
  catch( x ){
    fStatus( sId, "Not saved: " + (( x && x.message ) || "try again" ));
  }
}

function fQueueSend( sId ){
  asIdPending.add( sId );
  clearTimeout( idSend );
  eSendState.textContent = "Sending to Claude in a few seconds…";
  idSend = setTimeout(() => fpSend( false ), msSend );
}

function fSendFallback( sText ){
  eSendState.textContent = sText;
  eSendNow.hidden = !comments || asIdPending.size === 0;
}

async function fpsCanSend(){
  try{ return await comments.canSendToClaude();}
  catch( x ){ return "off";}
}

async function fpaSent( sText ){
  if( sIdThread ){
    return comments.sendToClaude({ threadId: sIdThread, text: sText });
  }
  const anchor = await comments.anchorFor( document.querySelector( "main header" ));
  return comments.sendToClaude({ anchor, text: sText });
}

async function fpSend( bButton ){
  if( !asIdPending.size ){ return;}
  if( !comments ){
    fSendFallback( "Claude can't be notified from this view; tell Claude \"updated\"." );
    return;
  }
  const sCan = await fpsCanSend();
  if( sCan !== "available" ){
    fSendFallback( "Sending to Claude isn't available here; tell Claude \"updated\"." );
    return;
  }
  const vaAnswer = Array.from( asIdPending, ( sId ) => aAnswerForId[ sId ]);
  try{
    sIdThread = ( await fpaSent( JSON.stringify( vaAnswer ))).threadId;
    vaAnswer
      .filter(( aAnswer ) => aAnswerForId[ aAnswer.sId ] === aAnswer )
      .forEach(( aAnswer ) => asIdPending.delete( aAnswer.sId ));
    eSendNow.hidden = asIdPending.size === 0;
    eSendState.textContent = "Sent to Claude.";
  }
  catch( x ){
    fSendFallback( bButton
      ? "Not sent (" + (( x && x.code ) || "error" ) + "); tell Claude \"updated\"."
      : "Tap to send your changes to Claude." );
  }
}

document.querySelectorAll( "section[data-id]" ).forEach(( eCard ) => {
  const sId = eCard.dataset.id;
  let idNote = null;
  eCard.querySelectorAll( "input[type=radio]" ).forEach(( eInput ) => {
    eInput.addEventListener( "change", () => fpSave( sId ));
  });
  eCard.querySelector( "textarea" ).addEventListener( "input", () => {
    clearTimeout( idSend );
    clearTimeout( idNote );
    idNote = setTimeout(() => fpSave( sId ), msNote );
  });
});

eSendNow.addEventListener( "click", () => fpSend( true ));

// @implements s-6zslo8
// @tested-by #ut-ykkkwg
// @tested-by #ut-cx6w4n
// @tested-by #ut-wps003
// @tested-by #ut-vbueww
// @tested-by #it-c94c2q
// #im-15726562
( async () => {
  try{ db = await window.claude?.use?.( "db" );}
  catch( x ){ db = null;}
  if( !db ){
    eBanner.textContent = "Saving isn't available here; open this page signed in on claude.ai.";
    return;
  }
  try{
    const aSnap = await db.collection( "answers" ).get();
    ( aSnap.docs || aSnap || []).forEach(( doc ) => {
      const aAnswer = typeof doc.data === "function" ? doc.data() : doc.data;
      if( !aAnswer || !fbAnswerCurrent( aAnswer )){ return;}
      aAnswerForId[ aAnswer.sId ] = aAnswer;
      fShowAnswer( aAnswer );
      fFold( aAnswer.sId );
    });
  }
  catch( x ){
    eBanner.textContent = "Earlier answers could not be read.";
  }
})();

( async () => {
  try{ comments = await window.claude?.use?.( "comments" );}
  catch( x ){ comments = null;}
})();
