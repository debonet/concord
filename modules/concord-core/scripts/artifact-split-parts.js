"use strict";

const { reBlockBullet } = require( "../../artifact-model/scripts/artifact-markdown-structure.js" );
const { IdMinter, fasBodyTaken } = require( "../../artifact-model/scripts/artifact-id-minting.js" );
const { faInputForReader } = require( "../../project-index/scripts/project-source-assembly.js" );
const { fsHashForText, fsNormal } = require( "../../artifact-model/scripts/artifact-text-identity.js" );
const { fvnLineStart } = require( "../../artifact-model/scripts/source-text-utilities.js" );

const faModel = ( aInput ) => (
  require( "../../project-index/scripts/relationship-index.js" ).faModel( aInput )
);

// @implements s-618f2a
// @tested-by #ut-x9w2na
// #im-7b52790f
const faSplitParts = () => {

  const rePartLink = /^(\s*\/\/ @(?:proves|guards) +)(\S+?)\s+part=(\S*)[ \t]*$/;

  // @implements s-1f3a78
  // @tested-by #ut-czdmld
  // #im-31ed9529
  const fvsPartForMarker = ( aMarker ) => {
    if( aMarker.sType !== "s" || aMarker.sParts === null ){ return null;}
    const vsLabel = aMarker.sParts.split( "," );
    return vsLabel.every(( sLabel ) => /^[a-z0-9-]+$/.test( sLabel ))
      && new Set( vsLabel ).size === vsLabel.length
      ? vsLabel : null;
  };

  const fbRegionOverlapsCall = ( aRegion, aCall ) => (
    aRegion.nRegionStart < aCall.nEnd
    && aRegion.nRegionEnd > aCall.nStart
  );

  const fsHashDerivedFor = ( aMarker, sLabel ) => fsHashForText( fsNormal(
    aMarker.sTextIncluded + " applied to the " + sLabel + "."
  ));

  // @implements s-5fldjm
  // #im-e5163527
  // @tested-by #it-teieed
  // @tested-by #it-oc61ng
  // @tested-by #ut-v8ce1d
  const fbSplittable = ( aModel, aMarker ) => (
    aMarker.sType === "s"
    && !aMarker.bMalformed
    && aMarker.sId !== null
    && aModel.avaMarkerForId.get( aMarker.sId ).length === 1
    && fvsPartForMarker( aMarker ) !== null
  );

  // @implements s-5fldjm
  // #im-a721a537
  // @tested-by #ut-w0yypr
  const faSplitForMarker = ( aMarker, minter ) => ({
    aMarker,
    vtLabel: fvsPartForMarker( aMarker ).map(( sLabel ) => [
      sLabel, minter.fsId( "s" )
    ])
  });

  // @implements s-5fldjm
  // #im-8ead299e
  // @tested-by #ut-ohebcy
  const fsBulletForBlock = ( aBlock, sLine ) => {
    const vsBullet = aBlock.sKind === "bullet"
      ? sLine.match( reBlockBullet )
      : null;
    const sBullet = vsBullet === null ? "*" : vsBullet[ 0 ].trim();
    return "*-+".includes( sBullet ) ? sBullet : "*";
  };

  // @implements s-5fldjm
  // #im-a41535ea
  // @tested-by #ut-gy3kfz
  const fvsLineForSplit = ( aSpec, aSplit ) => {
    const aBlock = aSpec.vaBlock[ aSplit.aMarker.nBlock ];
    const sFirst = aSpec.vsLine[ aBlock.vnLine[ 0 ]];
    const sLead = sFirst.match( /^\s*/ )[ 0 ]
      + fsBulletForBlock( aBlock, sFirst );
    return aSplit.vtLabel.map(([ sLabel, sId ]) => (
      sLead + " {#" + sId + " surface=" + sLabel
      + ( aSplit.aMarker.bProbe ? " probe" : "" ) + "} {"
      + aSplit.aMarker.sId + "} applied to the " + sLabel + "."
    ));
  };

  // @implements s-5fldjm
  // #im-06ac5316
  // @tested-by #ut-2kgynb
  const fvsLineSplit = ( aSpec, vaSplit ) => {
    const vnLineStart = fvnLineStart( aSpec.vsLine );
    const vvsLine = aSpec.vsLine.map(( sLine ) => [ sLine ]);
    vaSplit
      .slice()
      .sort(( aA, aB ) => aB.aMarker.nOffset - aA.aMarker.nOffset )
      .forEach(( aSplit ) => {
        const aMarker = aSplit.aMarker;
        const nLine = aMarker.nLine - 1;
        const nCol = aMarker.nOffset - vnLineStart[ nLine ];
        const vsHere = vvsLine[ nLine ];
        vsHere[ 0 ] = vsHere[ 0 ].slice( 0, nCol )
          + aMarker.sToken.replace( " parts=" + aMarker.sParts, "" )
          + vsHere[ 0 ].slice( nCol + aMarker.sToken.length );
        const aBlock = aSpec.vaBlock[ aMarker.nBlock ];
        vvsLine[ aBlock.vnLine[ aBlock.vnLine.length - 1 ]].splice(
          1, 0, ...fvsLineForSplit( aSpec, aSplit )
        );
      });
    return vvsLine.flat();
  };

  // @implements s-q0jc18
  // #im-1c750fc8
  // @tested-by #ut-gi1zyn
  const fvsOutForSpecSplit = ( aSpec, vaSplit, vsLine ) => vaSplit.flatMap((
    aSplit
  ) => aSplit.vtLabel.map(([ sLabel, sId ]) => (
    aSpec.sPath + ":"
    + ( vsLine.findIndex(( sLine ) => sLine.includes( "{#" + sId + " " )) + 1 )
    + "  " + sId + "  " + aSplit.aMarker.sId + "  " + sLabel + "\n"
  )));

  // @implements s-4y7ukm
  // #im-1fb92379
  // @tested-by #ut-2epl0f
  const fsByHand = ( sPath, nLine, sId ) => (
    sPath + ":" + nLine + "  " + sId + "  by hand\n"
  );

  // @implements s-shy145
  // #im-b998ee08
  // @tested-by #ut-ezjc4x
  const fsRewritten = ( sPath, nLine, sIdOld, sIdNew ) => (
    sPath + ":" + nLine + "  " + sIdOld + " -> " + sIdNew + "\n"
  );

  // @implements s-6ujq8d
  // #im-5473b4b6
  // @tested-by #ut-fhcyn2
  const fsHashSplit = ( aSplit, sLabel, sHashRecorded ) => (
    sHashRecorded === aSplit.aMarker.sHash
      ? fsHashDerivedFor( aSplit.aMarker, sLabel )
      : sHashRecorded
  );

  // @implements s-6ujq8d
  // #im-cd21bb5f
  // @tested-by #ut-q2a2on
  const fsIdForLabel = ( aSplit, sLabel ) => {
    const tLabel = aSplit.vtLabel.find(( t ) => t[ 0 ] === sLabel );
    return tLabel === undefined ? null : tLabel[ 1 ];
  };

  const faPartLinkForRef = ( aSplitter, aLink ) => {
    const sLine = aSplitter.vvsLine[ aLink.nLine - 1 ]?.[ 0 ] || "";
    const vsPart = sLine.match( rePartLink );
    if( vsPart !== null ){
      const [ , , sTarget, sPart ] = vsPart;
      return { sId: sTarget.split( "@" )[ 0 ], sPart };
    }
    return aLink.sPart === null ? null : {
      sId: aLink.sId, sPart: aLink.sPart
    };
  };

  // @implements s-rn2itq
  // #im-282e272e
  // @tested-by #ut-3f6t8a
  // @tested-by #ut-q6wil8
  const fbCallsShareRegion = ( vaCall, aRegionA, aRegionB ) => vaCall.some((
    aCall
  ) => (
    aCall.sKind === "test"
    && fbRegionOverlapsCall( aRegionA, aCall )
    && fbRegionOverlapsCall( aRegionB, aCall )
  ));

  // @implements s-4y7ukm
  // @implements s-6ujq8d
  // #im-e4e40cb1
  // @tested-by #ut-leg80b
  const faLinkForTestSplit = ( aSplitter, aLink ) => {
    const aPartLink = faPartLinkForRef( aSplitter, aLink );
    if( aPartLink === null ){ return;}
    const aSplit = aSplitter.asplitForId.get( aPartLink.sId );
    const sIdNew = aSplit === undefined
      ? null
      : fsIdForLabel( aSplit, aPartLink.sPart );
    if( sIdNew === null ){
      aSplitter.vsByHand.push(
        fsByHand( aSplitter.sPath, aLink.nLine, aPartLink.sId )
      );
      return;
    }
    const vsHere = aSplitter.vvsLine[ aLink.nLine - 1 ];
    vsHere[ 0 ] = vsHere[ 0 ].replace( rePartLink, ( s, sPrefix ) => (
      sPrefix + sIdNew
    ));
    aSplitter.bChanged = true;
    aSplitter.vsOut.push( fsRewritten(
      aSplitter.sPath, aLink.nLine, aPartLink.sId, sIdNew
    ));
  };

  // @tested-by #it-tw8gzz
  // @tested-by #it-oc61ng
  // @tested-by #it-uvq25f
  class TestSplitter {
    constructor( aFile, asplitForId ){
      this.aTest = aFile;
      this.sPath = this.aTest.sPath;
      this.vvsLine = aFile.sText.split( "\n" ).map(( sLine ) => [ sLine ]);
      this.asplitForId = asplitForId;
      this.maPartLink = new Map( this.aTest.vaLink.map(( aLink ) => [
        aLink, faPartLinkForRef( this, aLink )
      ]));
      this.vsOut = [];
      this.vsByHand = [];
      this.bChanged = false;
    }

    fLink( aLink ){
      faLinkForTestSplit( this, aLink );
    }

    // @implements s-4y7ukm
    // @tested-by #ut-y48ye4
    // #im-e131f409
    fGuard( aGuard ){
      if( this.asplitForId.has( aGuard.sId ) || aGuard.sPart !== null ){
        this.vsByHand.push( fsByHand( this.sPath, aGuard.nLine, aGuard.sId ));
      }
    }

    // @implements s-4y7ukm
    // @implements s-rn2itq
    // @implements s-9bzl8i
    // #im-9931ef28
    // @tested-by #it-tw8gzz
    // @tested-by #it-oc61ng
    // @tested-by #it-uvq25f
    // @tested-by #ut-jnk3zp
    fImplements( aImpl ){
      const aSplit = this.asplitForId.get( aImpl.sId );
      if( aSplit === undefined ){ return;}
      const vsLabel = aSplit.vtLabel.map(( t ) => t[ 0 ]).filter(( sLabel ) => (
        this.aTest.vaLink.some(( aLink ) => {
          const aPartLink = this.maPartLink.get( aLink );
          return aPartLink !== null
          && aPartLink.sId === aImpl.sId
          && aPartLink.sPart === sLabel
          && fbCallsShareRegion( this.aTest.vaCall, aLink, aImpl )
        })
      ));
      if( !aImpl.bWell || vsLabel.length === 0 ){
        this.vsByHand.push( fsByHand( this.sPath, aImpl.nLine, aImpl.sId ));
        return;
      }
      const sLine = this.vvsLine[ aImpl.nLine - 1 ][ 0 ];
      this.vvsLine[ aImpl.nLine - 1 ] = vsLabel.map(( sLabel ) => {
        const sIdNew = fsIdForLabel( aSplit, sLabel );
        this.vsOut.push(
          fsRewritten( this.sPath, aImpl.nLine, aImpl.sId, sIdNew )
        );
        return sLine.replace( /@implements +\S+/, "@implements " + sIdNew );
      });
      this.bChanged = true;
    }

    // @implements s-3rhim7
    // #im-a736287a
    // @tested-by #it-yhthc7
    // @tested-by #ut-3phtwk
    faSplit(){
      [
        [ this.aTest.vaImplements, ( a ) => this.fImplements( a ) ],
        [ this.aTest.vaLink, ( a ) => this.fLink( a ) ],
        [ this.aTest.vaGuard, ( a ) => this.fGuard( a ) ]
      ]
        .flatMap(([ vaRef, fRef ]) => vaRef.map(( aRef ) => [ aRef, fRef ]))
        .sort(( tA, tB ) => tA[ 0 ].nLine - tB[ 0 ].nLine )
        .forEach(([ aRef, fRef ]) => fRef( aRef ));
      return {
        sText: this.bChanged ? this.vvsLine.flat().join( "\n" ) : null,
        vsOut: this.vsOut,
        vsByHand: this.vsByHand
      };
    }
  }

  // @implements s-iwko4c
  // #im-506a8fde
  // @tested-by #it-oc61ng
  // @tested-by #ut-6m4z7u
  const fsErrForPartList = ( aModel, aMarker ) => (
    "migrate: " + aMarker.sPath + ":" + aMarker.nLine + "  " + aMarker.sToken
    + "  part list left as written: "
    + ( aMarker.bPlaceholder || aMarker.sId === null
      ? "on a placeholder"
      : aModel.avaMarkerForId.get( aMarker.sId ).length > 1
        ? "duplicate id"
        : "not two or more distinct labels of lowercase letters, digits or -" )
    + "\n"
  );

  // @implements s-j52fzc
  // @implements s-ca36ms
  // @implements s-ukzuiq
  // @implements s-4y7ukm
  // @implements s-5fldjm
  // @implements s-f023bd
  // @implements s-iwko4c
  // @implements s-gy5mqc
  // @implements s-rlipti
  // #im-7b50227d
  // @tested-by #it-teieed
  // @tested-by #it-oc61ng
  // @tested-by #it-uvq25f
  // @tested-by #it-dd7a5a
  // @tested-by #ut-biyid2
  // @tested-by #ut-flud8t
  // @tested-by #ut-0ha4pj
  // @tested-by #it-x5l54z
  const fzSplitParts = ( reader, fWrite, fWriteErr ) => {
    const vaSpec = reader.fvaSpec();
    const aInput = faInputForReader( reader, vaSpec );
    const aModel = faModel( aInput );
    const vaTest = aModel.vaTestParsed;
    const aFileObs = reader.faObservationFile();
    const minter = new IdMinter( fasBodyTaken(
      aFileObs === null ? vaSpec : vaSpec.concat( aFileObs ), aModel
    ));
    const vaMarkerParts = aModel.vaMarker.filter(( aMarker ) => (
      aMarker.sParts !== null
    ));
    const vaSplit = vaMarkerParts
      .filter(( aMarker ) => fbSplittable( aModel, aMarker ))
      .map(( aMarker ) => faSplitForMarker( aMarker, minter ));
    const asplitForId = new Map( vaSplit.map(( aSplit ) => [
      aSplit.aMarker.sId, aSplit
    ]));
    const vsOutSpec = aModel.vaSpecParsed.flatMap(( aSpec ) => {
      const vaSplitHere = vaSplit.filter(( aSplit ) => (
        aSplit.aMarker.sPath === aSpec.sPath
      ));
      if( vaSplitHere.length === 0 ){ return [];}
      const vsLine = fvsLineSplit( aSpec, vaSplitHere );
      reader.fWriteText( aSpec.sPath, vsLine.join( "\n" ));
      return fvsOutForSpecSplit( aSpec, vaSplitHere, vsLine );
    });
    const vaTestSplit = vaTest.map(( aFile ) => ({
      sPath: aFile.sPath, ...new TestSplitter( aFile, asplitForId ).faSplit()
    }));
    vaTestSplit
      .filter(( aEntry ) => aEntry.sText !== null )
      .forEach(( aEntry ) => reader.fWriteText( aEntry.sPath, aEntry.sText ));
    const vsByHandCode = aModel.aLines.vaCodeRef
      .filter(( aRef ) => (
        aRef.sKind === "implements" && !aRef.bTest
        && asplitForId.has( aRef.sTarget )
      ))
      .map(( aRef ) => fsByHand( aRef.sPath, aRef.nLine, aRef.sTarget ));
    fWrite( vsOutSpec.concat(
      vaTestSplit.flatMap(( aEntry ) => aEntry.vsOut ),
      vsByHandCode,
      vaTestSplit.flatMap(( aEntry ) => aEntry.vsByHand )
    ).join( "" ));
    const vaMarkerLeft = vaMarkerParts.filter(( aMarker ) => (
      !vaSplit.some(( aSplit ) => aSplit.aMarker === aMarker )
    ));
    fWriteErr( vaMarkerLeft.map(( aMarker ) => fsErrForPartList(
      aModel, aMarker
    )).join( "" ));
    return vaMarkerLeft.length === 0 ? 0 : 1;
  };

  const aOperations = {
    fvsPartForMarker, fbSplittable, faSplitForMarker, fsBulletForBlock,
    fvsLineForSplit,
    fvsLineSplit, fvsOutForSpecSplit, fsByHand, fsRewritten, TestSplitter,
    fsHashSplit, fsIdForLabel, fbCallsShareRegion, faLinkForTestSplit,
    fsErrForPartList, fzSplitParts
  };
  const aPublic = { fzSplitParts };
  Object.entries( aOperations ).forEach(([ sName, fOperation ]) => {
    if( sName !== "fzSplitParts" ){
      Object.defineProperty( aPublic, sName, {
        value: fOperation, enumerable: false
      });
    }
  });
  return aPublic;
};

module.exports = { faSplitParts };
