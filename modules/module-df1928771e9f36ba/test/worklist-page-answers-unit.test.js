"use strict";

const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );
const babel = require( "@babel/core" );
const fIstanbul = require( "babel-plugin-istanbul" );

const sPathScript = path.join(
  __dirname, "../scripts/worklist-page-script.js"
);
const sScript = fs.readFileSync( sPathScript, "utf8" );
const sTemplate = fs.readFileSync(
  path.join( __dirname, "../scripts/worklist-page.html" ), "utf8"
).replace( "__SCRIPT__", sScript );

const fDom = ( sHtml, aOptions = {}) => {
  const aDom = new JSDOM( sHtml, Object.assign( {}, aOptions, {
    runScripts: "outside-only"
  }));
  const eScript = aDom.window.document.querySelector(
    'script:not([type="application/json"])'
  );
  if( eScript ){
    const sInstrumented = babel.transformSync( eScript.textContent, {
      filename: sPathScript,
      babelrc: false,
      configFile: false,
      plugins: [ fIstanbul ]
    }).code;
    globalThis.__concordCoverageRegisterDynamicSource?.( sPathScript );
    aDom.window.__coverage__ = globalThis.__coverage__;
    new vm.Script( sInstrumented, { filename: sPathScript })
      .runInContext( aDom.getInternalVMContext());
  }
  return aDom;
};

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
  const vaSend = [];
  let cCanSend = 0;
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
    canSendToClaude: async () => {
      cCanSend++;
      if( cCanSend === 3 ){ throw new Error( "offline" ); }
      return "available";
    },
    anchorFor: async () => ({ sAnchor: "header" }),
    sendToClaude: async ( aMessage ) => {
      vaSend.push( aMessage );
      vsComment.push( aMessage.text );
      return { threadId: "thread-1" };
    }
  };
  const sCards = vaCheck.map(( aCheck ) => fsCard( aCheck.sId )).join( "\n" );
  const sHtml = sTemplate
    .replaceAll( "__NAME__", "Unit fixture" )
    .replace( "__CARDS__", sCards )
    .replace( "__DATA__", JSON.stringify( vaCheck ));
  const dom = fDom( sHtml, {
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

  fChoose( "i-answer1", "pass" );
  await fpFlush();
  expect( vaSend[ 1 ]).toMatchObject({ threadId: "thread-1" });
  expect( vsComment ).toHaveLength( 2 );

  fChoose( "i-answer1", "fail" );
  await fpFlush();
  expect( dom.window.document.getElementById( "sendstate" ).textContent )
    .toContain( "Sending to Claude isn't available here" );
  dom.window.close();
});

// @proves s-kglaz5
/* {#ut-8aasii} */ test( "reports unavailable storage when a human tries to save", async () => {
  const aCheck = { sId: "i-no-db", sHash: "check-no-db", asHashForTarget: {} };
  const sHtml = sTemplate.replaceAll( "__NAME__", "Unit fixture" )
    .replace( "__CARDS__", fsCard( aCheck.sId ))
    .replace( "__DATA__", JSON.stringify([ aCheck ]) );
  const dom = fDom( sHtml, {
    beforeParse: ( window ) => { window.claude = { use: async () => null }; }
  });
  for( let n = 0; n < 12; n++ ){
    await new Promise(( fResolve ) => setImmediate( fResolve ));
  }
  const eInput = dom.window.document.querySelector(
    'input[name="i-no-db"][value="pass"]'
  );
  eInput.checked = true;
  eInput.dispatchEvent( new dom.window.Event( "change", { bubbles: true }));
  for( let n = 0; n < 12; n++ ){
    await new Promise(( fResolve ) => setImmediate( fResolve ));
  }
  expect( dom.window.document.querySelector( "#banner" ).textContent )
    .toContain( "Saving isn't available here" );
  expect( dom.window.document.querySelector(
    'section[data-id="i-no-db"] .status'
  ).textContent ).toBe( "Not saved: storage isn't available in this view." );
  dom.window.close();
});

// @proves s-kglaz5
/* {#ut-j7zuvy} */ test( "keeps a comment available for retry when notification fails", async () => {
  const aCheck = { sId: "i-send-fail", sHash: "check-send", asHashForTarget: {} };
  const aTimer = new Map();
  let nTimer = 0;
  const db = {
    doc: () => ({ set: async () => {} }),
    collection: () => ({ get: async () => ({ docs: [] }) })
  };
  const comments = {
    canSendToClaude: async () => "available",
    anchorFor: async () => ({ sAnchor: "header" }),
    sendToClaude: async () => { throw { code: "offline" }; }
  };
  const sHtml = sTemplate.replaceAll( "__NAME__", "Unit fixture" )
    .replace( "__CARDS__", fsCard( aCheck.sId ))
    .replace( "__DATA__", JSON.stringify([ aCheck ]) );
  const dom = fDom( sHtml, {
    beforeParse: ( window ) => {
      window.claude = { use: async ( sName ) => ({ db, comments })[ sName ] };
      window.setTimeout = ( fCallback ) => {
        nTimer++;
        aTimer.set( nTimer, fCallback );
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
  await fpSettle();
  const eInput = dom.window.document.querySelector(
    'input[name="i-send-fail"][value="pass"]'
  );
  eInput.checked = true;
  eInput.dispatchEvent( new dom.window.Event( "change", { bubbles: true }));
  await fpSettle();
  const vfTimer = Array.from( aTimer.values());
  aTimer.clear();
  vfTimer.forEach(( fTimer ) => fTimer());
  await fpSettle();
  const eSendNow = dom.window.document.getElementById( "sendnow" );
  expect( eSendNow.hidden ).toBe( false );
  eSendNow.click();
  await fpSettle();
  expect( dom.window.document.getElementById( "sendstate" ).textContent )
    .toContain( "Not sent (offline)" );
  expect( eSendNow.hidden ).toBe( false );
  dom.window.close();
});

// @proves s-6zslo8
/* {#ut-vbueww} */ test( "loads legacy snapshot arrays and skips answers without current checks", async () => {
  const aCurrent = { sId: "i-array-current", sHash: "array-hash",
    asHashForTarget: {}, sKey: "pass", sNote: "Stored" };
  const db = {
    collection: () => ({ get: async () => [
      { data: aCurrent }, { data: { sId: "i-removed", sHash: "old" }}
    ] })
  };
  const aCheck = { sId: aCurrent.sId, sHash: aCurrent.sHash,
    asHashForTarget: aCurrent.asHashForTarget };
  const sHtml = sTemplate.replaceAll( "__NAME__", "Unit fixture" )
    .replace( "__CARDS__", fsCard( aCheck.sId ))
    .replace( "__DATA__", JSON.stringify([ aCheck ]) );
  const dom = fDom( sHtml, {
    beforeParse: ( window ) => {
      window.claude = { use: async ( sName ) => sName === "db" ? db : null };
    }
  });
  for( let n = 0; n < 12; n++ ){
    await new Promise(( fResolve ) => setImmediate( fResolve ));
  }
  expect( dom.window.document.querySelector(
    '#answeredlist section[data-id="i-array-current"] textarea'
  ).value ).toBe( "Stored" );
  expect( dom.window.document.querySelector(
    '#answeredlist section[data-id="i-removed"]'
  )).toBeNull();
  dom.window.close();
});

// @proves s-6zslo8
/* {#ut-ykkkwg} */ test( "loads current saved answers into the collapsed Already answered group", async () => {
  const vaCheck = [
    { sId: "i-current", sHash: "check-current", asHashForTarget: { "src/a.js": "code-a" } },
    { sId: "i-stale", sHash: "check-stale", asHashForTarget: { "src/b.js": "code-b" } },
    { sId: "i-target-stale", sHash: "check-target", asHashForTarget: { "src/c.js": "code-new" } }
  ];
  const vaSaved = [
    {
      sId: "i-current", sHash: "check-current",
      asHashForTarget: { "src/a.js": "code-a" }, sKey: "pass", sNote: "Looks good"
    },
    {
      sId: "i-stale", sHash: "old-check", asHashForTarget: { "src/b.js": "code-b" },
      sKey: "fail", sNote: "Outdated answer"
    },
    {
      sId: "i-target-stale", sHash: "check-target",
      asHashForTarget: { "src/c.js": "code-old" }, sKey: "fail",
      sNote: "The checked code changed"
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
  const dom = fDom( sHtml, {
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
  expect( eList.querySelector( 'section[data-id="i-target-stale"]' )).not.toBeNull();
  expect( eAnswered.querySelector( 'section[data-id="i-target-stale"]' )).toBeNull();
  dom.window.close();
});

// @proves s-6zslo8
/* {#ut-cx6w4n} */ test( "treats rejected service initialization as unavailable", async () => {
  const sHtml = sTemplate.replaceAll( "__NAME__", "Unit fixture" )
    .replace( "__CARDS__", fsCard( "i-service-error" ))
    .replace( "__DATA__", JSON.stringify([{
      sId: "i-service-error", sHash: "service-hash", asHashForTarget: {}
    }]) );
  const dom = fDom( sHtml, {
    beforeParse: ( window ) => {
      window.claude = { use: async () => { throw new Error( "service offline" ); }};
    }
  });
  for( let n = 0; n < 12; n++ ){
    await new Promise(( fResolve ) => setImmediate( fResolve ));
  }
  expect( dom.window.document.getElementById( "banner" ).textContent )
    .toContain( "Saving isn't available here" );
  const eInput = dom.window.document.querySelector(
    'input[name="i-service-error"][value="pass"]'
  );
  eInput.checked = true;
  eInput.dispatchEvent( new dom.window.Event( "change", { bubbles: true }));
  for( let n = 0; n < 12; n++ ){
    await new Promise(( fResolve ) => setImmediate( fResolve ));
  }
  expect( dom.window.document.querySelector(
    'section[data-id="i-service-error"] .status'
  ).textContent ).toContain( "storage isn't available" );
  dom.window.close();
});

// @proves s-kglaz5
/* {#ut-wps001} */ test( "shows a write failure without folding or reporting an answer as saved", async () => {
  const aCheck = {
    sId: "i-write-fail", sHash: "check-write", asHashForTarget: {}
  };
  const fSet = jest.fn(async () => {
    throw new Error( "storage offline" );
  });
  const db = {
    doc: () => ({ set: fSet }),
    collection: () => ({ get: async () => ({ docs: [] }) })
  };
  const sHtml = sTemplate.replaceAll( "__NAME__", "Unit fixture" )
    .replace( "__CARDS__", fsCard( aCheck.sId ))
    .replace( "__DATA__", JSON.stringify([ aCheck ]) );
  const dom = fDom( sHtml, {
    beforeParse: ( window ) => {
      window.claude = { use: async ( sName ) => sName === "db" ? db : null };
    }
  });
  const fpSettle = async () => {
    for( let n = 0; n < 12; n++ ){
      await new Promise(( fResolve ) => setImmediate( fResolve ));
    }
  };

  await fpSettle();
  const eInput = dom.window.document.querySelector(
    'input[name="i-write-fail"][value="fail"]'
  );
  eInput.checked = true;
  eInput.dispatchEvent( new dom.window.Event( "change", { bubbles: true }));
  await fpSettle();

  expect( fSet ).toHaveBeenCalledWith(expect.objectContaining({
    sId: "i-write-fail", sHash: "check-write", sKey: "fail"
  }));
  expect( dom.window.document.querySelector(
    'section[data-id="i-write-fail"] .status'
  )).toMatchObject({ textContent: "Not saved: storage offline", className: "status" });
  expect( dom.window.document.getElementById( "answered" ).hidden ).toBe( true );
  dom.window.close();
});

// @proves s-kglaz5
/* {#ut-wps002} */ test( "keeps a saved answer pending when the comment service is unavailable", async () => {
  const aCheck = {
    sId: "i-comment-offline", sHash: "check-comment", asHashForTarget: {}
  };
  const fSet = jest.fn(async () => {});
  const db = {
    doc: () => ({ set: fSet }),
    collection: () => ({ get: async () => ({ docs: [] }) })
  };
  const aTimer = new Map();
  let nTimer = 0;
  const sHtml = sTemplate.replaceAll( "__NAME__", "Unit fixture" )
    .replace( "__CARDS__", fsCard( aCheck.sId ))
    .replace( "__DATA__", JSON.stringify([ aCheck ]) );
  const dom = fDom( sHtml, {
    beforeParse: ( window ) => {
      window.claude = { use: async ( sName ) => sName === "db" ? db : null };
      window.setTimeout = ( fCallback ) => {
        nTimer++;
        aTimer.set( nTimer, fCallback );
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

  await fpSettle();
  const eInput = dom.window.document.querySelector(
    'input[name="i-comment-offline"][value="pass"]'
  );
  eInput.checked = true;
  eInput.dispatchEvent( new dom.window.Event( "change", { bubbles: true }));
  await fpSettle();
  const vfTimer = Array.from( aTimer.values());
  aTimer.clear();
  vfTimer.forEach(( fTimer ) => fTimer());
  await fpSettle();

  expect( fSet ).toHaveBeenCalledTimes( 1 );
  expect( dom.window.document.getElementById( "sendstate" ).textContent )
    .toBe( 'Claude can\'t be notified from this view; tell Claude "updated".' );
  expect( dom.window.document.getElementById( "sendnow" ).hidden ).toBe( true );
  dom.window.close();
});

// @proves s-6zslo8
/* {#ut-wps003} */ test( "reports when stored answers cannot be read", async () => {
  const aCheck = {
    sId: "i-load-fail", sHash: "check-load", asHashForTarget: {}
  };
  const db = {
    collection: () => ({
      get: async () => { throw new Error( "storage offline" ); }
    })
  };
  const sHtml = sTemplate.replaceAll( "__NAME__", "Unit fixture" )
    .replace( "__CARDS__", fsCard( aCheck.sId ))
    .replace( "__DATA__", JSON.stringify([ aCheck ]) );
  const dom = fDom( sHtml, {
    beforeParse: ( window ) => {
      window.claude = { use: async ( sName ) => sName === "db" ? db : null };
    }
  });
  for( let n = 0; n < 12; n++ ){
    await new Promise(( fResolve ) => setImmediate( fResolve ));
  }

  expect( dom.window.document.getElementById( "banner" ).textContent )
    .toBe( "Earlier answers could not be read." );
  expect( dom.window.document.getElementById( "answered" ).hidden ).toBe( true );
  expect( dom.window.document.querySelector(
    'section[data-id="i-load-fail"]'
  )).not.toBeNull();
  dom.window.close();
});
