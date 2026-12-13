"use strict";

const fs = require( "fs" );
const path = require( "path" );
const { JSDOM } = require( "jsdom" );

const sTemplate = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "worklist-page.html" ), "utf8"
).replace( "__SCRIPT__", fs.readFileSync(
  path.join( __dirname, "..", "scripts", "worklist-page-script.js" ), "utf8"
));

const fsCard = ( sId ) => `<details><summary>Check</summary>
  <section data-id="${sId}">
    <input type="radio" name="${sId}" value="pass">
    <input type="radio" name="${sId}" value="fail">
    <input type="radio" name="${sId}" value="unable">
    <textarea></textarea><div class="status"></div>
  </section>
</details>`;

// @proves s-kglaz5
/* {#ut-9fdgcg} */ test( "saves answer state and sends the changed answers as one delayed comment", async () => {
  const vaCheck = [ "i-answer1", "i-answer2" ].map(( sId, n ) => ({
    sId, sHash: "check-hash-" + n, asHashForTarget: { [ "s-" + n ]: "hash-" + n }
  }));
  const asStore = {};
  const vsComment = [];
  const vmsDelay = [];
  const aTimer = new Map();
  let nTimer = 0;
  const db = {
    doc: ( sPath ) => ({
      set: async ( aValue ) => {
        asStore[ sPath ] = JSON.parse( JSON.stringify( aValue ));
      }
    }),
    collection: () => ({ get: async () => ({ docs: [] }) })
  };
  const comments = {
    canSendToClaude: async () => "available",
    anchorFor: async () => ({ sAnchor: "header" }),
    sendToClaude: async ( aMessage ) => {
      vsComment.push( aMessage.text );
      return { threadId: "thread-1" };
    }
  };
  const sCards = vaCheck.map(( aCheck ) => fsCard( aCheck.sId )).join( "\n" );
  const sHtml = sTemplate
    .replaceAll( "__NAME__", "Unit fixture" )
    .replace( "__CARDS__", sCards )
    .replace( "__DATA__", JSON.stringify( vaCheck ));
  const dom = new JSDOM( sHtml, {
    runScripts: "dangerously",
    beforeParse: ( window ) => {
      window.claude = { use: async ( sName ) => ({ db, comments })[ sName ] };
      window.setTimeout = ( fCallback, msDelay ) => {
        nTimer++;
        aTimer.set( nTimer, fCallback );
        vmsDelay.push( msDelay );
        return nTimer;
      };
      window.clearTimeout = ( nId ) => aTimer.delete( nId );
    }
  });
  const fpSettle = async () => {
    for( let n = 0; n < 12; n++ ){
      await new Promise(( fResolve ) => setImmediate( fResolve ));
    }
  };
  const fpFlush = async () => {
    await fpSettle();
    while( aTimer.size > 0 ){
      const vfTimer = Array.from( aTimer.values());
      aTimer.clear();
      vfTimer.forEach(( fTimer ) => fTimer());
      await fpSettle();
    }
  };
  const fChoose = ( sId, sValue ) => {
    const eInput = dom.window.document.querySelector(
      `input[name="${sId}"][value="${sValue}"]`
    );
    eInput.checked = true;
    eInput.dispatchEvent( new dom.window.Event( "change", { bubbles: true }));
  };

  await fpSettle();
  fChoose( "i-answer1", "fail" );
  fChoose( "i-answer2", "pass" );
  await fpSettle();
  const eNote = dom.window.document.querySelector(
    'section[data-id="i-answer1"] textarea'
  );
  eNote.value = "The expected result did not occur.";
  eNote.dispatchEvent( new dom.window.Event( "input", { bubbles: true }));
  await fpFlush();

  expect( asStore[ "answers/i-answer1" ]).toEqual({
    sId: "i-answer1", sHash: "check-hash-0", asHashForTarget: { "s-0": "hash-0" },
    sKey: "fail", sNote: "The expected result did not occur."
  });
  expect( asStore[ "answers/i-answer2" ]).toEqual({
    sId: "i-answer2", sHash: "check-hash-1", asHashForTarget: { "s-1": "hash-1" },
    sKey: "pass", sNote: ""
  });
  expect( vmsDelay ).toContain( 3000 );
  expect( vsComment ).toHaveLength( 1 );
  expect( JSON.parse( vsComment[ 0 ])).toEqual([
    asStore[ "answers/i-answer1" ], asStore[ "answers/i-answer2" ]
  ]);
  dom.window.close();
});

// @proves s-6zslo8
/* {#ut-ykkkwg} */ test( "loads current saved answers into the collapsed Already answered group", async () => {
  const vaCheck = [
    { sId: "i-current", sHash: "check-current", asHashForTarget: { "src/a.js": "code-a" } },
    { sId: "i-stale", sHash: "check-stale", asHashForTarget: { "src/b.js": "code-b" } }
  ];
  const vaSaved = [
    {
      sId: "i-current", sHash: "check-current",
      asHashForTarget: { "src/a.js": "code-a" }, sKey: "pass", sNote: "Looks good"
    },
    {
      sId: "i-stale", sHash: "old-check", asHashForTarget: { "src/b.js": "code-b" },
      sKey: "fail", sNote: "Outdated answer"
    }
  ];
  const db = {
    collection: () => ({
      get: async () => ({ docs: vaSaved.map(( aAnswer ) => ({ data: () => aAnswer })) })
    })
  };
  const sCards = vaCheck.map(( aCheck ) => `<section class="q" data-id="${aCheck.sId}">
    <input type="radio" name="${aCheck.sId}" value="pass">
    <input type="radio" name="${aCheck.sId}" value="fail">
    <input type="radio" name="${aCheck.sId}" value="unable">
    <textarea></textarea><div class="status"></div>
  </section>`).join( "\n" );
  const sHtml = sTemplate
    .replaceAll( "__NAME__", "Unit fixture" )
    .replace( "__CARDS__", sCards )
    .replace( "__DATA__", JSON.stringify( vaCheck ));
  const dom = new JSDOM( sHtml, {
    runScripts: "dangerously",
    beforeParse: ( window ) => {
      window.claude = { use: async ( sName ) => sName === "db" ? db : null };
    }
  });
  for( let n = 0; n < 12; n++ ){
    await new Promise(( fResolve ) => setImmediate( fResolve ));
  }

  const eAnswered = dom.window.document.getElementById( "answered" );
  const eList = dom.window.document.getElementById( "list" );
  const eAnsweredCard = dom.window.document.querySelector(
    '#answeredlist section[data-id="i-current"]'
  );
  expect( eAnswered.hidden ).toBe( false );
  expect( eAnswered.open ).toBe( false );
  expect( eAnswered.querySelector( "summary" ).textContent )
    .toBe( "Already answered (1)" );
  expect( eAnsweredCard.querySelector( 'input[value="pass"]' ).checked ).toBe( true );
  expect( eAnsweredCard.querySelector( "textarea" ).value ).toBe( "Looks good" );
  expect( eList.querySelector( 'section[data-id="i-current"]' )).toBeNull();
  expect( eList.querySelector( 'section[data-id="i-stale"]' )).not.toBeNull();
  expect( eAnswered.querySelector( 'section[data-id="i-stale"]' )).toBeNull();
  dom.window.close();
});
