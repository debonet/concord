const aGraph = JSON.parse( document.getElementById( "graph-data" ).textContent );
const maNode = new Map( aGraph.vaNode.map(( aNode ) => [ aNode.id, aNode ]));
const maSource = new Map(( aGraph.vaSource || []).map(( aSource ) => [ aSource.sPath, aSource ]));
const maModuleColorsByNode = new Map();
const fAddNodeModuleColor = ( sNodeId, sColor ) => {
  const vaColor = maModuleColorsByNode.get( sNodeId ) || [];
  if( !vaColor.includes( sColor )){ vaColor.push( sColor );}
  maModuleColorsByNode.set( sNodeId, vaColor );
};
// @implements s-zamzro
// #im-7e27fff2
// @tested-by #ut-iogswj
( aGraph.vaModule || []).forEach(( aModule ) => {
  const vsSpec = new Set( aModule.specification_ids || [] );
  const vsCodePath = new Set( aModule.files || [] );
  const vaGroup = aModule.implementation_groups || [];
  const vsTestUnit = new Set( vaGroup.flatMap(( aGroup ) => [
    ...( aGroup.test_unit_ids || []),
    ...( aGroup.integration_test_unit_ids || []),
    ...( aGroup.unclassified_test_unit_ids || [])
  ])
    .map(( sId ) => sId.replace( /^#/, "" )));
  const vsTestPath = new Set( vaGroup.flatMap(( aGroup ) => aGroup.test_paths || []) );
  aGraph.vaNode.forEach(( aNode ) => {
    const sPath = aNode.sSourcePath || aNode.sPath;
    const sKey = aNode.sKey.replace( /^#/, "" );
    if( aNode.sType === "s" && vsSpec.has( sKey )
      || [ "c", "impl" ].includes( aNode.sType ) && vsCodePath.has( sPath )
      || aNode.sType === "tu" && vsTestUnit.has( sKey )
      || aNode.sType === "t" && vsTestPath.has( sPath )
    ){
      fAddNodeModuleColor( aNode.id, aModule.color );
    }
  });
});
// @implements s-128xqn
// @implements s-gafito
// @implements s-qt3jkb
// #im-17880e08
// @tested-by #it-8hc1tm
// @tested-by #ut-kl9sl6
const faColorRgb = ( sColor ) => {
  const aHex = /^#([0-9a-f]{6})$/i.exec( sColor );
  if( aHex ){
    const sHex = aHex[ 1 ];
    return [ 0, 2, 4 ].map(( nAt ) => parseInt( sHex.slice( nAt, nAt + 2 ), 16 ));
  }
  const aHsl = /^hsl\(\s*(\d+(?:\.\d+)?)\s+(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%\s*\)$/i.exec( sColor );
  if( !aHsl ){ return [ 0, 0, 0 ]; }
  const nHue = ( Number( aHsl[ 1 ]) % 360 ) / 360;
  const nSat = Number( aHsl[ 2 ]) / 100;
  const nLight = Number( aHsl[ 3 ]) / 100;
  if( nSat === 0 ){ return [ nLight * 255, nLight * 255, nLight * 255 ]; }
  const nQ = nLight < .5 ? nLight * ( 1 + nSat ) : nLight + nSat - nLight * nSat;
  const nP = 2 * nLight - nQ;
  const fHue = ( nT ) => {
    let n = nT;
    if( n < 0 ){ n += 1; }
    if( n > 1 ){ n -= 1; }
    if( n < 1 / 6 ){ return nP + ( nQ - nP ) * 6 * n; }
    if( n < 1 / 2 ){ return nQ; }
    if( n < 2 / 3 ){ return nP + ( nQ - nP ) * ( 2 / 3 - n ) * 6; }
    return nP;
  };
  return [ fHue( nHue + 1 / 3 ), fHue( nHue ), fHue( nHue - 1 / 3 ) ]
    .map(( n ) => n * 255 );
};
const fApplyModuleTagColor = ( eTag, sNodeId ) => {
  const vaColor = maModuleColorsByNode.get( sNodeId ) || [];
  if( vaColor.length === 0 ){ return; }
  const vaRgb = vaColor.map( faColorRgb );
  const nMeanSum = [ 0, 1, 2 ].reduce(( nTotal, nChannel ) => (
    nTotal + vaRgb.reduce(( nSum, vaValue ) => nSum + vaValue[ nChannel ], 0 )
      / vaRgb.length
  ), 0 );
  eTag.classList.add( "module-tag-chip" );
  eTag.style.setProperty( "--module-tag-foreground",
    nMeanSum < 127 * 3 ? "#fff" : "#000" );
  eTag.style.setProperty( "--module-tag-background", vaColor.length === 1 ? vaColor[ 0 ]
    : "linear-gradient(90deg," + vaColor.map(( sColor, nIndex ) => (
      sColor + " " + ( nIndex * 100 / vaColor.length ) + "% "
        + (( nIndex + 1 ) * 100 / vaColor.length ) + "%"
    )).join( "," ) + ")" );
};
const aTypeName = { m: "Motive", s: "Specification", g: "Guidance",
  i: "Interactive check", tu: "Test unit", t: "Test file", c: "Implementation file",
  impl: "Implementation" };
const fsNodeTagLabel = ( aNode ) => [ "m", "s", "g", "i" ].includes( aNode.sType )
  ? "#" + aNode.sKey.replace( /^#/, "" )
  : aNode.sType === "tu"
    ? "#" + aNode.sKey + " · " + ({
      unit: "Unit", integration: "Integration", unclassified: "Unclassified"
    }[ aNode.sTestKind ] || "Unclassified")
    : aNode.sKey;
const fsNodeTypeName = ( aNode ) => aNode.sType === "tu"
  ? ({ unit: "Unit test", integration: "Integration test",
    unclassified: "Unclassified test" }[ aNode.sTestKind ] || "Unclassified test")
  : aTypeName[ aNode.sType ];
const aTabName = { modules: "Modules", suggested: "Suggested changes",
  m: "Motives", s: "Specs", g: "Guidance", t: "Tests", c: "Code" };
const eLeftPane = document.getElementById( "left-pane" );
const eFileTabs = document.getElementById( "file-tabs" );
const eFileTree = document.getElementById( "file-tree" );
const eSourceView = document.getElementById( "source-view" );
const eSourceTitle = document.getElementById( "source-title" );
const eSourceLocation = document.getElementById( "source-location" );
const eSourceEmpty = document.getElementById( "source-empty" );
const eSourceFile = document.getElementById( "source-file" );
const eNodeRelations = document.getElementById( "node-relations" );
const eNodeRelationsList = document.getElementById( "node-relations-list" );
let sSelected = null;
let vaBreadcrumb = [];
let sActiveTab = "modules";
let sCurrentPath = null;
let sSelectedTagKey = null;
let sSelectedNavigationGroupKey = null;
let sSelectedModuleId = null;
let sSelectedProposalId = null;
let sPreferredSpecTab = "modules";
let sExpandedModuleId = null;
let aExpandedModuleCategory = null;
let aExpandedModuleHeadingPath = null;
const fbSameCurrentSpec = ( sNodeId ) => maNode.get( sNodeId )?.sType === "s"
  && sSelected === sNodeId;
const asExpandedFile = new Set();
let aExpandedFileView = null;
let nFileMotionId = 0;
let vaFileAnimations = [];
let vaFileMotionNodes = [];

// @implements s-futoa8
// #im-2dc9a396
// @tested-by #ut-hew48n
const fCancelFileTransition = () => {
  nFileMotionId++;
  vaFileAnimations.forEach(( aAnimation ) => aAnimation.cancel?.());
  vaFileMotionNodes.forEach(( eNode ) => {
    if( eNode.classList.contains( "file-tags-rolling-up" )){
      eNode.remove();
      return;
    }
    eNode.style.removeProperty( "height" );
    eNode.style.removeProperty( "overflow" );
    eNode.style.removeProperty( "opacity" );
  });
  vaFileAnimations = [];
  vaFileMotionNodes = [];
};

const faNodeSourceTag = ( aNode ) => {
  const aSource = aNode?.sPath ? maSource.get( aNode.sPath ) : null;
  const aTag = aSource?.vaTag.find(( aEntry ) => aEntry.sNodeId === aNode.id );
  if( !aSource || !aTag ){ return null;}
  const nStartLine = aSource.sText.slice( 0, aTag.nSnippetStart ).split( "\n" ).length;
  let nEndLine = aSource.sText.slice( 0, aTag.nSnippetEnd ).split( "\n" ).length;
  if( aTag.nSnippetEnd > 0
    && aSource.sText[ aTag.nSnippetEnd - 1 ] === "\n" ){ nEndLine--;}
  return { aSource, aTag, nStartLine, nEndLine: Math.max( nStartLine, nEndLine ) };
};

const fe = ( sTag, sText, sClass = "" ) => {
  const e = document.createElement( sTag );
  if( sText !== null ){ e.textContent = sText;}
  if( sClass ){ e.className = sClass;}
  return e;
};

const fsTagKey = ( sPath, aTag ) => aTag.bPseudo
  ? sPath + "#pseudo:" + aTag.sNodeId
  : sPath + "#" + aTag.nStart;

const fColorDot = ( sColor, sLabel ) => {
  const eDot = fe( "span", null, "module-color" );
  eDot.style.setProperty( "--module-color", sColor );
  eDot.setAttribute( "aria-label", sLabel );
  return eDot;
};
const fColorPair = ( vsColor, sLabel ) => {
  const ePair = fe( "span", null, "module-color-pair" );
  ePair.setAttribute( "aria-label", sLabel );
  vsColor.forEach(( sColor ) => {
    const eColor = fe( "span", null );
    eColor.style.setProperty( "--module-color", sColor );
    ePair.appendChild( eColor );
  });
  return ePair;
};
const fClearNonSourceView = ( sTitle ) => {
  sCurrentPath = null;
  sSelectedTagKey = null;
  sSelectedNavigationGroupKey = null;
  sSelected = null;
  eSourceEmpty.hidden = true;
  eSourceFile.hidden = false;
  eSourceFile.replaceChildren();
  eSourceTitle.textContent = sTitle;
  eSourceLocation.hidden = true;
  document.getElementById( "breadcrumbs" ).hidden = true;
  const eContext = document.getElementById( "context-path" );
  eContext.replaceChildren();
  eContext.hidden = true;
  eNodeRelations.hidden = true;
  eNodeRelationsList.replaceChildren();
};
const fModuleName = ( aModule ) => aModule.name || aModule.id;
// @implements s-qwagh7
// @implements s-lejmom
// #im-59b14d26
// @tested-by #ut-8e6uyt
const faModuleFileGroups = ( aModule, sKind ) => {
  const maFile = new Map();
  const fAdd = ( sPath, aNode ) => {
    if( typeof sPath !== "string" || !aNode ){ return; }
    const aFile = maFile.get( sPath ) || { sPath, vaNode: [] };
    if( !aFile.vaNode.some(( aCurrent ) => aCurrent.id === aNode.id ) ){
      aFile.vaNode.push( aNode );
    }
    maFile.set( sPath, aFile );
  };
  ( aModule.implementation_groups || []).forEach(( aGroup ) => {
    if( sKind === "t" ){
      [ ...( aGroup.test_unit_ids || []),
        ...( aGroup.integration_test_unit_ids || [])
      ].forEach(( sId ) => {
        const aNode = maNode.get( "tu:" + sId.replace( /^#/, "" ));
        fAdd( aNode?.sPath || aGroup.test_paths?.[ 0 ], aNode );
      });
    }
    else if( sKind === "impl" ){
      const aNode = maNode.get( "impl:" + aGroup.implementation_id );
      fAdd( aGroup.path, aNode );
    }
  });
  return Array.from( maFile.values()).map(( aFile ) => ({
    ...aFile,
    vaNode: aFile.vaNode.sort(( aA, aB ) => (
      ( aA.nLine || 0 ) - ( aB.nLine || 0 ) || aA.sKey.localeCompare( aB.sKey )
    ))
  })).sort(( aA, aB ) => aA.sPath.localeCompare( aB.sPath ));
};
// @implements s-34hjvj
// @implements s-lejmom
// #im-85e5946f
// @tested-by #ut-ktvxs3
// @tested-by #ut-10vkks
const fBindExclusiveDisclosures = ( vaDisclosure, fOnChange = () => {} ) => {
  vaDisclosure.forEach(( eDisclosure ) => {
    const fCloseSiblings = () => vaDisclosure.forEach(( eOther ) => {
      if( eOther === eDisclosure ){ return; }
      if( eOther.tagName === "DETAILS" ){
        eOther.open = false;
        return;
      }
      eOther.querySelector( ":scope > .module-disclosure-toggle" )
        ?.setAttribute( "aria-expanded", "false" );
      const eOtherChildren = eOther.querySelector(
        ":scope > .module-disclosure-children"
      );
      if( eOtherChildren ){ eOtherChildren.hidden = true; }
    });
    if( eDisclosure.tagName === "DETAILS" ){
      eDisclosure.querySelector( ":scope > summary" )?.addEventListener(
        "click", () => {
          const bOpening = !eDisclosure.open;
          if( bOpening ){ fCloseSiblings(); }
          fOnChange( eDisclosure, bOpening );
        }
      );
      eDisclosure.addEventListener( "toggle", () => {
        if( eDisclosure.open ){ fCloseSiblings(); }
      });
      return;
    }
    const eToggle = eDisclosure.querySelector(
      ":scope > .module-disclosure-toggle"
    );
    const eChildren = eDisclosure.querySelector(
      ":scope > .module-disclosure-children"
    );
    eToggle?.addEventListener( "click", () => {
      const bWasOpen = eToggle.getAttribute( "aria-expanded" ) === "true";
      if( bWasOpen ){
        eToggle.setAttribute( "aria-expanded", "false" );
        if( eChildren ){ eChildren.hidden = true; }
        fOnChange( eDisclosure, false );
        return;
      }
      fCloseSiblings();
      eToggle.setAttribute( "aria-expanded", "true" );
      if( eChildren ){ eChildren.hidden = false; }
      fOnChange( eDisclosure, true );
    });
  });
};
const fAppendModuleCategory = ( eParent, sName, sKind, fAppend,
  bInitiallyOpen = true ) => {
  const eDetails = fe( "details", null, "module-artifact-category" );
  eDetails.open = bInitiallyOpen;
  eDetails.dataset.moduleKind = sKind;
  const eSummary = fe( "summary", sName, "module-artifact-category-title" );
  const eContents = fe( "div", null, "module-artifact-category-content" );
  eDetails.append( eSummary, eContents );
  fAppend( eContents );
  const eContainer = eParent.tagName === "UL" ? fe( "li", null ) : eParent;
  eContainer.appendChild( eDetails );
  if( eContainer !== eParent ){ eParent.appendChild( eContainer ); }
  return eDetails;
};
const fAppendModuleTagNodes = ( eParent, vaNode, bGrid, bFromTree ) => {
  const eList = fe( "ul", null, bGrid
    ? "module-detail-list module-artifact-grid"
    : "module-detail-list module-artifact-tags" );
  vaNode.forEach(( aNode ) => {
    const sNodeId = aNode.id;
    const bCurrent = sNodeId === sSelected;
    const sTag = "#" + aNode.sKey.replace( /^#/, "" );
    const eItem = fe( "li", null );
    const eLink = fe( bCurrent ? "span" : "button", sTag );
    if( bCurrent ){
      eLink.setAttribute( "aria-current", "page" );
    }
    else{
      eLink.type = "button";
      eLink.addEventListener( "click", ( e ) => fSelectNode( sNodeId, {
        bPushHistory: true,
        ...( bFromTree ? {
          bFromTree: true,
          nLeftViewportTop: e.currentTarget.getBoundingClientRect().top
        } : {})
      }));
    }
    fApplyModuleTagColor( eLink, sNodeId );
    eItem.appendChild( eLink );
    eList.appendChild( eItem );
  });
  eParent.appendChild( eList );
};
const fAppendModuleFileGroups = ( eParent, aModule, sKind, bFromTree ) => {
  const eFiles = fe( "ul", null, "module-detail-list module-artifact-files" );
  const vaFile = faModuleFileGroups( aModule, sKind );
  const vaDisclosure = [];
  vaFile.forEach(( aFile ) => {
    const eItem = fe( "li", null, "module-artifact-file" );
    const fOpenFile = ( e ) => fSelectFile( aFile.sPath, {
      bPushHistory: true,
      sTab: sKind === "t" ? "t" : "c",
      ...( bFromTree ? {
        bFromTree: true,
        nLeftViewportTop: e.currentTarget.getBoundingClientRect().top
      } : {})
    });
    if( bFromTree ){
      const bExpandable = vaFile.length > 1;
      const eDisclosure = fe( "div", null,
        "module-artifact-file-disclosure" );
      if( bExpandable ){
        const eToggle = fe( "button", null, "module-disclosure-toggle" );
        eToggle.type = "button";
        eToggle.setAttribute( "aria-expanded", "false" );
        eToggle.setAttribute( "aria-label", `Toggle ${aFile.sPath}` );
        eDisclosure.appendChild( eToggle );
      }
      const eFile = fe( "a", aFile.sPath, "module-source-link" );
      eFile.href = "#file=" + encodeURIComponent( aFile.sPath );
      eFile.addEventListener( "click", ( e ) => {
        e.preventDefault();
        fOpenFile( e );
      });
      const eContents = fe( "div", null, "module-artifact-file-content" );
      eContents.classList.add( "module-disclosure-children" );
      eContents.hidden = bExpandable;
      eDisclosure.appendChild( eFile );
      fAppendModuleTagNodes( eContents, aFile.vaNode, false, true );
      eDisclosure.appendChild( eContents );
      if( bExpandable ){ vaDisclosure.push( eDisclosure ); }
      eItem.appendChild( eDisclosure );
    }
    else{
      const eFile = fe( "button", aFile.sPath, "module-detail-file-link" );
      eFile.type = "button";
      eFile.addEventListener( "click", fOpenFile );
      eItem.appendChild( eFile );
      fAppendModuleTagNodes( eItem, aFile.vaNode, true, false );
    }
    eFiles.appendChild( eItem );
  });
  if( bFromTree ){ fBindExclusiveDisclosures( vaDisclosure ); }
  eParent.appendChild( eFiles );
};
// @implements s-nhjd7w
// @tested-by #ut-47n92w
// #im-5454e289
const fAppendArtifactLinks = ( eParent, vsId, sType ) => {
  const eList = fe( "ul", null, "module-detail-list" );
  vsId.forEach(( sId ) => {
    const eItem = fe( "li", null );
    const sNodeId = sType + ":" + sId;
    const bCurrent = sNodeId === sSelected;
    const eLink = fe( bCurrent ? "span" : "button", "#" + sId );
    if( bCurrent ){
      eLink.setAttribute( "aria-current", "page" );
    }
    else{
      eLink.type = "button";
      eLink.addEventListener( "click", () => fSelectNode( sNodeId,
        { bPushHistory: true }));
    }
    fApplyModuleTagColor( eLink, sNodeId );
    eItem.appendChild( eLink );
    eList.appendChild( eItem );
  });
  eParent.appendChild( eList );
};
const fAppendFileLinks = ( eParent, vsPath ) => {
  const eList = fe( "ul", null, "module-detail-list" );
  vsPath.forEach(( sPath ) => {
    const eItem = fe( "li", null );
    const eLink = fe( "button", sPath );
    eLink.type = "button";
    eLink.addEventListener( "click", () => {
      const aSource = maSource.get( sPath );
      fSelectFile( sPath, {
        bPushHistory: true, sTab: aSource?.vaKind[ 0 ] || "c"
      });
    });
    eItem.appendChild( eLink );
    eList.appendChild( eItem );
  });
  eParent.appendChild( eList );
};
// @implements s-vz6gje
// @implements s-4gldmr
// @implements s-mm6mno
// @tested-by #ut-vkukf4
// #im-abede1df
const fAppendModuleSpecifications = ( eParent, aModule ) => {
  const vaSpecification = ( aModule.specification_ids || [])
    .map(( sId ) => maNode.get( "s:" + sId ))
    .filter(( aNode ) => aNode !== undefined )
    .sort(( aA, aB ) => aA.sPath.localeCompare( aB.sPath )
      || aA.nLine - aB.nLine || aA.sKey.localeCompare( aB.sKey ));
  const maFile = new Map();
  const vsLocated = new Set();
  vaSpecification.forEach(( aNode ) => {
    const aSource = maSource.get( aNode.sPath );
    if( !aSource ){ return; }
    vsLocated.add( aNode.sKey );
    if( !maFile.has( aSource.sPath )){
      maFile.set( aSource.sPath, {
        aSource, vaUnheaded: [], vaHeading: []
      });
    }
    const aFile = maFile.get( aSource.sPath );
    const aTag = aSource.vaTag.find(( aEntry ) => aEntry.sNodeId === aNode.id );
    let aHeading = aSource.vaNavigationGroup.find(( aEntry ) => (
      aEntry.sKey === aTag?.sNavigationGroupKey
    ));
    if( !aHeading ){
      aFile.vaUnheaded.push( aNode.sKey );
      return;
    }
    const vaPath = [];
    while( aHeading ){
      vaPath.unshift( aHeading );
      aHeading = aSource.vaNavigationGroup.find(( aEntry ) => (
        aEntry.sKey === aHeading.sParentKey
      ));
    }
    let vaSibling = aFile.vaHeading;
    let aGroup = null;
    vaPath.forEach(( aEntry ) => {
      aGroup = vaSibling.find(( aCurrent ) => aCurrent.sKey === aEntry.sKey );
      if( aGroup === undefined ){
        aGroup = { ...aEntry, vaChildren: [], vaSpecificationIds: [] };
        vaSibling.push( aGroup );
      }
      vaSibling = aGroup.vaChildren;
    });
    if( !aGroup.vaSpecificationIds.includes( aNode.sKey )){
      aGroup.vaSpecificationIds.push( aNode.sKey );
    }
  });
  const eFiles = fe( "ul", null, "module-detail-list module-specification-files" );
  maFile.forEach(({ aSource, vaUnheaded, vaHeading }) => {
    const eFile = fe( "li", null, "module-detail-file-entry" );
    const eFileLink = fe( "button", aSource.sPath, "module-detail-file-link" );
    eFileLink.type = "button";
    eFileLink.addEventListener( "click", () => fSelectFile( aSource.sPath, {
      bPushHistory: true, sTab: aSource.vaKind?.[ 0 ] || "s"
    }));
    eFile.appendChild( eFileLink );
    const eFileContents = fe( "ul", null, "module-detail-list" );
    if( vaUnheaded.length > 0 ){
      fAppendArtifactLinks( eFileContents, vaUnheaded, "s" );
    }
    const fRenderHeading = ( eParent, vaGroup ) => vaGroup.forEach(( aHeading ) => {
      const eItem = fe( "li", null, "navigation-group" );
      const eHeadingLink = fe( "button", aHeading.sName,
        "navigation-group-button" );
      eHeadingLink.type = "button";
      eHeadingLink.addEventListener( "click", () => fSelectFile(
        aSource.sPath, {
          bPushHistory: true, sTab: aSource.vaKind?.[ 0 ] || "s",
          nAnchorLine: aHeading.nStartLine,
          sNavigationGroupKey: aHeading.sKey
        }
      ));
      eItem.appendChild( eHeadingLink );
      const eChildren = fe( "ul", null, "module-detail-list" );
      if( aHeading.vaSpecificationIds.length > 0 ){
        fAppendArtifactLinks( eChildren, aHeading.vaSpecificationIds, "s" );
      }
      fRenderHeading( eChildren, aHeading.vaChildren );
      if( eChildren.childElementCount > 0 ){ eItem.appendChild( eChildren ); }
      eParent.appendChild( eItem );
    });
    fRenderHeading( eFileContents, vaHeading );
    if( eFileContents.childElementCount > 0 ){ eFile.appendChild( eFileContents ); }
    eFiles.appendChild( eFile );
  });
  const vsMissing = ( aModule.specification_ids || []).filter(( sId ) => (
    !vsLocated.has( sId )
  ));
  fAppendArtifactLinks( eFiles, vsMissing, "s" );
  eParent.appendChild( eFiles );
};
// @implements s-gq2i9j
// @implements s-k7v3n9
// @implements s-qwagh7
// @implements s-lejmom
// @implements s-d2x5j7
// #im-0333e97a
// @tested-by #it-uwklao
// @tested-by #ut-3ljvyt
// @tested-by #ut-xj8qpm
// @tested-by #ut-4wft43
const fShowModule = ( aModule ) => {
  if( !aModule ){ return;}
  sSelectedModuleId = aModule.id;
  sSelectedProposalId = null;
  fClearNonSourceView( "Module · " + fModuleName( aModule ));
  const eHeading = fe( "h3", null );
  eHeading.appendChild( fColorDot( aModule.color, "Module color" ));
  eHeading.appendChild( fe( "span", fModuleName( aModule )));
  eSourceFile.appendChild( eHeading );
  eSourceFile.appendChild( fe( "p", aModule.id ));
  fAppendModuleCategory( eSourceFile, "Specs", "s", ( eContents ) => (
    fAppendModuleSpecifications( eContents, aModule )
  ));
  fAppendModuleCategory( eSourceFile, "Tests", "t", ( eContents ) => (
    fAppendModuleFileGroups( eContents, aModule, "t", false )
  ));
  fAppendModuleCategory( eSourceFile, "Code", "c", ( eContents ) => (
    fAppendModuleFileGroups( eContents, aModule, "impl", false )
  ));
  if( aModule.specification_ids?.length === 0 ){
    eSourceFile.appendChild( fe( "p", "No specification statements are assigned to this module." ));
  }
  eFileTree.querySelectorAll( "[data-module-id]" ).forEach(( eButton ) => {
    eButton.setAttribute( "aria-current", String( eButton.dataset.moduleId === aModule.id ));
  });
};
// @implements s-f3f0nv
// @implements s-0adtt0
// @implements s-9d551b
// #im-84e98dea
// @tested-by #it-uwklao
// @tested-by #ut-5917ns
// @tested-by #it-abcze2
const fToggleModule = ( aModule, eClicked ) => {
  const sPreviouslyExpanded = sExpandedModuleId;
  const aMotion = {
    sOpeningModuleId: sPreviouslyExpanded === aModule.id ? null : aModule.id,
    sClosingModuleId: sPreviouslyExpanded,
    sAnchorModuleId: aModule.id,
    nAnchorTop: eClicked.getBoundingClientRect().top
  };
  sExpandedModuleId = sExpandedModuleId === aModule.id ? null : aModule.id;
  fShowModule( aModule );
  fRenderFileTree( aMotion );
  fAnimateFileTransition( aMotion );
};
// @implements s-sfmfsp
// @implements s-b9q4gi
// @implements s-z172jj
// @implements s-0nmc5q
// @implements s-bsatl8
// @implements s-598404
// @tested-by #ut-vdu22j
// @tested-by #it-pzhq5j
// @tested-by #it-uwklao
// #im-7bde9e95
const fShowProposal = ( aProposal ) => {
  if( !aProposal ){ return;}
  sSelectedProposalId = aProposal.id;
  sSelectedModuleId = null;
  fClearNonSourceView( "Suggested change · " + aProposal.id );
  const bFileSplit = aProposal.kind === "file-split";
  eSourceFile.appendChild( fe( "p", bFileSplit
    ? "Proposed file organization · current module membership is unchanged"
    : "Proposed module membership" ));
  eSourceFile.appendChild( fe( "p", aProposal.recommendation_kind || aProposal.kind ));
  if( aProposal.validation_status ){
    eSourceFile.appendChild( fe( "p", "Proposal validation: "
      + aProposal.validation_status ));
  }
  if( aProposal.disposition ){
    eSourceFile.appendChild( fe( "p", "Review disposition: " + aProposal.disposition ));
  }
  if( aProposal.manual_split_requirements?.length ){
    eSourceFile.appendChild( fe( "h3", "Manual file-split work" ));
    const eManual = fe( "ul", null, "proposal-manual-splits" );
    aProposal.manual_split_requirements.forEach(( aRequirement ) => {
      const eItem = fe( "li", null );
      const sArtifacts = ( aRequirement.artifact_ids || []).join( ", " );
      eItem.textContent = [
        aRequirement.source_path,
        aRequirement.target_path ? "→ " + aRequirement.target_path : null,
        aRequirement.module_id,
        sArtifacts
      ].filter( Boolean ).join( " · " );
      eManual.appendChild( eItem );
    });
    eSourceFile.appendChild( eManual );
  }
  const eGroups = fe( "div", null, "module-pair-list" );
  ( aProposal.result_modules || []).forEach(( aResult, nResult ) => {
    const eCard = fe( "section", null, "module-pair-card" );
    const eHeading = fe( "h3", null );
    const vsColor = bFileSplit
      ? [ aResult.color || "#64748b" ]
      : aProposal.kind === "merge"
      ? ( aProposal.source_colors || []).map(( aColor ) => aColor.color )
      : [
        aProposal.source_colors?.[ 0 ]?.color || "#8b5cf6",
        aResult.color || "#14b8a6"
      ];
    eHeading.appendChild( fColorPair( vsColor,
      bFileSplit ? "Existing module color"
        : aProposal.kind === "merge" ? "Colors of the modules being merged"
        : "Original module color paired with proposed result color" ));
    eHeading.appendChild( fe( "span", bFileSplit
      ? ( aResult.module_name || aResult.module_id || "Unassigned" )
      : "Proposed module " + ( nResult + 1 )));
    eCard.appendChild( eHeading );
    if( aResult.specification_ids?.length ){
      eCard.appendChild( fe( "strong", "Specifications" ));
      fAppendArtifactLinks( eCard, aResult.specification_ids, "s" );
    }
    if( aResult.source_statement_ids?.length && !bFileSplit ){
      eCard.appendChild( fe( "strong", "Statements under review" ));
      fAppendArtifactLinks( eCard, aResult.source_statement_ids, "s" );
    }
    if( bFileSplit && aResult.test_unit_ids?.length ){
      eCard.appendChild( fe( "strong", "Test units" ));
      fAppendArtifactLinks( eCard,
        aResult.test_unit_ids.map(( sId ) => sId.replace( /^#/, "" )), "tu" );
    }
    if( bFileSplit && aResult.cross_module_test_unit_ids?.length ){
      eCard.appendChild( fe( "p",
        "Cross-module test units require human restructuring before this file can be pure."
      ));
      fAppendArtifactLinks( eCard,
        aResult.cross_module_test_unit_ids.map(( sId ) => sId.replace( /^#/, "" )), "tu" );
    }
    if( aResult.files?.length ){
      eCard.appendChild( fe( "strong", "Implementation files" ));
      fAppendFileLinks( eCard, aResult.files );
    }
    eGroups.appendChild( eCard );
  });
  eSourceFile.appendChild( eGroups );
  eSourceFile.appendChild( fe( "h3", "Recommendation evidence" ));
  fAppendArtifactLinks( eSourceFile, aProposal.affected_specification_ids || [], "s" );
  fAppendFileLinks( eSourceFile, aProposal.affected_paths || [] );
  eFileTree.querySelectorAll( "[data-proposal-id]" ).forEach(( eButton ) => {
    eButton.setAttribute( "aria-current", String( eButton.dataset.proposalId === aProposal.id ));
  });
  fRenderFileTree();
};

// @implements s-fjsmy1
// @implements s-idz0d3
// @tested-by #ut-ozjd2j
// @tested-by #it-4ldtw5
// @tested-by #it-wgmxwf
// #im-8b086928
const fRenderBreadcrumb = () => {
  const eBreadcrumb = document.getElementById( "breadcrumbs" );
  const eItems = eBreadcrumb.querySelector( "ol" );
  eItems.replaceChildren();
  const nLastMotive = vaBreadcrumb.reduce(( nLast, sId, nIndex ) => (
    maNode.get( sId )?.sType === "m" ? nIndex : nLast
  ), -1 );
  let vaEntry = [];
  if( nLastMotive >= 0 ){
    const vaAfterMotive = vaBreadcrumb.slice( nLastMotive )
      .map(( sId, nOffset ) => ({ sId, nIndex: nLastMotive + nOffset }));
    vaEntry = vaAfterMotive.length <= 4
      ? vaAfterMotive
      : [ vaAfterMotive[ 0 ], null, ...vaAfterMotive.slice( -2 ) ];
  }
  else{
    vaEntry = vaBreadcrumb.length <= 4
      ? vaBreadcrumb.map(( sId, nIndex ) => ({ sId, nIndex }))
      : [ null, ...vaBreadcrumb.slice( -3 ).map(( sId, nOffset ) => ({
        sId, nIndex: vaBreadcrumb.length - 3 + nOffset
      })) ];
  }
  vaEntry.forEach(( aEntry ) => {
    const eItem = fe( "li", null );
    if( aEntry === null ){
      const eEllipsis = fe( "span", "…" );
      eEllipsis.setAttribute( "aria-label", "Earlier navigation steps omitted" );
      eItem.appendChild( eEllipsis );
    }
    else{
      const aNode = maNode.get( aEntry.sId );
      if( aEntry.nIndex === vaBreadcrumb.length - 1 ){
        const eCurrent = fe( "span", fsNodeTagLabel( aNode ));
        eCurrent.setAttribute( "aria-current", "page" );
        fApplyModuleTagColor( eCurrent, aNode.id );
        eItem.appendChild( eCurrent );
      }
      else{
        const eButton = fe( "button", fsNodeTagLabel( aNode ));
        eButton.type = "button";
        fApplyModuleTagColor( eButton, aNode.id );
        eButton.addEventListener( "click", () => fSelectNode(
          aEntry.sId,
          {
            bPushHistory: true,
            vaBreadcrumb: vaBreadcrumb.slice( 0, aEntry.nIndex + 1 )
          }
        ));
        eItem.appendChild( eButton );
      }
    }
    eItems.appendChild( eItem );
  });
  eBreadcrumb.hidden = vaEntry.length === 0;
};

// @implements s-u5vc2t
// @implements s-zfoabw
// @implements s-les80t
// @implements s-ou7iko
// @implements s-fjnkuo
// @implements s-znpy76
// @implements s-4dzcmn
// #im-1ee5b989
// @tested-by #it-qy1vbg
// @tested-by #it-93zh4n
// @tested-by #ut-s2rzzz
const fRenderContextPath = ( aSelected, aOptions = {}) => {
  const ePath = document.getElementById( "context-path" );
  ePath.replaceChildren();
  ePath.hidden = true;
  if( ![ "s", "c", "t", "tu", "impl" ].includes( aSelected.sType ) ){ return;}
  let vaPath = vaBreadcrumb.filter(( sId ) => maNode.has( sId ));
  if( vaPath[ vaPath.length - 1 ] !== aSelected.id ){
    vaPath = vaPath.concat( aSelected.id );
  }
  let nMotive = vaPath.reduce(( nLast, sId, nIndex ) => (
    maNode.get( sId )?.sType === "m" ? nIndex : nLast
  ), -1 );
  if( nMotive < 0 && !aOptions.bFromTree ){
    const nSelectedSpec = vaPath.reduce(( nLast, sId, nIndex ) => (
      maNode.get( sId )?.sType === "s" ? nIndex : nLast
    ), -1 );
    const sAnchorSpec = aSelected.sType === "s"
      ? aSelected.id
      : nSelectedSpec >= 0 ? vaPath[ nSelectedSpec ] : null;
    const asSeen = new Set( sAnchorSpec === null ? [] : [ sAnchorSpec ] );
    let sCurrent = sAnchorSpec;
    const vaAncestor = [];
    while( sCurrent !== null && maNode.get( sCurrent )?.sType === "s" ){
      const aParent = aGraph.vaEdge.find(( aEdge ) => (
        aEdge.sFrom === sCurrent
        && aEdge.sRelation === "derived from"
        && [ "m", "s" ].includes( maNode.get( aEdge.sTo )?.sType )
        && !asSeen.has( aEdge.sTo )
      ));
      if( aParent === undefined ){ break;}
      sCurrent = aParent.sTo;
      asSeen.add( sCurrent );
      vaAncestor.unshift( sCurrent );
    }
    if( sAnchorSpec !== null ){
      vaPath = vaAncestor.concat( vaPath.slice( vaPath.indexOf( sAnchorSpec )));
    }
    nMotive = vaPath.reduce(( nLast, sId, nIndex ) => (
      maNode.get( sId )?.sType === "m" ? nIndex : nLast
    ), -1 );
  }
  const nContextStart = nMotive >= 0 ? nMotive : vaPath.reduce(( nLast, sId, nIndex ) => (
    maNode.get( sId )?.sType === "s" ? nIndex : nLast
  ), -1 );
  if( nContextStart < 0 ){ return;}
  vaPath = vaPath.slice( nContextStart, -1 );
  if( vaPath.length === 0 ){ return;}
  ePath.hidden = false;
  vaPath.forEach(( sId, nIndex ) => {
    const aNode = maNode.get( sId );
    if( [ "m", "s" ].includes( aNode.sType ) ){
      const eCard = fe( "section", null, "context-card" );
      const eHeading = fe( "div", null, "context-heading" );
      const eHeadingLink = fe( "a", fsNodeTagLabel( aNode ));
      eHeadingLink.href = "#node=" + encodeURIComponent( aNode.id );
      fApplyModuleTagColor( eHeadingLink, aNode.id );
      eHeadingLink.addEventListener( "click", ( e ) => {
        e.preventDefault();
        fSelectNode( aNode.id, { bPushHistory: true,
          vaBreadcrumb: vaBreadcrumb.slice( 0, vaBreadcrumb.indexOf( sId ) + 1 ) });
      });
      eHeading.appendChild( fe( "strong", fsNodeTypeName( aNode ) + " · " ));
      eHeading.appendChild( eHeadingLink );
      eCard.appendChild( eHeading );
      const eText = fe( "div", null, "context-text" );
      fRenderSelectedSnippet( aNode.sSourcePath || aNode.sPath, aNode.sText, eText );
      eText.classList.add( "context-text" );
      eCard.appendChild( eText );
      const aLocation = faNodeSourceTag( aNode );
      if( aLocation ){
        const eLocations = fe( "div", null, "context-locations" );
        const eFile = fe( "a", aLocation.aSource.sPath );
        eFile.href = "#file=" + encodeURIComponent( aLocation.aSource.sPath );
        eFile.addEventListener( "click", ( e ) => {
          e.preventDefault();
          fSelectFile( aLocation.aSource.sPath, {
            bPushHistory: true,
            sTab: fsKindForTag( aLocation.aSource, aLocation.aTag ),
            vaBreadcrumb: vaBreadcrumb.slice( 0, vaBreadcrumb.indexOf( sId ) + 1 )
          });
        });
        const sLineRange = aLocation.nStartLine === aLocation.nEndLine
          ? "L" + aLocation.nStartLine
          : "L" + aLocation.nStartLine + "-L" + aLocation.nEndLine;
        const eLines = fe( "a", sLineRange );
        eLines.href = "#node=" + encodeURIComponent( aNode.id );
        eLines.addEventListener( "click", ( e ) => {
          e.preventDefault();
          fSelectNode( aNode.id, { bPushHistory: true,
            vaBreadcrumb: vaBreadcrumb.slice( 0, vaBreadcrumb.indexOf( sId ) + 1 ) });
        });
        eLocations.append( eFile, eLines );
        eCard.appendChild( eLocations );
      }
      ePath.appendChild( eCard );
    }
    else{
      const eButton = fe( "button", fsNodeTypeName( aNode ) + " · "
        + fsNodeTagLabel( aNode ), "context-collapsed" );
      eButton.type = "button";
      fApplyModuleTagColor( eButton, aNode.id );
      eButton.dataset.contextNodeId = aNode.id;
      eButton.addEventListener( "click", () => fSelectNode( aNode.id, {
        bPushHistory: true,
        vaBreadcrumb: vaBreadcrumb.slice( 0, vaBreadcrumb.indexOf( sId ) + 1 )
      }));
      ePath.appendChild( eButton );
    }
    ePath.appendChild( fe( "div", "▼", "context-arrow" ));
  });
};

const fsKindForTag = ( aSource, aTag ) => {
  const sType = aTag.sNodeId?.split( ":" )[ 0 ];
  if( sType === "m" ){ return "m";}
  if( sType === "g" ){ return "g";}
  if( sType === "s" || sType === "i" ){ return "s";}
  if( sType === "tu" ){ return "t";}
  if( sType === "impl" ){ return "c";}
  if( sType === "t" ){ return "t";}
  if( sType === "c" ){ return "c";}
  return aSource.vaKind?.[ 0 ] || "c";
};

const fsTreeTagLabel = ( sToken ) => {
  const aMarkerId = /^\{#([a-z]-[a-z0-9]+)/.exec( sToken );
  if( aMarkerId ){ return "#" + aMarkerId[ 1 ];}
  if( !sToken.startsWith( "@" )){ return sToken;}
  return sToken.replace(
    /(^|[\s,])#?((?:im|ut|it|m|s|i|g)-[a-z0-9]+)(?:@([a-f0-9]{7}))?(?=,|$)/g,
    ( sMatch, sBefore, sId, sHash ) => (
      sBefore + "#" + sId
      + ( sId.startsWith( "s-" ) ? "" : sHash ? "@" + sHash : "" )
    )
  );
};

// @implements s-a26d95
// @implements s-g2v9c4
// @tested-by #ut-c90stt
// #im-7484cda5
const fsArtifactReferenceLabel = ( sToken ) => (
  /^#?s-[a-z0-9]{6}@[a-f0-9]{7}$/.test( sToken )
    ? sToken.replace( /@[a-f0-9]{7}$/, "" )
    : sToken
);

const fsTreeTagDisplay = ( aTag ) => {
  const aNode = aTag.sNodeId ? maNode.get( aTag.sNodeId ) : null;
  return aNode && [ "impl", "tu" ].includes( aNode.sType )
    ? ( aNode.sType === "tu" ? fsNodeTagLabel( aNode ) : aNode.sKey )
    : fsTreeTagLabel( aTag.sToken );
};

const fsTagPreview = ( aSource, aTag ) => fsClipPreview(
  aTag.sSnippetText ?? aSource.sText.slice(
    aTag.nSnippetStart ?? aTag.nEnd,
    aTag.nSnippetEnd ?? aSource.sText.length
  ).trim()
);

// @implements s-futoa8
// #im-8ef8412e
// @tested-by #ut-jlrhrd
// @tested-by #ut-sdj7nk
// @tested-by #ut-jxcfi0
const fRenderFileTree = ( aMotion = null ) => {
  const nScrollTop = eLeftPane.scrollTop;
  const bFocusInside = eLeftPane.contains( document.activeElement );
  const eOldFocus = document.activeElement;
  const sFocusFile = eOldFocus?.dataset.filePath;
  const sFocusTag = eOldFocus?.dataset.tagKey;
  const sFocusNavigationGroup = eOldFocus?.dataset.navigationGroup;
  const sFocusModule = eOldFocus?.dataset.moduleId;
  const sFocusProposal = eOldFocus?.dataset.proposalId;
  const sFocusTab = eOldFocus?.dataset.kind;
  const sPreviousExpanded = asExpandedFile.values().next().value || null;
  if( sPreviousExpanded ){
    const ePreviousEntry = Array.from(
      eFileTree.querySelectorAll( ".file-button" )
    ).find(( eFile ) => eFile.dataset.filePath === sPreviousExpanded )
      ?.parentElement;
    const ePreviousTags = ePreviousEntry?.querySelector(
      ":scope > .file-tags"
    );
    if( ePreviousTags ){
      aExpandedFileView = {
        sPath: sPreviousExpanded, eTags: ePreviousTags.cloneNode( true )
      };
    }
  }
  if( aMotion?.sClosingPath ){
    const eOldEntry = Array.from( eFileTree.querySelectorAll( ".file-button" ))
      .find(( eFile ) => eFile.dataset.filePath === aMotion.sClosingPath )
      ?.parentElement;
    aMotion.eClosingTags = eOldEntry?.querySelector( ":scope > .file-tags" )
      ?.cloneNode( true ) || ( aExpandedFileView?.sPath
        === aMotion.sClosingPath ? aExpandedFileView.eTags.cloneNode( true ) : null );
    if( aMotion.eClosingTags ){
      aMotion.eClosingTags.classList.add( "file-tags-rolling-up" );
      aMotion.eClosingTags.setAttribute( "aria-hidden", "true" );
      aMotion.eClosingTags.inert = true;
    }
  }
  if( aMotion?.sClosingModuleId ){
    const eOldEntry = Array.from( eFileTree.querySelectorAll( ".module-button" ))
      .find(( eModule ) => eModule.dataset.moduleId
        === aMotion.sClosingModuleId )?.parentElement;
    aMotion.eClosingTags = eOldEntry?.querySelector(
      ":scope > .module-members"
    )?.cloneNode( true ) || null;
    if( aMotion.eClosingTags ){
      aMotion.eClosingTags.classList.add( "file-tags-rolling-up" );
      aMotion.eClosingTags.setAttribute( "aria-hidden", "true" );
      aMotion.eClosingTags.inert = true;
    }
  }
  eFileTabs.querySelectorAll( "[role=tab]" ).forEach(( eTab ) => {
    eTab.setAttribute( "aria-selected", String( eTab.dataset.kind === sActiveTab ));
  });
  eFileTree.setAttribute( "aria-labelledby", "tab-" + sActiveTab );
  eFileTree.replaceChildren();
// @implements s-k78wur
// @implements s-f1d799
// @implements s-f3f0nv
// @implements s-gzi0o2
// @implements s-de4sck
// @implements s-3fqjqa
// @implements s-j6a7zd
// @implements s-l8m4q2
// @implements s-mm6mno
// @implements s-qwagh7
// @implements s-lejmom
// @implements s-3o62g4
// @implements s-3crqik
// @implements s-34hjvj
// @implements s-2j82am
// @implements s-2i2o5e
// @implements s-1rxs4t
// @implements s-hjhnid
// @implements s-f9m3q2
// @implements s-g8cw6n
// @implements s-agwj07
// @implements s-qz7m34
// @implements s-qwagh7
// @implements s-lejmom
// @implements s-7vczkx
// @implements s-0adtt0
// @implements s-b3b298
// @implements s-f4p7w2
// #im-e4478d74
// @tested-by #it-uwklao
// @tested-by #ut-c8xdj0
// @tested-by #ut-c8xdj1
// @tested-by #ut-8rniax
// @tested-by #it-abcze2
// @tested-by #ut-nj6etv
// @tested-by #ut-r8y50w
// @tested-by #ut-otaaea
// @tested-by #ut-ymdnkf
  if( sActiveTab === "modules" ){
    if( aGraph.sModuleReportStatus ){
      eFileTree.appendChild( fe( "li", aGraph.sModuleReportStatus, "module-notice" ));
    }
    const maModuleNode = new Map(( aGraph.vaNode || []).map(( aNode ) => (
      [ aNode.id, aNode ]
    )));
    const maModuleSource = new Map(( aGraph.vaSource || []).map(( aSource ) => (
      [ aSource.sPath, aSource ]
    )));
    const faModuleSpecificationHeadings = ( aModule ) => {
      const vaUnheaded = [];
      const vaHeading = [];
      const fChild = ( aParent, aSourceHeading, aSource ) => {
          const sKey = ( aParent.sKey || "" ) + "/" + aSourceHeading.sName;
        let aGroup = aParent.vaChildren.find(( aEntry ) => (
            aEntry.sKey === sKey
        ));
        if( aGroup === undefined ){
          aGroup = {
              sKey, sName: aSourceHeading.sName,
            vaSpecificationIds: [], vaChildren: [], vaLocations: []
          };
          aParent.vaChildren.push( aGroup );
        }
        if( !aGroup.vaLocations.some(( aLocation ) => (
          aLocation.sPath === aSource.sPath
            && aLocation.sNavigationGroupKey === aSourceHeading.sKey
        ))){
          aGroup.vaLocations.push({
            sPath: aSource.sPath,
            nStartLine: aSourceHeading.nStartLine,
            sNavigationGroupKey: aSourceHeading.sKey
          });
        }
        return aGroup;
      };
      const vaNode = ( aModule.specification_ids || [])
        .map(( sId ) => maModuleNode.get( "s:" + sId ))
        .filter(( aNode ) => aNode !== undefined )
        .sort(( aA, aB ) => aA.sPath.localeCompare( aB.sPath )
          || aA.nLine - aB.nLine || aA.sKey.localeCompare( aB.sKey ));
      const vsIndexedNode = new Set( vaNode.map(( aNode ) => aNode.sKey ));
      ( aModule.specification_ids || []).forEach(( sId ) => {
        if( !vsIndexedNode.has( sId )){ vaUnheaded.push( sId ); }
      });
      vaNode.forEach(( aNode ) => {
        const aSource = maModuleSource.get( aNode.sPath );
        const aTag = aSource?.vaTag.find(( aEntry ) => (
          aEntry.sNodeId === aNode.id
        ));
        let aSourceHeading = aSource?.vaNavigationGroup.find(( aEntry ) => (
          aEntry.sKey === aTag?.sNavigationGroupKey
        ));
        if( !aSourceHeading ){
          vaUnheaded.push( aNode.sKey );
          return;
        }
        const vaPath = [];
        while( aSourceHeading ){
          vaPath.unshift( aSourceHeading );
          aSourceHeading = aSource.vaNavigationGroup.find(( aEntry ) => (
            aEntry.sKey === aSourceHeading.sParentKey
          ));
        }
        let aParent = { sKey: "", vaChildren: vaHeading };
        vaPath.forEach(( aEntry ) => { aParent = fChild( aParent, aEntry, aSource ); });
        if( !aParent.vaSpecificationIds.includes( aNode.sKey ) ){
          aParent.vaSpecificationIds.push( aNode.sKey );
        }
      });
      return { vaUnheaded, vaHeading };
    };
    const fRenderModule = ( aModule, eTarget ) => {
      const eItem = fe( "li", null, "module-entry" );
      eItem.dataset.moduleId = aModule.id;
      const eButton = fe( "button", null, "module-button" );
      eButton.type = "button";
      eButton.dataset.moduleId = aModule.id;
      eButton.setAttribute( "aria-current", String( sSelectedModuleId === aModule.id ));
      eButton.setAttribute( "aria-expanded", String( sExpandedModuleId === aModule.id ));
      const eCaret = fe( "span", null, "module-caret" );
      eCaret.setAttribute( "aria-hidden", "true" );
      eButton.appendChild( eCaret );
      eButton.appendChild( fColorDot( aModule.color, "Module color" ));
      eButton.appendChild( fe( "span", fModuleName( aModule )));
      if( aModule.parent_module_id ){
        eButton.appendChild( fe( "span", "Private child", "module-visibility" ));
      }
      eButton.addEventListener( "click", ( e ) => fToggleModule( aModule,
        e.currentTarget ));
      eItem.appendChild( eButton );
      if( sExpandedModuleId === aModule.id ){
        const eMembers = fe( "ul", null, "module-members" );
        const bSpecsInitiallyOpen = aExpandedModuleCategory?.moduleId
          === aModule.id && aExpandedModuleCategory.sKind === "s";
        fAppendModuleCategory( eMembers, "Specs", "s", ( eSpecContents ) => {
        const eSpecMembers = fe( "ul", null, "module-category-list" );
        const fRenderModuleSpecification = ( eParent, sId ) => {
          const eMember = fe( "li", null );
          const sNodeId = "s:" + sId;
          const bCurrent = sSelected === sNodeId;
          const eLink = fe( bCurrent ? "span" : "button", "#" + sId );
          if( bCurrent ){
            eLink.setAttribute( "aria-current", "page" );
          }
          else{
            eLink.type = "button";
            eLink.addEventListener( "click", ( e ) => fSelectNode( sNodeId,
              { bPushHistory: true, bFromTree: true,
                nLeftViewportTop: e.currentTarget.getBoundingClientRect().top }));
          }
          fApplyModuleTagColor( eLink, sNodeId );
          eMember.appendChild( eLink );
          eParent.appendChild( eMember );
        };
        const fRenderHeading = ( eParent, vaGroup ) => {
          const vaDisclosure = [];
          const vaExpandedHeadingKey = aExpandedModuleHeadingPath?.moduleId
            === aModule.id ? aExpandedModuleHeadingPath.vaKey : [];
          vaGroup.forEach(( aHeading ) => {
            const eItem = fe( "li", null, "navigation-group" );
            const aLocation = aHeading.vaLocations[ 0 ];
            const bExpandable = vaGroup.length > 1;
            const bInitiallyOpen = bExpandable
              && vaExpandedHeadingKey.includes( aHeading.sKey );
            const eDisclosure = fe( "div", null,
              "module-navigation-heading" );
            eDisclosure.dataset.moduleNavigationHeading = aHeading.sName;
            eDisclosure.dataset.moduleNavigationKey = aHeading.sKey;
            if( bExpandable ){
              const eToggle = fe( "button", null,
                "module-disclosure-toggle" );
              eToggle.type = "button";
              eToggle.setAttribute( "aria-expanded", String( bInitiallyOpen ));
              eToggle.setAttribute( "aria-label",
                `Toggle ${aHeading.sName}` );
              eDisclosure.appendChild( eToggle );
            }
            const eHeading = fe( "a", aHeading.sName, "module-source-link" );
            eHeading.dataset.moduleHeading = aHeading.sName;
            if( aLocation ){
              eHeading.href = "#file=" + encodeURIComponent( aLocation.sPath )
                + "&line=" + aLocation.nStartLine;
              eHeading.addEventListener( "click", ( e ) => {
                e.preventDefault();
                const eToggle = eDisclosure.querySelector(
                  ":scope > .module-disclosure-toggle"
                );
                if( eToggle?.getAttribute( "aria-expanded" ) !== "true" ){
                  eToggle?.click();
                }
                fSelectFile( aLocation.sPath, {
                  bPushHistory: true, nAnchorLine: aLocation.nStartLine,
                  sNavigationGroupKey: aLocation.sNavigationGroupKey,
                  bFromTree: true,
                  nLeftViewportTop: e.currentTarget.getBoundingClientRect().top
                });
              });
            }
            eDisclosure.appendChild( eHeading );
            const eChildren = fe( "ul", null,
              "module-members navigation-group-children module-disclosure-children" );
            eChildren.hidden = bExpandable && !bInitiallyOpen;
            aHeading.vaSpecificationIds.forEach(( sId ) => (
              fRenderModuleSpecification( eChildren, sId )
            ));
            fRenderHeading( eChildren, aHeading.vaChildren );
            if( eChildren.childElementCount > 0 ){
              eDisclosure.appendChild( eChildren );
            }
            if( bExpandable ){ vaDisclosure.push( eDisclosure ); }
            eItem.appendChild( eDisclosure );
            eParent.appendChild( eItem );
          });
          fBindExclusiveDisclosures( vaDisclosure, ( eDisclosure, bOpen ) => {
            const vaOpenKey = [];
            let eCurrent = eDisclosure;
            while( eCurrent ){
              if( eCurrent.classList?.contains( "module-navigation-heading" )){
                const bCurrentOpen = eCurrent === eDisclosure ? bOpen
                  : eCurrent.querySelector(
                    ":scope > .module-disclosure-toggle"
                  )?.getAttribute( "aria-expanded" ) === "true";
                if( bCurrentOpen ){
                  vaOpenKey.unshift( eCurrent.dataset.moduleNavigationKey );
                }
              }
              eCurrent = eCurrent.parentElement;
            }
            aExpandedModuleHeadingPath = {
              moduleId: aModule.id, vaKey: vaOpenKey
            };
          });
        };
        const aSpecificationNavigation = faModuleSpecificationHeadings( aModule );
        aSpecificationNavigation.vaUnheaded.forEach(( sId ) => (
          fRenderModuleSpecification( eSpecMembers, sId )
        ));
        fRenderHeading( eSpecMembers, aSpecificationNavigation.vaHeading );
        eSpecContents.appendChild( eSpecMembers );
        }, bSpecsInitiallyOpen );
        const bTestsInitiallyOpen = aExpandedModuleCategory?.moduleId
          === aModule.id && aExpandedModuleCategory.sKind === "t";
        fAppendModuleCategory( eMembers, "Tests", "t", ( eContents ) => (
          fAppendModuleFileGroups( eContents, aModule, "t", true )
        ), bTestsInitiallyOpen );
        const bCodeInitiallyOpen = aExpandedModuleCategory?.moduleId
          === aModule.id && aExpandedModuleCategory.sKind === "c";
        fAppendModuleCategory( eMembers, "Code", "c", ( eContents ) => (
          fAppendModuleFileGroups( eContents, aModule, "impl", true )
        ), bCodeInitiallyOpen );
        const vaCategoryDisclosure = Array.from( eMembers.querySelectorAll(
          ":scope > li > details.module-artifact-category"
        ));
        fBindExclusiveDisclosures( vaCategoryDisclosure,
          ( eDisclosure, bOpen ) => {
            aExpandedModuleCategory = bOpen
              ? { moduleId: aModule.id,
                sKind: eDisclosure.dataset.moduleKind }
              : aExpandedModuleCategory?.moduleId === aModule.id
                ? null : aExpandedModuleCategory;
          }
        );
        eItem.appendChild( eMembers );
        if( aMotion?.sOpeningModuleId === aModule.id ){
          aMotion.eOpeningTags = eMembers;
        }
      }
      else if( aMotion?.sClosingModuleId === aModule.id
        && aMotion.eClosingTags
      ){
        eItem.appendChild( aMotion.eClosingTags );
      }
      eTarget.appendChild( eItem );
      const vaPrivateChildren = ( aGraph.vaModule || []).filter(( aChild ) => (
        aChild.parent_module_id === aModule.id
      ));
      if( vaPrivateChildren.length ){
        const ePrivate = fe( "ul", null, "module-private-children" );
        ePrivate.setAttribute( "aria-label", "Private child modules" );
        eItem.appendChild( ePrivate );
        vaPrivateChildren.slice().sort(( aA, aB ) => (
          fModuleName( aA ).localeCompare( fModuleName( aB ))
        )).forEach(( aChild ) => fRenderModule( aChild, ePrivate ));
      }
    };
    const vsRenderedModule = new Set();
    const fRenderRoot = ( aModule, eParent ) => {
      if( vsRenderedModule.has( aModule.id )){ return; }
      vsRenderedModule.add( aModule.id );
      fRenderModule( aModule, eParent );
    };
    ( aGraph.vaModule || []).filter(( aModule ) => !aModule.parent_module_id
      || !( aGraph.vaModule || []).some(( aEntry ) => aEntry.id === aModule.parent_module_id ))
      .forEach(( aModule ) => fRenderRoot( aModule, eFileTree ));
    ( aGraph.vaModule || []).forEach(( aModule ) => {
      if( !vsRenderedModule.has( aModule.id )){ fRenderRoot( aModule, eFileTree ); }
    });
    if( ( aGraph.vsUnassignedSpec || []).length ){
      const eItem = fe( "li", null, "module-entry" );
      eItem.appendChild( fe( "strong", "Unassigned specifications", "module-notice" ));
      const eMembers = fe( "ul", null, "module-members" );
      aGraph.vsUnassignedSpec.forEach(( sId ) => {
        const eMember = fe( "li", null );
        const eLink = fe( "button", "#" + sId );
        eLink.type = "button";
        eLink.addEventListener( "click", () => fSelectNode( "s:" + sId,
          { bPushHistory: true }));
        eMember.appendChild( eLink );
        eMembers.appendChild( eMember );
      });
      eItem.appendChild( eMembers );
      eFileTree.appendChild( eItem );
    }
    if( ( aGraph.vaModule || []).length === 0
      && ( aGraph.vsUnassignedSpec || []).length === 0
    ){
      eFileTree.appendChild( fe( "li", "No accepted modules.", "empty" ));
    }
    if( bFocusInside && sFocusModule ){
      Array.from( eFileTree.querySelectorAll( ".module-button" ))
        .find(( eModule ) => eModule.dataset.moduleId === sFocusModule )
        ?.focus({ preventScroll: true });
    }
    else if( bFocusInside && sFocusTab ){
      eFileTabs.querySelector( '[data-kind="' + sFocusTab + '"]' )
        ?.focus({ preventScroll: true });
    }
    eLeftPane.scrollTop = nScrollTop;
    if( aMotion ){
      aMotion.eAnchor = Array.from( eFileTree.querySelectorAll( ".module-button" ))
        .find(( eModule ) => eModule.dataset.moduleId === aMotion.sAnchorModuleId )
        || null;
    }
    return;
  }
// @implements s-z172jj
// @implements s-0nmc5q
// @implements s-bsatl8
// @implements s-wxvbg6
// @tested-by #ut-k4tzg8
// @tested-by #it-htp6x4
// @tested-by #ut-50s5tv
// #im-6ddbc896
  if( sActiveTab === "suggested" ){
    ( aGraph.vaModuleProposal || []).forEach(( aProposal ) => {
      const eItem = fe( "li", null, "proposal-entry" );
      const eButton = fe( "button", null, "proposal-button" );
      eButton.type = "button";
      eButton.dataset.proposalId = aProposal.id;
      eButton.setAttribute( "aria-current", String( sSelectedProposalId === aProposal.id ));
      const bFileSplit = aProposal.kind === "file-split";
      const vsColor = bFileSplit
        ? ( aProposal.result_modules?.[ 0 ]?.color
          ? [ aProposal.result_modules[ 0 ].color ] : [ "#64748b" ])
        : aProposal.kind === "merge"
        ? ( aProposal.source_colors || []).map(( aColor ) => aColor.color )
        : [ aProposal.source_colors?.[ 0 ]?.color || "#8b5cf6",
          aProposal.result_modules?.[ 0 ]?.color || "#14b8a6" ];
      eButton.appendChild( fColorPair( vsColor, "Proposed module colors" ));
      eButton.appendChild( fe( "span", ( aProposal.recommendation_kind
        || aProposal.kind ) + " · " + aProposal.id ));
      eButton.addEventListener( "click", () => fShowProposal( aProposal ));
      eItem.appendChild( eButton );
      const vaAffectedModuleId = aProposal.source_module_ids || [];
      const vaAffectedModule = vaAffectedModuleId.map(( sId ) => (
        ( aGraph.vaModule || []).find(( aModule ) => aModule.id === sId )
      ));
      const sAffectedModule = vaAffectedModule.map(( aModule, n ) => (
        aModule ? fModuleName( aModule ) : vaAffectedModuleId[ n ]
      )).join( ", " ) || "none";
      eItem.appendChild( fe( "p", "Affected modules: " + sAffectedModule,
        "module-notice" ));
      const eSummary = fe( "p",
        bFileSplit
          ? ( aProposal.result_modules || []).length + " file partitions"
          : ( aProposal.result_modules || []).length + " proposed modules",
        "module-notice" );
      eItem.appendChild( eSummary );
      eFileTree.appendChild( eItem );
    });
    const aSelectedProposal = ( aGraph.vaModuleProposal || []).find(
      ( aProposal ) => aProposal.id === sSelectedProposalId
    );
    if( aSelectedProposal ){
      const ePreview = fe( "li", null, "proposal-entry" );
      ePreview.appendChild( fe( "strong", "Proposed membership", "module-notice" ));
      const eMembers = fe( "ul", null, "module-members" );
      ( aSelectedProposal.result_modules || []).forEach(( aResult, nResult ) => {
        const eResult = fe( "li", null );
        const bFileSplit = aSelectedProposal.kind === "file-split";
        const vsColor = bFileSplit
          ? [ aResult.color || "#64748b" ]
          : aSelectedProposal.kind === "merge"
          ? ( aSelectedProposal.source_colors || []).map(( aColor ) => aColor.color )
          : [ aSelectedProposal.source_colors?.[ 0 ]?.color || "#8b5cf6",
            aResult.color || "#14b8a6" ];
        eResult.appendChild( fColorPair( vsColor, bFileSplit
          ? "Existing module color" : "Proposed module colors" ));
        eResult.appendChild( fe( "span", bFileSplit
          ? " " + ( aResult.module_name || aResult.module_id || "Unassigned" )
          : " Proposed module " + ( nResult + 1 )));
        const eDetail = fe( "ul", null, "module-members" );
        ( aResult.specification_ids || []).concat(
          ( aResult.source_statement_ids || []).map(( sId ) => sId + " (split candidate)")
        ).forEach(( sLabel ) => {
          const sId = sLabel.split( " " )[ 0 ];
          const eMember = fe( "li", null );
          const eLink = fe( "button", "#" + sLabel );
          eLink.type = "button";
          eLink.addEventListener( "click", () => fSelectNode( "s:" + sId,
            { bPushHistory: true }));
          eMember.appendChild( eLink );
          eDetail.appendChild( eMember );
        });
        ( aResult.files || []).forEach(( sPath ) => {
          const eMember = fe( "li", null );
          const eLink = fe( "button", sPath );
          eLink.type = "button";
          eLink.addEventListener( "click", () => {
            const aSource = maSource.get( sPath );
            fSelectFile( sPath, {
              bPushHistory: true, sTab: aSource?.vaKind[ 0 ] || "c"
            });
          });
          eMember.appendChild( eLink );
          eDetail.appendChild( eMember );
        });
        ( aResult.test_unit_ids || []).forEach(( sId ) => {
          const eMember = fe( "li", null );
          const eLink = fe( "button", "#" + sId.replace( /^#/, "" ));
          eLink.type = "button";
          eLink.addEventListener( "click", () => fSelectNode(
            "tu:" + sId.replace( /^#/, "" ), { bPushHistory: true }
          ));
          eMember.appendChild( eLink );
          eDetail.appendChild( eMember );
        });
        ( aResult.cross_module_test_unit_ids || []).forEach(( sId ) => {
          const eMember = fe( "li", "Cross-module: " + sId );
          eDetail.appendChild( eMember );
        });
        eResult.appendChild( eDetail );
        eMembers.appendChild( eResult );
      });
      ePreview.appendChild( eMembers );
      eFileTree.appendChild( ePreview );
    }
    if( ( aGraph.vaModuleProposal || []).length === 0 ){
      eFileTree.appendChild( fe( "li", "No current module proposals.", "empty" ));
    }
    if( bFocusInside && sFocusProposal ){
      eFileTree.querySelector( '[data-proposal-id="' + sFocusProposal + '"]' )
        ?.focus({ preventScroll: true });
    }
    else if( bFocusInside && sFocusTab ){
      eFileTabs.querySelector( '[data-kind="' + sFocusTab + '"]' )
        ?.focus({ preventScroll: true });
    }
    eLeftPane.scrollTop = nScrollTop;
    return;
  }
// @implements s-s906ft
// @implements s-q8m2v5
// @implements s-po5x3x
// @implements s-0scbtx
// @implements s-p7cquo
// @implements s-l54zgw
// @implements s-qtvmr3
// @implements s-1gc96f
// @implements s-v96kym
// @implements s-492yro
// @implements s-bmmmrm
// @implements s-ic5kke
// @tested-by #ut-bi86pp
// #im-aadaf1f2
  const vaFile = aGraph.vaSource
    .filter(( aSource ) => aSource.vaKind.includes( sActiveTab ))
    .sort(( aA, aB ) => aA.sPath.localeCompare( aB.sPath ));
  vaFile.forEach(( aSource ) => {
    const eItem = fe( "li", null );
    eItem.className = "file-entry";
    const bExpanded = asExpandedFile.has( aSource.sPath );
    const eFile = fe( "button", null, "file-button" );
    eFile.type = "button";
    eFile.dataset.filePath = aSource.sPath;
    eFile.setAttribute( "aria-expanded", String( bExpanded ));
    if( sCurrentPath === aSource.sPath && sSelectedTagKey === null
      && sSelectedNavigationGroupKey === null
    ){
      eFile.setAttribute( "aria-current", "true" );
    }
    eFile.appendChild( fe( "span", bExpanded ? "▾" : "▸", "file-caret" ));
    eFile.appendChild( fe( "span", aSource.sPath ));
    eFile.addEventListener( "click", ( e ) => {
      fSelectFile( aSource.sPath, {
        bPushHistory: true, bFromTree: true,
        nLeftViewportTop: e.currentTarget.getBoundingClientRect().top
      });
    });
    eItem.appendChild( eFile );
    if( bExpanded ){
      const asShownSynthetic = new Set();
      const fRenderTag = ( eParent, aTag ) => {
        const aTagNode = aTag.sNodeId ? maNode.get( aTag.sNodeId ) : null;
        if( aTagNode && aTagNode.sType === "impl" ){
          if( asShownSynthetic.has( aTagNode.id )){ return;}
          asShownSynthetic.add( aTagNode.id );
        }
        const eTagItem = fe( "li", null );
        const sKey = fsTagKey( aSource.sPath, aTag );
        const bCurrent = sSelectedTagKey === sKey
          || ( aTagNode && aTagNode.id === sSelected );
        const eTag = fe( bCurrent ? "span" : "button",
          fsTreeTagDisplay( aTag ), "tag-button" );
        if( bCurrent ){ eTag.tabIndex = -1;}
        else{ eTag.type = "button";}
        eTag.dataset.tagKey = sKey;
        eTag.title = fsTagPreview( aSource, aTag ) || aTag.sToken;
        eTag.setAttribute( "aria-label", aTag.sToken + " in " + aSource.sPath );
        fApplyModuleTagColor( eTag, aTag.sNodeId );
        if( bCurrent ){ eTag.setAttribute( "aria-current", "page" );}
        else{
          eTag.addEventListener( "click", ( e ) => fSelectTag( aSource, aTag, {
            bPushHistory: true, bFromTree: true,
            nLeftViewportTop: e.currentTarget.getBoundingClientRect().top
          }));
        }
        eTagItem.appendChild( eTag );
        eParent.appendChild( eTagItem );
      };
      const vaGroup = aSource.vaNavigationGroup || [];
      const fRenderGroups = ( eParent, sParentKey = null ) => {
        const vaChild = vaGroup.filter(( aGroup ) => (
          aGroup.sParentKey === sParentKey
        ));
        vaChild.forEach(( aGroup ) => {
          const eGroupItem = fe( "li", null, "navigation-group" );
          const bCurrentGroup = sCurrentPath === aSource.sPath
            && sSelectedNavigationGroupKey === aGroup.sKey;
          const eGroup = fe( bCurrentGroup ? "span" : "a", aGroup.sName,
            "navigation-group-button" );
          if( !bCurrentGroup ){
            eGroup.href = "#file=" + encodeURIComponent( aSource.sPath )
              + "&line=" + aGroup.nStartLine;
          }
          eGroup.dataset.filePath = aSource.sPath;
          eGroup.dataset.navigationGroup = aGroup.sKey;
          eGroup.setAttribute( "aria-label", "Open " + aGroup.sType + " "
            + aGroup.sName );
          if( bCurrentGroup ){
            eGroup.tabIndex = -1;
            eGroup.setAttribute( "aria-current", "page" );
          }
          else{
            eGroup.addEventListener( "click", ( e ) => {
              e.preventDefault();
              fSelectFile( aSource.sPath, {
                bPushHistory: true, nAnchorLine: aGroup.nStartLine,
                sNavigationGroupKey: aGroup.sKey, bFromTree: true,
                nLeftViewportTop: e.currentTarget.getBoundingClientRect().top
              });
            });
          }
          eGroupItem.appendChild( eGroup );
          const eChildren = fe( "ul", null, "file-tags navigation-group-children" );
          aGroup.vaTag.filter(( aTag ) => !aTag.sToken.startsWith( "@proves" ))
            .forEach(( aTag ) => fRenderTag( eChildren, aTag ));
          fRenderGroups( eChildren, aGroup.sKey );
          if( eChildren.childElementCount > 0 ){
            eGroupItem.appendChild( eChildren );
          }
          eParent.appendChild( eGroupItem );
        });
      };
      const eTags = fe( "ul", null );
      eTags.className = "file-tags";
      aSource.vaTag.filter(( aTag ) => !aTag.sNavigationGroupKey
        && !aTag.sToken.startsWith( "@proves" ))
        .forEach(( aTag ) => fRenderTag( eTags, aTag ));
      fRenderGroups( eTags );
      eItem.appendChild( eTags );
      if( aMotion?.sOpeningPath === aSource.sPath ){
        aMotion.eOpeningTags = eTags;
        aExpandedFileView = {
          sPath: aSource.sPath, eTags: eTags.cloneNode( true )
        };
      }
    }
    else if( aMotion?.sClosingPath === aSource.sPath
      && aMotion.eClosingTags
    ){
      eItem.appendChild( aMotion.eClosingTags );
    }
    eFileTree.appendChild( eItem );
  });
  if( vaFile.length === 0 ){
    eFileTree.appendChild( fe( "li", "No files in this category.", "empty" ));
  }
  if( bFocusInside ){
    const eFocus = sFocusTag
      ? Array.from( eFileTree.querySelectorAll( "[data-tag-key]" ) )
        .find(( eNode ) => eNode.dataset.tagKey === sFocusTag )
      : sFocusNavigationGroup
        ? Array.from( eFileTree.querySelectorAll( "[data-navigation-group]" ) )
          .find(( eNode ) => eNode.dataset.navigationGroup
            === sFocusNavigationGroup )
      : sFocusFile
        ? Array.from( eFileTree.querySelectorAll( "[data-file-path]" ) )
          .find(( eNode ) => eNode.dataset.filePath === sFocusFile )
        : sFocusTab
          ? eFileTabs.querySelector( '[data-kind="' + sFocusTab + '"]' )
          : null;
    eFocus?.focus({ preventScroll: true });
  }
  eLeftPane.scrollTop = nScrollTop;
  if( aMotion ){
    aMotion.eAnchor = Array.from( eFileTree.querySelectorAll( ".file-button" ))
      .find(( eFile ) => eFile.dataset.filePath === aMotion.sOpeningPath )
      || null;
  }
};

// @implements s-futoa8
// @implements s-pcwu6w
// @implements s-2jgq1p
// #im-c66afd73
// @tested-by #it-welhyr
// @tested-by #ut-dvye3w
// @tested-by #ut-f8d3xq
// @tested-by #ut-ib40ml
const fAnimateFileTransition = ( aMotion ) => {
  fCancelFileTransition();
  if( aMotion === null ){ return;}
  const nMotionId = nFileMotionId;
  const eClosing = aMotion.eClosingTags;
  const eOpening = aMotion.eOpeningTags;
  const eAnchor = aMotion.eAnchor;
  const nAnchorTop = aMotion.nAnchorTop;
  const fKeepAnchor = () => {
    if( !eAnchor || !Number.isFinite( nAnchorTop )){ return;}
    const nDelta = eAnchor.getBoundingClientRect().top - nAnchorTop;
    if( Math.abs( nDelta ) > 0.1 ){
      eLeftPane.scrollTop = Math.max( 0, eLeftPane.scrollTop + nDelta );
    }
  };
  const fRemoveClosing = () => eClosing?.remove();
  const fResetOpening = () => {
    if( !eOpening ){ return;}
    eOpening.style.removeProperty( "height" );
    eOpening.style.removeProperty( "overflow" );
    eOpening.style.removeProperty( "opacity" );
  };
  const bMotionAllowed = !window.matchMedia?.(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  if( !bMotionAllowed || typeof Element.prototype.animate !== "function" ){
    fRemoveClosing();
    fKeepAnchor();
    return;
  }
  const vaAnimation = [];
  if( eClosing ){
    const nHeight = eClosing.getBoundingClientRect().height
      || eClosing.scrollHeight;
    eClosing.style.overflow = "hidden";
    vaAnimation.push( eClosing.animate([
      { height: nHeight + "px", opacity: 1 },
      { height: "0px", opacity: 0 }
    ], { duration: 180, easing: "ease-in", fill: "forwards" }));
    vaFileMotionNodes.push( eClosing );
  }
  if( eOpening ){
    const nHeight = eOpening.scrollHeight
      || eOpening.getBoundingClientRect().height;
    eOpening.style.height = "0px";
    eOpening.style.overflow = "hidden";
    vaAnimation.push( eOpening.animate([
      { height: "0px", opacity: 0 },
      { height: nHeight + "px", opacity: 1 }
    ], { duration: 180, easing: "ease-out", fill: "forwards" }));
    eOpening.classList.add( "file-tags-rolling-down" );
    vaFileMotionNodes.push( eOpening );
  }
  vaFileAnimations = vaAnimation;
  fKeepAnchor();
  const fTrackAnchor = () => {
    if( nMotionId !== nFileMotionId ){ return;}
    fKeepAnchor();
    if( vaAnimation.some(( aAnimation ) => (
      aAnimation.playState !== "finished" && aAnimation.playState !== "idle"
    ))){
      window.requestAnimationFrame( fTrackAnchor );
      return;
    }
    vaAnimation.forEach(( aAnimation ) => aAnimation.cancel?.());
    fRemoveClosing();
    fResetOpening();
    eOpening?.classList.remove( "file-tags-rolling-down" );
    vaFileAnimations = [];
    vaFileMotionNodes = [];
    fKeepAnchor();
  };
  if( vaAnimation.length > 0 ){
    window.requestAnimationFrame( fTrackAnchor );
  }
  else{
    fRemoveClosing();
    fKeepAnchor();
  }
};

// @implements s-vg8mup
// @tested-by #ut-3wxggd
// @tested-by #ut-6h4kpa
// #im-ed9004aa
const fSetHistory = ( aState, aOptions ) => {
  if( aOptions.bFromHistory ){ return;}
  const aCurrent = window.history.state;
  if( aOptions.bPushHistory && aCurrent?.sPath === aState.sPath
    && aCurrent?.sTagKey === aState.sTagKey
    && aCurrent?.sNodeId === aState.sNodeId
    && aCurrent?.sTab === aState.sTab
    && aCurrent?.nAnchorLine === aState.nAnchorLine
    && aCurrent?.sNavigationGroupKey === aState.sNavigationGroupKey
    && JSON.stringify( aCurrent?.vaBreadcrumb || [] )
      === JSON.stringify( aState.vaBreadcrumb || [] )
  ){ return;}
  const sHash = aState.sTagKey
    ? "#tag=" + encodeURIComponent( aState.sTagKey )
    : "#file=" + encodeURIComponent( aState.sPath )
      + ( aState.nAnchorLine ? "&line=" + aState.nAnchorLine : "" );
  if( aOptions.bPushHistory ){
    window.history.pushState( aState, "", sHash );
  }
};

// @implements s-mj7kdq
// @tested-by #it-ovux5z
// @tested-by #ut-0c57cp
// @tested-by #ut-vcfyai
// @tested-by #ut-sy5k3g
// #im-a0d62e1d
const fScrollElementToThird = ( ePane, eTarget ) => {
  if( !eTarget || ePane.clientHeight === 0 ){ return;}
  const aPane = ePane.getBoundingClientRect();
  const aTarget = eTarget.getBoundingClientRect();
  ePane.scrollTop = Math.max( 0, ePane.scrollTop + aTarget.top - aPane.top
    - ePane.clientHeight / 3 );
};

// @implements s-46e2n8
// #im-2e8dd7a5
// @tested-by #it-ovux5z
// @tested-by #ut-5ho5kh
const fPreserveLeftSelectionPosition = ( aOptions ) => {
  if( !Number.isFinite( aOptions.nLeftViewportTop )){ return;}
  let eTarget = null;
  if( sSelectedTagKey !== null ){
    eTarget = Array.from( eFileTree.querySelectorAll( "[data-tag-key]" ))
      .find(( eEntry ) => eEntry.dataset.tagKey === sSelectedTagKey );
  }
  else if( sSelectedNavigationGroupKey !== null ){
    eTarget = Array.from( eFileTree.querySelectorAll(
      "[data-navigation-group]"
    )).find(( eEntry ) => eEntry.dataset.navigationGroup
      === sSelectedNavigationGroupKey );
  }
  else{
    eTarget = eFileTree.querySelector( ".file-button[aria-current='true']" );
  }
  if( !eTarget ){ return;}
  const nTargetTop = eTarget.getBoundingClientRect().top;
  eLeftPane.scrollTop = Math.max( 0, eLeftPane.scrollTop
    + nTargetTop - aOptions.nLeftViewportTop );
};

// @implements s-h4734p
// @implements s-9o22fp
// @implements s-y7h3u2
// @implements s-4ke08t
// @implements s-po5x3x
// @implements s-p7cquo
// @tested-by #it-48xluy
// @tested-by #it-irdg8w
// @tested-by #it-ohe6qc
// @tested-by #ut-o5iofw
// @tested-by #ut-y199qb
// @tested-by #ut-gq0ehg
// @tested-by #ut-5vzwqv
// #im-800c9539
const fSelectFile = ( sPath, aOptions = {}) => {
  const aSource = maSource.get( sPath );
  if( aSource === undefined ){ return;}
  const sPreviouslyExpanded = asExpandedFile.values().next().value || null;
  const aMotion = aOptions.bFromTree ? {
    sOpeningPath: sPreviouslyExpanded === sPath ? null : sPath,
    sClosingPath: sPreviouslyExpanded !== sPath ? sPreviouslyExpanded : null,
    nAnchorTop: aOptions.nLeftViewportTop
  } : null;
  const aNode = aOptions.sNodeId ? maNode.get( aOptions.sNodeId ) : null;
  if( aOptions.sTab ){
    sActiveTab = aOptions.sTab;
  }
  else if( aNode ){
    sActiveTab = aNode.sType === "s"
      ? sPreferredSpecTab : fsKindForTag( aSource, { sNodeId: aNode.id });
  }
  asExpandedFile.clear();
  asExpandedFile.add( sPath );
  sCurrentPath = sPath;
  sSelectedTagKey = null;
  sSelectedNavigationGroupKey = aOptions.sNavigationGroupKey || null;
  sSelected = aNode?.id || null;
  vaBreadcrumb = aOptions.bFromTree
    ? aNode ? [ aNode.id ] : []
    : aOptions.vaBreadcrumb || ( aNode
      ? vaBreadcrumb.concat( aNode.id ) : [] );
  if( aNode ){
    fRenderBreadcrumb();
    fRenderContextPath( aNode, aOptions );
  }
  else{
    document.getElementById( "breadcrumbs" ).hidden = true;
    const eContext = document.getElementById( "context-path" );
    eContext.replaceChildren();
    eContext.hidden = true;
  }
  fSetHistory({
    sPath, sTagKey: null, sNodeId: sSelected, sTab: sActiveTab, vaBreadcrumb,
    nAnchorLine: aOptions.nAnchorLine || null,
    sNavigationGroupKey: sSelectedNavigationGroupKey
  }, aOptions);
  fRenderFileTree( aMotion );
  if( aOptions.bFromTree ){ fPreserveLeftSelectionPosition( aOptions );}
  fAnimateFileTransition( aMotion );
  fShowSource( sPath, aOptions.nAnchorLine || null );
  if( aOptions.bFromTree && !Number.isInteger( aOptions.nAnchorLine )){
    fScrollElementToThird( eSourceView, eSourceFile );
  }
};

// @implements s-4ke08t
// @implements s-m9y3o3
// @implements s-hb9lk5
// @implements s-9b815b
// @implements s-p7cquo
// @implements s-0jh0fh
// @implements s-7d4b2m
// @implements s-vg8mup
// @implements s-4dzcmn
// @tested-by #it-ohe6qc
// @tested-by #it-uwklao
// @tested-by #ut-0iex6a
// @tested-by #ut-e2jv4m
// #im-428459af
const fSelectTag = ( aSource, aTag, aOptions = {}) => {
  const sPath = aSource.sPath;
  const sTagKey = fsTagKey( sPath, aTag );
  const sNodeId = aTag.sNodeId || null;
  if( !aOptions.bFromHistory && fbSameCurrentSpec( sNodeId )){ return; }
  fCancelFileTransition();
  sCurrentPath = sPath;
  sSelectedTagKey = sTagKey;
  sSelectedNavigationGroupKey = null;
  sSelected = sNodeId;
  asExpandedFile.clear();
  asExpandedFile.add( sPath );
  const aSelectedNode = sNodeId ? maNode.get( sNodeId ) : null;
  sActiveTab = aSelectedNode?.sType === "s"
    ? sPreferredSpecTab : fsKindForTag( aSource, aTag );
  if( sNodeId ){
    vaBreadcrumb = aOptions.bFromTree
      ? [ sNodeId ]
      : aOptions.vaBreadcrumb || vaBreadcrumb.concat( sNodeId );
    const aNode = maNode.get( sNodeId );
    if( aNode ){ fRenderContextPath( aNode, aOptions );}
  }
  else{
    vaBreadcrumb = [];
    const eContext = document.getElementById( "context-path" );
    eContext.replaceChildren();
    eContext.hidden = true;
  }
  fRenderBreadcrumb();
  fSetHistory({ sPath, sTagKey, sNodeId, sTab: sActiveTab, vaBreadcrumb,
    sNavigationGroupKey: null }, aOptions);
  fRenderFileTree();
  if( aOptions.bFromTree ){ fPreserveLeftSelectionPosition( aOptions );}
  else{
    const eSelectedTag = Array.from(
      eFileTree.querySelectorAll( "[data-tag-key]" )
    ).find(( eTag ) => eTag.dataset.tagKey === sTagKey );
    fScrollElementToThird( eLeftPane, eSelectedTag );
  }
  if( aOptions.bFromSource ){
    const eSelectedTag = Array.from(
      eFileTree.querySelectorAll( "[data-tag-key]" )
    ).find(( eTag ) => eTag.dataset.tagKey === sTagKey );
    eSelectedTag?.focus({ preventScroll: true });
  }
  fShowTagSnippet( sPath, aTag );
  if( aOptions.bFromTree ){
    fScrollElementToThird( eSourceView, eSourceFile );
  }
};

const fsClipPreview = ( sText ) => {
  const vsLine = sText.split( "\n" );
  let sPreview = vsLine.slice( 0, 12 ).join( "\n" );
  let bTruncated = vsLine.length > 12;
  if( sPreview.length > 400 ){
    sPreview = sPreview.slice( 0, 400 );
    bTruncated = true;
  }
  return sPreview === "" ? "" : bTruncated ? sPreview + "…" : sPreview;
};

// @implements s-hb9lk5
// @implements s-vt65jd
// #im-0aa04d3b
// @tested-by #it-uwklao
// @tested-by #ut-jcgs6r
// @tested-by #ut-4byn37
function fSelectNode( sId, aOptions = {}){
  const aNode = maNode.get( sId );
  if( aNode === undefined ){ return;}
  if( !aOptions.bFromHistory && fbSameCurrentSpec( sId )){ return; }
  const aSource = Array.from( maSource.values()).find(( aFile ) => (
    aFile.vaTag.some(( aTag ) => aTag.sNodeId === sId )
  ));
  const aTag = aSource?.vaTag.find(( aEntry ) => aEntry.sNodeId === sId );
  if( aSource && aTag ){
    fSelectTag( aSource, aTag, aOptions );
    return;
  }
  const sPath = aNode.sSourcePath || aNode.sPath;
  if( typeof sPath === "string" && maSource.has( sPath ) ){
    const vaBreadcrumbNext = aOptions.vaBreadcrumb || ( aOptions.bFromTree
      ? [ sId ] : (
      vaBreadcrumb[ vaBreadcrumb.length - 1 ] === sId
        ? vaBreadcrumb
        : vaBreadcrumb.concat( sId )
      ));
    fSelectFile( sPath, {
      ...aOptions,
      sNodeId: sId,
      vaBreadcrumb: vaBreadcrumbNext
    });
  }
}

// @implements s-af9xzw
// @implements s-vg8mup
// #im-5820e50a
// @tested-by #it-uwklao
// @tested-by #ut-0n8o3x
window.addEventListener( "popstate", ( e ) => {
  if( e.state?.sPath && maSource.has( e.state.sPath )){
    sActiveTab = e.state.sTab || maSource.get( e.state.sPath ).vaKind[ 0 ] || "c";
    if( [ "modules", "s" ].includes( sActiveTab )){
      sPreferredSpecTab = sActiveTab;
    }
    if( e.state.sTagKey ){
      const aSource = maSource.get( e.state.sPath );
      const aTag = aSource.vaTag.find(( aEntry ) => (
        fsTagKey( aSource.sPath, aEntry ) === e.state.sTagKey
      ));
      if( aTag ){
        fSelectTag( aSource, aTag, {
          bFromHistory: true,
          vaBreadcrumb: e.state.vaBreadcrumb
        });
      }
    }
    else{
      fSelectFile( e.state.sPath, {
        bFromHistory: true,
        sNodeId: e.state.sNodeId || null,
        sTab: e.state.sTab,
        nAnchorLine: e.state.nAnchorLine || null,
        sNavigationGroupKey: e.state.sNavigationGroupKey || null,
        vaBreadcrumb: e.state.vaBreadcrumb || []
      });
    }
  }
});

// @implements s-mj7kdq
// #im-e1a6e934
// @tested-by #ut-di23qu
// @tested-by #ut-lj4ehy
const fScrollToSourceLine = ( aSource, nAnchorLine ) => {
  if( /\.(?:md|markdown)$/i.test( aSource.sPath )){
    ( aSource.vaNavigationGroup || []).filter(( aGroup ) => (
      aGroup.sType === "heading"
    )).forEach(( aGroup, nIndex ) => {
      const eHeading = eSourceFile.querySelectorAll(
        "h1,h2,h3,h4,h5,h6"
      )[ nIndex ];
      if( eHeading ){ eHeading.dataset.sourceLine = aGroup.nStartLine;}
    });
  }
  fScrollElementToThird( eSourceView, eSourceFile.querySelector(
    '[data-source-line="' + nAnchorLine + '"]'
  ));
};

// @implements s-xqmdu3
// @implements s-77jgxd
// @implements s-18beuw
// @implements s-po5x3x
// @implements s-4x7kpx
// #im-6dcb3197
// @tested-by #it-2yyvm5
// @tested-by #it-93zh4n
// @tested-by #ut-uqncjp
// @tested-by #ut-rt1n4r
// @tested-by #ut-dts3q5
function fShowSource(
  sPath, nAnchorLine = null
){
  const aSource = maSource.get( sPath );
  if( aSource === undefined ){ return;}
  eSourceTitle.textContent = sPath;
  eSourceLocation.hidden = true;
  eSourceLocation.replaceChildren();
  eSourceEmpty.hidden = true;
  eNodeRelations.hidden = true;
  eNodeRelationsList.replaceChildren();
  eSourceFile.hidden = false;
  eSourceFile.replaceChildren();
  const sExtension = sPath.slice( sPath.lastIndexOf( "." ) + 1 ).toLowerCase();
  const sLanguage = fLanguageForSnippet( sPath );
  if( sExtension === "md" || sExtension === "markdown" ){
    fRenderFullMarkdownSource( eSourceFile, aSource );
  }
  else if( sLanguage !== null ){
    fRenderFullCodeSource( eSourceFile, aSource, sLanguage );
  }
  else{
    fRenderFullPlainSource( eSourceFile, aSource );
  }
  fLinkifySourceReferences( eSourceFile );
  if( Number.isInteger( nAnchorLine )){
    fScrollToSourceLine( aSource, nAnchorLine );
  }
}

// @implements s-5siv85
// @implements s-18beuw
// #im-9258ca85
// @tested-by #it-2yyvm5
// @tested-by #ut-i87cs4
function fSourceTagControl( aSource, aTag, nIndex ){
  const sPath = aSource.sPath;
  const sTagKey = fsTagKey( sPath, aTag );
  const bCurrent = sTagKey === sSelectedTagKey;
  const eTag = fe( "span", null,
    "source-tag" + ( bCurrent ? " source-tag-current" : "" ));
  fApplyModuleTagColor( eTag, aTag.sNodeId );
  eTag.dataset.tagKey = sTagKey;
  eTag.title = fsTagPreview( aSource, aTag ) || aTag.sToken;
  eTag.tabIndex = -1;
  if( bCurrent ){ eTag.classList.add( "source-tag-selected" );}
  if( bCurrent ){ eTag.setAttribute( "aria-current", "page" );}
  fAppendTaggedText( eTag, aTag.sToken, aSource, aTag, nIndex, bCurrent );
  const eFragment = document.createDocumentFragment();
  eFragment.appendChild( eTag );
  const eAnchor = fe( "span", null );
  eAnchor.id = "source-snippet-" + nIndex;
  eAnchor.dataset.tagKey = sTagKey;
  eAnchor.tabIndex = -1;
  eFragment.appendChild( eAnchor );
  return eFragment;
}

function fRenderFullPlainSource( eParent, aSource ){
  eParent.className = "source-plain";
  let nAt = 0;
  aSource.vaTag.forEach(( aTag, nIndex ) => {
    if(( aTag.bVirtual && !aTag.bPseudo ) || aTag.nStart < nAt
      || aTag.nEnd > aSource.sText.length
    ){ return;}
    if( aTag.bPseudo ){
      eParent.appendChild( document.createTextNode(
        aSource.sText.slice( nAt, aTag.nStart )
      ));
      eParent.appendChild( fSourceTagControl( aSource, aTag, nIndex ));
      eParent.appendChild( document.createTextNode( "\n" ));
      nAt = aTag.nStart;
      return;
    }
    eParent.appendChild( document.createTextNode(
      aSource.sText.slice( nAt, aTag.nStart )
    ));
    eParent.appendChild( fSourceTagControl( aSource, aTag, nIndex ));
    nAt = aTag.nEnd;
  });
  eParent.appendChild( document.createTextNode( aSource.sText.slice( nAt )));
}

function fRenderFullCodeSource( eParent, aSource, sLanguage ){
  eParent.className = "code-snippet";
  const ePre = fe( "pre", null, "source-code" );
  const eCode = fe( "code", null, "language-" + sLanguage );
  const fAppendSourceRange = ( nStart, nEnd ) => {
    const nLine = aSource.sText.slice( 0, nStart ).split( "\n" ).length;
    fAppendHighlightedCode( eCode, aSource.sText.slice( nStart, nEnd ),
      sLanguage, nLine );
  };
  let nAt = 0;
  aSource.vaTag.forEach(( aTag, nIndex ) => {
    if(( aTag.bVirtual && !aTag.bPseudo ) || aTag.nStart < nAt
      || aTag.nEnd > aSource.sText.length
    ){ return;}
    if( aTag.bPseudo ){
      fAppendHighlightedCode(
        eCode, aSource.sText.slice( nAt, aTag.nStart ), sLanguage
      );
      eCode.appendChild( fSourceTagControl( aSource, aTag, nIndex ));
      eCode.appendChild( document.createTextNode( "\n" ));
      nAt = aTag.nStart;
      return;
    }
    fAppendSourceRange( nAt, aTag.nStart );
    eCode.appendChild( fSourceTagControl( aSource, aTag, nIndex ));
    nAt = aTag.nEnd;
  });
  fAppendSourceRange( nAt, aSource.sText.length );
  ePre.appendChild( eCode );
  eParent.appendChild( ePre );
}

function fRenderFullMarkdownSource( eParent, aSource ){
  eParent.className = "markdown-snippet";
  const vaTag = aSource.vaTag.map(( aTag, nIndex ) => ({ aTag, nIndex }))
    .filter(( aEntry ) => !aEntry.aTag.bVirtual || aEntry.aTag.bPseudo);
  let sMarkdown = "";
  let nAt = 0;
  vaTag.forEach(({ aTag }, nIndex ) => {
    if( aTag.nStart < nAt || aTag.nEnd > aSource.sText.length ){ return;}
    if( aTag.bPseudo ){
      const sBetween = aSource.sText.slice( nAt, aTag.nStart );
      sMarkdown += sBetween + "ZZCONCORDTAG" + nIndex + "ZZ\n";
      nAt = aTag.nStart;
      return;
    }
    sMarkdown += aSource.sText.slice( nAt, aTag.nStart )
      + "ZZCONCORDTAG" + nIndex + "ZZ";
    nAt = aTag.nEnd;
  });
  sMarkdown += aSource.sText.slice( nAt );
  fRenderMarkdownSnippet( eParent, sMarkdown );
  const aWalker = document.createTreeWalker( eParent, NodeFilter.SHOW_TEXT );
  const vaText = [];
  while( aWalker.nextNode()){ vaText.push( aWalker.currentNode );}
  vaText.forEach(( eText ) => {
    const rTag = /ZZCONCORDTAG(\d+)ZZ/g;
    const sText = eText.textContent;
    let nTextAt = 0;
    let aMatch;
    if( !rTag.test( sText )){
      rTag.lastIndex = 0;
      return;
    }
    rTag.lastIndex = 0;
    const eFragment = document.createDocumentFragment();
    while(( aMatch = rTag.exec( sText )) !== null ){
      eFragment.appendChild( document.createTextNode(
        sText.slice( nTextAt, aMatch.index )
      ));
      const aEntry = vaTag[ Number( aMatch[ 1 ] ) ];
      if( aEntry ){
        eFragment.appendChild( fSourceTagControl(
          aSource, aEntry.aTag, aEntry.nIndex
        ));
      }
      nTextAt = aMatch.index + aMatch[ 0 ].length;
    }
    eFragment.appendChild( document.createTextNode( sText.slice( nTextAt )));
    eText.parentNode.replaceChild( eFragment, eText );
  });
}

// @implements s-paybrj
// @implements s-1uk931
// @implements s-5nelav
// @implements s-a26d95
// #im-b189b283
// @tested-by #it-p35gr6
// @tested-by #ut-edo46o
function fAppendTaggedText( eParent, sText, aSource, aTag, nIndex, bCurrent ){
  const rTag = /(?:^|[^A-Za-z0-9_])((?:#)?(?:im|tu|ut|it|m|s|g|i|p|t|c)-[a-z0-9]+(?:@[a-f0-9]{7})?)/g;
  let nAt = 0;
  let aMatch;
  while(( aMatch = rTag.exec( sText )) !== null ){
    const nStart = aMatch.index + aMatch[ 0 ].length - aMatch[ 1 ].length;
    fAppendSourceSnippetPart( eParent, sText.slice( nAt, nStart ),
      aSource, aTag, nIndex, bCurrent );
    const sToken = aMatch[ 1 ];
    const sNodeId = fsNodeIdForArtifactReference( sToken );
    const bCurrentReference = bCurrent && sNodeId !== null
      && sNodeId === aTag.sNodeId;
    if( sNodeId !== null && !bCurrentReference ){
      const sLabel = fsArtifactReferenceLabel( sToken );
      const eLink = fe( "a", sLabel, "tag source-reference-tag" );
      fApplyModuleTagColor( eLink, sNodeId );
      eLink.href = "#node=" + encodeURIComponent( sNodeId );
      eLink.dataset.nodeId = sNodeId;
      eLink.setAttribute( "aria-label", "Open " + sLabel );
      eLink.addEventListener( "click", ( e ) => {
        e.preventDefault();
        fSelectNode( sNodeId, { bPushHistory: true });
      });
      eParent.appendChild( eLink );
    }
    else{
      const eLabel = fe( "span", fsArtifactReferenceLabel( sToken ), "tag" );
      fApplyModuleTagColor( eLabel, sNodeId );
      if( bCurrentReference ){
        eLabel.setAttribute( "aria-current", "page" );
      }
      eParent.appendChild( eLabel );
    }
    nAt = nStart + sToken.length;
  }
  fAppendSourceSnippetPart( eParent, sText.slice( nAt ),
    aSource, aTag, nIndex, bCurrent );
}

const fsNodeIdForArtifactReference = ( sToken ) => {
  const sReference = sToken.replace( /^#/, "" ).split( "@", 1 )[ 0 ];
  const vsPart = /^(im|tu|ut|it|m|s|g|i|t|c)-/.exec( sReference );
  if( vsPart === null ){ return null;}
  const sPrefix = vsPart[ 1 ];
  const sType = {
    im: "impl", tu: "tu", ut: "tu", it: "tu", m: "m", s: "s", g: "g",
    i: "i", t: "tu", c: "c"
  }[ sPrefix ];
  const sKey = sPrefix === "im"
    ? "#" + sReference : sReference;
  const sNodeId = sType + ":" + sKey;
  return maNode.has( sNodeId ) ? sNodeId : null;
};

// @implements s-paybrj
// @implements s-1uk931
// @implements s-5nelav
// @implements s-a26d95
// #im-f752ecd7
// @tested-by #it-p35gr6
// @tested-by #ut-haoj4t
function fLinkifySourceReferences( eSource ){
  const aWalker = document.createTreeWalker( eSource, NodeFilter.SHOW_TEXT );
  const vaText = [];
  while( aWalker.nextNode()){ vaText.push( aWalker.currentNode );}
  vaText.forEach(( eText ) => {
    if( eText.parentElement?.closest( "a, .source-tag" )){ return;}
    const sText = eText.textContent;
    const rTag = /(?:^|[^A-Za-z0-9_])((?:#)?(?:im|tu|ut|it|m|s|g|i|p|t|c)-[a-z0-9]+(?:@[a-f0-9]{7})?)/g;
    const eFragment = document.createDocumentFragment();
    let nAt = 0;
    let bChanged = false;
    let aMatch;
    while(( aMatch = rTag.exec( sText )) !== null ){
      const sToken = aMatch[ 1 ];
      const nStart = aMatch.index + aMatch[ 0 ].length - sToken.length;
      const sNodeId = fsNodeIdForArtifactReference( sToken );
      if( sNodeId === null ){
        continue;
      }
      bChanged = true;
      eFragment.appendChild( document.createTextNode(
        sText.slice( nAt, nStart )
      ));
      if( sNodeId === sSelected ){
        const sLabel = fsArtifactReferenceLabel( sToken );
        const eLabel = fe( "span", sLabel, "tag source-reference-tag" );
        fApplyModuleTagColor( eLabel, sNodeId );
        eLabel.setAttribute( "aria-current", "page" );
        eFragment.appendChild( eLabel );
      }
      else{
        const sLabel = fsArtifactReferenceLabel( sToken );
        const eLink = fe( "a", sLabel, "tag source-reference-tag" );
        fApplyModuleTagColor( eLink, sNodeId );
        eLink.href = "#node=" + encodeURIComponent( sNodeId );
        eLink.dataset.nodeId = sNodeId;
        eLink.setAttribute( "aria-label", "Open " + sLabel );
        eLink.addEventListener( "click", ( e ) => {
          e.preventDefault();
          fSelectNode( sNodeId, { bPushHistory: true });
        });
        eFragment.appendChild( eLink );
      }
      nAt = nStart + sToken.length;
    }
    if( bChanged ){
      eFragment.appendChild( document.createTextNode( sText.slice( nAt )));
      eText.parentNode.replaceChild( eFragment, eText );
    }
  });
}

const fAppendSourceSnippetPart = (
  eParent, sText, aSource, aTag, nIndex, bCurrent
) => {
  if( sText === "" ){ return;}
  if( bCurrent ){
    eParent.appendChild( document.createTextNode( sText ));
    return;
  }
  const eLink = fe( "a", sText, "source-tag-local" );
  eLink.href = "#source-snippet-" + nIndex;
  eLink.setAttribute( "aria-label", "View source snippet for " + aTag.sToken );
  eLink.addEventListener( "click", ( e ) => {
    e.preventDefault();
    fSelectTag( aSource, aTag, { bPushHistory: true, bFromSource: true });
  });
  eParent.appendChild( eLink );
};

// @implements s-7buwlw
// #im-c7c092e2
// @tested-by #it-93zh4n
// @tested-by #ut-wnyc9l
function fLanguageForSnippet( sPath ){
  const nDot = sPath.lastIndexOf( "." );
  if( nDot < 0 ){ return null;}
  const sExtension = sPath.slice( nDot + 1 ).toLowerCase();
  const maLanguage = {
    js: "javascript", cjs: "javascript", mjs: "javascript", jsx: "javascript",
    javascript: "javascript",
    ts: "typescript", cts: "typescript", mts: "typescript", tsx: "typescript",
    typescript: "typescript", css: "css", html: "html", htm: "html",
    rs: "rust", rust: "rust", sh: "bash", bash: "bash", shell: "bash"
  };
  return maLanguage[ sExtension ] || null;
}

function fAppendInlineMarkdown( eParent, sText ){
  const fAppendText = ( sValue ) => eParent.appendChild(
    document.createTextNode( sValue )
  );
  const fFindClosing = ( sDelimiter, nStart ) => (
    sText.indexOf( sDelimiter, nStart + sDelimiter.length )
  );
  let nAt = 0;
  let nPlain = 0;
  while( nAt < sText.length ){
    let sDelimiter = null;
    let sTag = null;
    if( sText.startsWith( "**", nAt )){ sDelimiter = "**"; sTag = "strong";}
    else if( sText.startsWith( "__", nAt )){ sDelimiter = "__"; sTag = "strong";}
    else if( sText.startsWith( String.fromCharCode( 96 ), nAt )){
      sDelimiter = String.fromCharCode( 96 ); sTag = "code";
    }
    else if( sText[ nAt ] === "*" ){ sDelimiter = "*"; sTag = "em";}
    else if( sText[ nAt ] === "_" ){ sDelimiter = "_"; sTag = "em";}
    if( sDelimiter !== null ){
      const nClose = fFindClosing( sDelimiter, nAt );
      if( nClose > nAt + sDelimiter.length ){
        fAppendText( sText.slice( nPlain, nAt ));
        eParent.appendChild( fe(
          sTag, sText.slice( nAt + sDelimiter.length, nClose ),
          sTag === "code" ? "markdown-inline-code" : ""
        ));
        nAt = nClose + sDelimiter.length;
        nPlain = nAt;
        continue;
      }
    }
    if( sText[ nAt ] === "[" ){
      const nLabelEnd = sText.indexOf( "](", nAt + 1 );
      const nHrefEnd = nLabelEnd < 0 ? -1 : sText.indexOf( ")", nLabelEnd + 2 );
      if( nLabelEnd > nAt && nHrefEnd > nLabelEnd ){
        const sHref = sText.slice( nLabelEnd + 2, nHrefEnd ).trim();
        const sHrefLower = sHref.toLowerCase();
        if( sHrefLower.startsWith( "https://" )
          || sHrefLower.startsWith( "http://" )
          || sHrefLower.startsWith( "mailto:" ) || sHref.startsWith( "#" )
        ){
          fAppendText( sText.slice( nPlain, nAt ));
          const eLink = fe( "a", sText.slice( nAt + 1, nLabelEnd ));
          eLink.href = sHref;
          if( sHrefLower.startsWith( "https://" )
            || sHrefLower.startsWith( "http://" )
          ){
            eLink.target = "_blank";
            eLink.rel = "noopener noreferrer";
          }
          eParent.appendChild( eLink );
          nAt = nHrefEnd + 1;
          nPlain = nAt;
          continue;
        }
      }
    }
    nAt++;
  }
  fAppendText( sText.slice( nPlain ));
}

function fMarkdownHeading( sLine ){
  let nAt = 0;
  while( sLine[ nAt ] === "#" && nAt < 6 ){ nAt++;}
  return nAt > 0 && ( sLine[ nAt ] === " " || sLine[ nAt ] === "\t" )
    ? nAt : 0;
}

function fMarkdownListItem( sLine ){
  let nAt = 0;
  while( sLine[ nAt ] === " " ){ nAt++;}
  if( [ "-", "+", "*" ].includes( sLine[ nAt ] )
    && ( sLine[ nAt + 1 ] === " " || sLine[ nAt + 1 ] === "\t" )
  ){
    return { sType: "ul", nIndent: nAt, nContent: nAt + 2 };
  }
  let nDigits = nAt;
  while( sLine[ nDigits ] >= "0" && sLine[ nDigits ] <= "9" ){ nDigits++;}
  if( nDigits > nAt && sLine[ nDigits ] === "."
    && ( sLine[ nDigits + 1 ] === " " || sLine[ nDigits + 1 ] === "\t" )
  ){
    return { sType: "ol", nIndent: nAt, nContent: nDigits + 2 };
  }
  return null;
}

function faMarkdownFence( sLine ){
  const sTrimmed = sLine.trimStart();
  const cMarker = sTrimmed.charCodeAt( 0 ) === 96 ? 96
    : sTrimmed[ 0 ] === "~" ? 126 : 0;
  if( cMarker === 0 ){ return null;}
  let nLength = 0;
  while( sTrimmed.charCodeAt( nLength ) === cMarker ){ nLength++;}
  if( nLength < 3 ){ return null;}
  return {
    sMarker: String.fromCharCode( cMarker ),
    nLength,
    sLanguage: sTrimmed.slice( nLength ).trim().split( /\s+/ )[ 0 ] || ""
  };
}

const fbMarkdownTagLine = ( sLine ) => /^\s*ZZCONCORDTAG\d+ZZ\s*$/.test( sLine );

function fbMarkdownBlockStart( sLine ){
  const sTrimmed = sLine.trimStart();
  return fbMarkdownTagLine( sLine )
    || fMarkdownHeading( sTrimmed ) > 0
    || sTrimmed.startsWith( ">" )
    || faMarkdownFence( sLine ) !== null
    || fMarkdownListItem( sLine ) !== null;
}

// @implements s-87u29g
// @implements s-e0cgqs
// @implements s-pibra6
// #im-f6d2983c
// @tested-by #it-ybn0le
// @tested-by #it-93zh4n
// @tested-by #ut-3adrff
// @tested-by #ut-d9kjo3
function fRenderMarkdownSnippet( eParent, sText ){
  eParent.className = "markdown-snippet";
  const vaLine = sText.split( "\n" );
  let nLine = 0;
  while( nLine < vaLine.length ){
    if( vaLine[ nLine ].trim() === "" ){ nLine++; continue;}
    if( fbMarkdownTagLine( vaLine[ nLine ] )){
      const eTagLine = fe( "p", null, "markdown-tag-line" );
      fAppendInlineMarkdown( eTagLine, vaLine[ nLine ].trim());
      eParent.appendChild( eTagLine );
      nLine++;
      continue;
    }
    const aFence = faMarkdownFence( vaLine[ nLine ] );
    if( aFence !== null ){
      nLine++;
      const vaCode = [];
      while( nLine < vaLine.length ){
        const sCandidate = vaLine[ nLine ].trimStart();
        let nCloseLength = 0;
        while( sCandidate[ nCloseLength ] === aFence.sMarker ){
          nCloseLength++;
        }
        if( nCloseLength >= aFence.nLength
          && sCandidate.slice( nCloseLength ).trim() === ""
        ){
          nLine++;
          break;
        }
        vaCode.push( vaLine[ nLine++ ] );
      }
      const ePre = fe( "pre", null, "source-code" );
      const eCode = fe( "code", null );
      const sLanguage = aFence.sLanguage === ""
        ? null : fLanguageForSnippet( "source." + aFence.sLanguage );
      if( sLanguage === null ){
        eCode.textContent = vaCode.join( "\n" );
      }
      else{
        eCode.className = "language-" + sLanguage;
        fAppendHighlightedCode( eCode, vaCode.join( "\n" ), sLanguage );
      }
      ePre.appendChild( eCode );
      eParent.appendChild( ePre );
      continue;
    }
    const nHeading = fMarkdownHeading( vaLine[ nLine ].trimStart() );
    if( nHeading > 0 ){
      const sTrimmed = vaLine[ nLine ].trimStart();
      const eHeading = fe( "h" + nHeading, null );
      fAppendInlineMarkdown( eHeading, sTrimmed.slice( nHeading ).trim() );
      eParent.appendChild( eHeading );
      nLine++;
      continue;
    }
    if( vaLine[ nLine ].trimStart().startsWith( ">" )){
      const eQuote = fe( "blockquote", null );
      while( nLine < vaLine.length && vaLine[ nLine ].trimStart().startsWith( ">" )){
        const sQuote = vaLine[ nLine ].trimStart().slice( 1 ).replace( /^ /, "" );
        const eParagraph = fe( "p", null );
        fAppendInlineMarkdown( eParagraph, sQuote );
        eQuote.appendChild( eParagraph );
        nLine++;
      }
      eParent.appendChild( eQuote );
      continue;
    }
    const aListItem = fMarkdownListItem( vaLine[ nLine ] );
    if( aListItem !== null ){
      const eList = fe( aListItem.sType, null );
      while( nLine < vaLine.length ){
        const aNextItem = fMarkdownListItem( vaLine[ nLine ] );
        if( aNextItem === null || aNextItem.sType !== aListItem.sType
          || aNextItem.nIndent !== aListItem.nIndent
        ){ break;}
        const eItem = fe( "li", null );
        const vsItem = [ vaLine[ nLine ].slice( aNextItem.nContent ).trim() ];
        nLine++;
        while( nLine < vaLine.length && vaLine[ nLine ].trim() !== "" ){
          if( fbMarkdownTagLine( vaLine[ nLine ] )){ break;}
          if( fMarkdownListItem( vaLine[ nLine ] ) !== null ){ break;}
          let nIndent = 0;
          while( vaLine[ nLine ][ nIndent ] === " " ){ nIndent++;}
          if( nIndent < aNextItem.nContent ){ break;}
          vsItem.push( vaLine[ nLine ].slice( aNextItem.nContent ).trim());
          nLine++;
        }
        fAppendInlineMarkdown( eItem, vsItem.join( " " ));
        eList.appendChild( eItem );
      }
      eParent.appendChild( eList );
      continue;
    }
    const vaParagraph = [];
    while( nLine < vaLine.length && vaLine[ nLine ].trim() !== ""
      && !fbMarkdownBlockStart( vaLine[ nLine ] )
    ){
      vaParagraph.push( vaLine[ nLine ].trim() );
      nLine++;
    }
    const eParagraph = fe( "p", null );
    fAppendInlineMarkdown( eParagraph, vaParagraph.join( " " ));
    eParent.appendChild( eParagraph );
  }
}

// @implements s-7buwlw
// @tested-by #it-93zh4n
// @tested-by #ut-fw39mp
// #im-0bac0840
function fAppendHighlightedCode( eCode, sText, sLanguage, nStartLine = null ){
  const asKeywords = {
    javascript: "async await break case catch class const continue debugger default delete do else export extends finally for from function if import in instanceof let new of return static super switch this throw try typeof var void while with yield true false null undefined",
    typescript: "abstract any as asserts async await boolean break case catch class const continue declare default delete do else enum export extends finally for from function if implements import in infer instanceof interface is keyOf let module namespace never new number object of package private protected public readonly require return set static string super switch symbol this throw try type typeof undefined unique unknown var void while with yield true false null",
    css: "@media @supports important inherit initial unset auto none block inline flex grid absolute relative fixed sticky",
    rust: "as async await break const continue crate else enum extern false fn for if impl in let loop match mod move mut pub ref return self Self static struct super trait true type unsafe use where while",
    bash: "case do done elif else esac fi for function if in local readonly select then time until while export return shift set unset",
    html: ""
  };
  const asKeyword = new Set(( asKeywords[ sLanguage ] || "" ).split( " " ));
  const fIdentifier = ( sChar ) => ( sChar >= "a" && sChar <= "z" )
    || ( sChar >= "A" && sChar <= "Z" ) || sChar === "_" || sChar === "$";
  const fDigit = ( sChar ) => sChar >= "0" && sChar <= "9";
  let nLine = nStartLine;
  const fAppendLineAnchor = () => {
    if( nLine === null ){ return;}
    const eAnchor = fe( "span", null, "source-line-anchor" );
    eAnchor.dataset.sourceLine = String( nLine++ );
    eCode.appendChild( eAnchor );
  };
  const fAppendText = ( sPart, sClass = "" ) => {
    const vaPart = sPart.split( "\n" );
    vaPart.forEach(( sLine, nIndex ) => {
      if( nIndex > 0 ){
        eCode.appendChild( document.createTextNode( "\n" ));
        fAppendLineAnchor();
      }
      if( sLine !== "" ){
        eCode.appendChild( sClass === ""
          ? document.createTextNode( sLine ) : fe( "span", sLine, sClass ));
      }
    });
  };
  fAppendLineAnchor();
  const fAppendToken = ( sClass, sToken ) => fAppendText( sToken, sClass );
  let nAt = 0;
  let nPlain = 0;
  while( nAt < sText.length ){
    let nEnd = nAt;
    let sClass = "";
    if( sLanguage === "html" && sText.startsWith( "<!--", nAt )){
      const nClose = sText.indexOf( "-->", nAt + 4 );
      nEnd = nClose < 0 ? sText.length : nClose + 3;
      sClass = "token-comment";
    }
    else if( sLanguage === "html" && sText[ nAt ] === "<"
      && ( sText[ nAt + 1 ] === "/" || fIdentifier( sText[ nAt + 1 ] ))
    ){
      const nClose = sText.indexOf( ">", nAt + 1 );
      nEnd = nClose < 0 ? sText.length : nClose + 1;
      sClass = "token-markup";
    }
    else if(( sText.startsWith( "/*", nAt )
        || sText.startsWith( "//", nAt )
        || ( sLanguage === "bash" && sText[ nAt ] === "#" ))
    ){
      const nNewline = sText.indexOf( "\n", nAt );
      const nCommentEnd = sText.startsWith( "/*", nAt )
        ? sText.indexOf( "*/", nAt + 2 ) : -1;
      nEnd = nCommentEnd >= 0 && ( nNewline < 0 || nCommentEnd < nNewline )
        ? nCommentEnd + 2 : ( nNewline < 0 ? sText.length : nNewline );
      sClass = "token-comment";
    }
    else if( sText[ nAt ] === "\"" || sText[ nAt ] === "'"
      || ( sLanguage === "javascript" && sText.charCodeAt( nAt ) === 96 )
      || ( sLanguage === "typescript" && sText.charCodeAt( nAt ) === 96 )
    ){
      const sQuote = sText[ nAt ];
      nEnd = nAt + 1;
      while( nEnd < sText.length ){
        if( sText[ nEnd ] === "\\" ){ nEnd += 2; continue;}
        if( sText[ nEnd ] === sQuote ){ nEnd++; break;}
        nEnd++;
      }
      sClass = "token-string";
    }
    else if( fDigit( sText[ nAt ] )){
      nEnd++;
      while( nEnd < sText.length
        && ( fDigit( sText[ nEnd ] ) || sText[ nEnd ] === "." )
      ){ nEnd++;}
      sClass = "token-number";
    }
    else if( fIdentifier( sText[ nAt ] )){
      nEnd++;
      while( nEnd < sText.length
        && ( fIdentifier( sText[ nEnd ] ) || fDigit( sText[ nEnd ] ))
      ){ nEnd++;}
      if( asKeyword.has( sText.slice( nAt, nEnd ))) sClass = "token-keyword";
    }
    if( nEnd > nAt && sClass !== "" ){
      fAppendText( sText.slice( nPlain, nAt ));
      fAppendToken( sClass, sText.slice( nAt, nEnd ));
      nAt = nEnd;
      nPlain = nAt;
    }
    else{ nAt++;}
  }
  fAppendText( sText.slice( nPlain ));
}

function fRenderCodeSnippet( eParent, sText, sLanguage ){
  eParent.className = "code-snippet";
  const ePre = fe( "pre", null, "source-code" );
  const eCode = fe( "code", null, "language-" + sLanguage );
  fAppendHighlightedCode( eCode, sText, sLanguage );
  ePre.appendChild( eCode );
  eParent.appendChild( ePre );
}

function fRenderSelectedSnippet( sPath, sText, eParent = eSourceFile ){
  const sExtension = sPath.slice( sPath.lastIndexOf( "." ) + 1 ).toLowerCase();
  if( sExtension === "md" || sExtension === "markdown" ){
    fRenderMarkdownSnippet( eParent, sText );
    return;
  }
  const sLanguage = fLanguageForSnippet( sPath );
  if( sLanguage === null ){
    eParent.className = "source-plain";
    eParent.appendChild( document.createTextNode( sText ));
    return;
  }
  fRenderCodeSnippet( eParent, sText, sLanguage );
}

// @implements s-fnp72m
// #im-d5df5f41
// @tested-by #ut-2xxmqo
// @tested-by #ut-tlvpq0
function fShowTagSnippet( sPath, aTag ){
  const aSource = maSource.get( sPath );
  if( aSource === undefined ){ return;}
  const nStart = aTag.nSnippetStart ?? aTag.nEnd;
  const nEnd = aTag.nSnippetEnd ?? aSource.sText.length;
  const eFileLink = fe( "a", sPath );
  eFileLink.href = "#file=" + encodeURIComponent( sPath );
  eFileLink.setAttribute( "aria-label", "Open full source file " + sPath );
  eFileLink.addEventListener( "click", ( e ) => {
    e.preventDefault();
    fSelectFile( sPath, {
      bPushHistory: true,
      sNodeId: aTag.sNodeId || undefined,
      vaBreadcrumb: aTag.sNodeId ? vaBreadcrumb.slice() : []
    });
  });
  const nStartLine = aSource.sText.slice( 0, nStart ).split( "\n" ).length;
  let nEndLine = aSource.sText.slice( 0, nEnd ).split( "\n" ).length;
  if( nEnd > 0 && aSource.sText[ nEnd - 1 ] === "\n" ){ nEndLine--;}
  nEndLine = Math.max( nStartLine, nEndLine );
  const sLineRange = nStartLine === nEndLine
    ? "L" + nStartLine : "L" + nStartLine + "-L" + nEndLine;
  const eLineLink = fe( "a", sLineRange );
  eLineLink.href = "#tag=" + encodeURIComponent( fsTagKey( sPath, aTag ));
  eLineLink.setAttribute( "aria-label", "Current source lines " + sLineRange );
  eLineLink.addEventListener( "click", ( e ) => {
    e.preventDefault();
    fSelectTag( aSource, aTag, { bPushHistory: true });
  });
  eSourceTitle.textContent = fsTreeTagDisplay( aTag );
  eSourceLocation.replaceChildren( eFileLink, document.createTextNode( " · " ), eLineLink );
  eSourceLocation.hidden = false;
  eSourceEmpty.hidden = true;
  eSourceFile.hidden = false;
  eSourceFile.replaceChildren();
  fRenderSelectedSnippet( sPath, aTag.sSnippetText
    ?? aSource.sText.slice( nStart, nEnd ).trim());
  fRenderTagRelationships( aTag.sNodeId );
}

const asRelationLabel = {
  "superseded by": [ "superseded by", "supersedes" ],
  "derived from": [ "derived-from", "derived-by" ],
  includes: [ "includes", "included-by" ],
  proves: [ "proof-of", "proved-by" ],
  guards: [ "guards", "guarded-by" ],
  implements: [ "implemented-from", "implemented-by" ],
  "tested by": [ "tested-by", "tests" ],
  checks: [ "checks", "checked-by" ],
  follows: [ "follows", "followed-by" ]
};

// @implements s-i9jl91
// @implements s-21fca6
// #im-c44a4b24
// @tested-by #ut-gp3o0l
// @tested-by #ut-3xvjbl
function fRenderTagRelationships( sSelectedId ){
  eNodeRelations.hidden = true;
  eNodeRelationsList.replaceChildren();
  const aSelected = maNode.get( sSelectedId );
  if( aSelected === undefined ){ return;}
  const vaRelationship = aGraph.vaEdge.flatMap(( aEdge ) => {
    if( aEdge.sFrom === sSelectedId ){
      return [{ sNodeId: aEdge.sTo, sRelation: aEdge.sRelation, bIncoming: false }];
    }
    if( aEdge.sTo === sSelectedId ){
      return [{ sNodeId: aEdge.sFrom, sRelation: aEdge.sRelation, bIncoming: true }];
    }
    return [];
  });
  const maGroup = new Map();
  vaRelationship.forEach(( aLink ) => {
    const aNode = maNode.get( aLink.sNodeId );
    if( aNode === undefined ){ return;}
    const vaLabel = asRelationLabel[ aLink.sRelation ] || [
      aLink.sRelation, aLink.sRelation + "-by"
    ];
    const sLabel = vaLabel[ aLink.bIncoming ? 1 : 0 ];
    const vaNode = maGroup.get( sLabel ) || [];
    if( !vaNode.some(( aEntry ) => aEntry.id === aNode.id )){
      vaNode.push( aNode );
      maGroup.set( sLabel, vaNode );
    }
  });
  maGroup.forEach(( vaNode, sLabel ) => {
    const eItem = fe( "li", null );
    eItem.appendChild( fe( "strong", sLabel + ": " ));
    const eTargets = fe( "ul", null, "relationship-targets" );
    vaNode.forEach(( aNode ) => {
      const eTarget = fe( "li", null );
      if( aNode.id === sSelectedId ){
        const eCurrent = fe( "span", fsNodeTagLabel( aNode ));
        eCurrent.setAttribute( "aria-current", "page" );
        fApplyModuleTagColor( eCurrent, aNode.id );
        eTarget.appendChild( eCurrent );
      }
      else{
        const eLink = fe( "a", fsNodeTagLabel( aNode ));
        fApplyModuleTagColor( eLink, aNode.id );
        eLink.href = "#node=" + encodeURIComponent( aNode.id );
        eLink.addEventListener( "click", ( e ) => {
          e.preventDefault();
          fSelectNode( aNode.id, { bPushHistory: true });
        });
        eTarget.appendChild( eLink );
      }
      eTargets.appendChild( eTarget );
    });
    eItem.appendChild( eTargets );
    eNodeRelationsList.appendChild( eItem );
  });
  eNodeRelations.hidden = eNodeRelationsList.childElementCount === 0;
}

// @implements s-1xji25
// @implements s-492yro
// @tested-by #ut-hjp1a4
// #im-7629f19f
eFileTabs.addEventListener( "click", ( e ) => {
  const eTab = e.target.closest( "[role=tab]" );
  if( eTab === null ){ return;}
  fCancelFileTransition();
  sActiveTab = eTab.dataset.kind;
  if( [ "modules", "s" ].includes( sActiveTab )){
    sPreferredSpecTab = sActiveTab;
  }
  fRenderFileTree();
});

eFileTabs.addEventListener( "keydown", ( e ) => {
  if( ![ "ArrowLeft", "ArrowRight" ].includes( e.key ) ){ return;}
  const vaTab = Array.from( eFileTabs.querySelectorAll( "[role=tab]" ));
  const nCurrent = vaTab.indexOf( e.target.closest( "[role=tab]" ));
  if( nCurrent < 0 ){ return;}
  e.preventDefault();
  const nDelta = e.key === "ArrowRight" ? 1 : -1;
  const eNext = vaTab[ ( nCurrent + nDelta + vaTab.length ) % vaTab.length ];
  eNext.focus({ preventScroll: true });
  eNext.click();
});

fRenderFileTree();
