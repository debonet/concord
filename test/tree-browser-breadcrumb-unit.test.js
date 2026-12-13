const fs = require( "fs" );
const path = require( "path" );
const vm = require( "vm" );
const { JSDOM } = require( "jsdom" );

const sBrowser = fs.readFileSync(
  path.join( __dirname, "..", "scripts", "tree-browser.js" ), "utf8"
);
const nStart = sBrowser.indexOf( "const fRenderBreadcrumb = () => {" );
const nEnd = sBrowser.indexOf( "\n};", nStart ) + 3;
const sFunction = sBrowser.slice( nStart, nEnd );

const faHarness = ( vaBreadcrumb ) => {
  const aDom = new JSDOM( "<nav id='breadcrumbs'><ol></ol></nav>" );
  const vaSelected = [];
  const aContext = {
    document: aDom.window.document,
    vaBreadcrumb,
    maNode: new Map( vaBreadcrumb.map(( sId ) => {
      const [ sType, sKey ] = sId.split( ":" );
      return [ sId, { id: sId, sType, sKey, sText: "snippet " + sKey } ];
    })),
    fe( sTag, sText ){
      const e = aDom.window.document.createElement( sTag );
      if( sText !== null && sText !== undefined ){
        e.textContent = sText;
      }
      return e;
    },
    fsNodeTagLabel: ( aNode ) => "#" + aNode.sKey,
    fApplyModuleTagColor: () => {},
    fSelectNode: ( ...vaArg ) => vaSelected.push( vaArg ),
    module: { exports: {} }
  };
  vm.runInNewContext( sFunction + "\nmodule.exports = fRenderBreadcrumb;", aContext );
  return { aDom, fRenderBreadcrumb: aContext.module.exports, vaSelected };
};

// @proves s-fjsmy1
// @proves s-idz0d3
/* {#ut-ozjd2j} */ test( "breadcrumbs keep the motive or recent nodes and label nodes with tags", () => {
  const aWithMotive = faHarness([
    "m:origin", "s:middle", "tu:test-one", "c:file-one", "s:last-spec", "impl:current"
  ]);
  aWithMotive.fRenderBreadcrumb();
  const eMotiveList = aWithMotive.aDom.window.document.querySelector( "ol" );
  expect( Array.from( eMotiveList.children, ( e ) => e.textContent )).toEqual([
    "#origin", "…", "#last-spec", "#current"
  ]);
  expect( eMotiveList.querySelector( '[aria-label="Earlier navigation steps omitted"]' ))
    .not.toBeNull();
  expect( eMotiveList.lastElementChild.firstElementChild.getAttribute( "aria-current" ))
    .toBe( "page" );
  expect( eMotiveList.textContent ).not.toContain( "snippet" );
  eMotiveList.querySelector( "button" ).click();
  expect( aWithMotive.vaSelected ).toEqual([
    [ "m:origin", { bPushHistory: true, vaBreadcrumb: [ "m:origin" ] } ]
  ]);

  const aWithoutMotive = faHarness([
    "s:first", "s:second", "s:third", "c:fourth", "ut:current"
  ]);
  aWithoutMotive.fRenderBreadcrumb();
  expect( Array.from(
    aWithoutMotive.aDom.window.document.querySelector( "ol" ).children,
    ( e ) => e.textContent
  )).toEqual([ "…", "#third", "#fourth", "#current" ]);
});
