"use strict";

const path = require( "path" );
const aModel = require( "./modularization-model.js" );
const { faRecommendation } = require( "./modularization-recommendation-common.js" );
const { faFilePurityRecommendations } = require( "./modularization-file-recommendations.js" );
const {
  fss, faRootsBySpec,
  faImplementationRegions, faDependenciesByFile, faModules
} = aModel;

const faPairs = ( vaGroup ) => {
  let nPair = 0, nIndependent = 0;
  for( let nA = 0; nA < vaGroup.length; nA++ ){
    for( let nB = nA + 1; nB < vaGroup.length; nB++ ){
      nPair++;
      const aA = vaGroup[ nA ], aB = vaGroup[ nB ];
      const bShareSpec = aA.specification_ids.some(( sId ) => (
        aB.specification_ids.includes( sId )
      ));
      const bShareTest = aA.test_unit_ids.some(( sId ) => (
        aB.test_unit_ids.includes( sId )
      ));
      if( !bShareSpec && !bShareTest ){ nIndependent++; }
    }
  }
  return nPair === 0 ? 0 : nIndependent / nPair;
};

const fbCommonJsExportOnly = ( aRegion, aModel ) => {
  if( !aRegion.path.endsWith( ".js" ) && !aRegion.path.endsWith( ".cjs" ) ){
    return false;
  }
  const aFile = ( aModel.vaCode || []).find(( aFile ) => (
    path.posix.normalize( aFile.sPath.replace( /\\/g, "/" ))
      === path.posix.normalize( aRegion.path.replace( /\\/g, "/" ))
  ));
  if( !aFile ){ return false; }
  const vaLine = aFile.sText.split( "\n" );
  const sRegion = vaLine.slice(
    aRegion.start_line - 1, aRegion.end_line - 1
  ).join( "\n" ).replace( /\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, "" ).trim();
  const aExport = sRegion.match(
    /^module\.exports\s*=\s*\{\s*([A-Za-z_$][\w$]*(?:\s*,\s*[A-Za-z_$][\w$]*)*)\s*\}\s*;?$/
  );
  if( !aExport ){ return false; }
  const sOutside = vaLine.filter(( sLine, n ) => (
    n + 1 < aRegion.start_line || n + 1 >= aRegion.end_line
  )).join( "\n" );
  return aExport[ 1 ].split( /\s*,\s*/ ).every(( sName ) => (
    new RegExp( `\\b(?:const|let|var|function|class)\\s+${sName}\\b` )
      .test( sOutside )
  ));
};

// @implements s-offhau
// @implements s-epkgle
// @implements s-g76xv5
// @implements s-sgkzik
// @implements s-3wn703
// @implements s-f5exyl
// @implements s-d4m6rf
// @implements s-o84hif
// @implements s-j94zc5
// @implements s-yfvxys
// @implements s-p1mm34
// @implements s-7663xs
// @implements s-wjp6f0
// @implements s-wtdlie
// @implements s-9b509d
// @implements s-iagapp
// @implements s-jfjxwk
// #im-2c936cb8
// @tested-by #ut-iezjvx
// @tested-by #it-kb6he3
const faSpecBridgeRecommendations = ( aModel, vaInputRegion ) => {
  const aDependencies = faDependenciesByFile( aModel );
  const maRoots = faRootsBySpec( aModel );
  const maMarker = new Map(( aModel.vaMarker || []).filter(( aMarker ) => (
    aMarker.sType === "s" && aMarker.sId && !aMarker.bMalformed
  )).map(( aMarker ) => [ aMarker.sId, aMarker ]));
  const vaRegion = vaInputRegion.filter(( aRegion ) => (
    aDependencies.vsParsedCodePath.has(
      path.posix.normalize( aRegion.path.replace( /\\/g, "/" ))
    )
  )).slice().sort(( aA, aB ) => (
    aA.path.localeCompare( aB.path )
    || aA.start_line - aB.start_line
    || aA.end_line - aB.end_line
    || JSON.stringify( aA.specification_ids ).localeCompare(
      JSON.stringify( aB.specification_ids )
    )
  ));
  const vaNode = [], vaAdjacent = [];
  const maGroupIndexByPath = new Map(), maSpecNode = new Map();
  const fNode = ( aValue ) => {
    const n = vaNode.length;
    vaNode.push( aValue );
    vaAdjacent.push( new Set());
    return n;
  };
  vaRegion.forEach(( aRegion, nRegion ) => {
    const nNode = fNode({ sType: "group", aRegion });
    const vaIndex = maGroupIndexByPath.get( aRegion.path ) || [];
    vaIndex.push( nNode );
    maGroupIndexByPath.set( aRegion.path, vaIndex );
  });
  const fSpecNode = ( sId ) => {
    if( !maSpecNode.has( sId )){
      maSpecNode.set( sId, fNode({ sType: "specification", sId }));
    }
    return maSpecNode.get( sId );
  };
  const fJoin = ( nA, nB ) => {
    vaAdjacent[ nA ].add( nB );
    vaAdjacent[ nB ].add( nA );
  };
  let aPrevious = null;
  vaRegion.forEach(( aRegion, nRegion ) => {
    if( aPrevious === null || aPrevious.path !== aRegion.path
      || aRegion.start_line > aPrevious.end_line
    ){
      aPrevious = { path: aRegion.path, end_line: aRegion.end_line, nRegion };
      return;
    }
    fJoin( aPrevious.nRegion, nRegion );
    if( aRegion.end_line > aPrevious.end_line ){
      aPrevious.end_line = aRegion.end_line;
      aPrevious.nRegion = nRegion;
    }
  });
  vaRegion.forEach(( aRegion, nRegion ) => {
    const nGroup = nRegion;
    aRegion.specification_ids.forEach(( sId ) => fJoin( nGroup, fSpecNode( sId )));
  });
  const vaRelevantDependency = aDependencies.vaDependency.filter(( aEdge ) => (
    maGroupIndexByPath.has( aEdge.path )
      && maGroupIndexByPath.has( aEdge.target_path )
      && aEdge.path !== aEdge.target_path
  ));
  vaRelevantDependency.forEach(( aEdge ) => {
    maGroupIndexByPath.get( aEdge.path ).forEach(( nSource ) => {
      maGroupIndexByPath.get( aEdge.target_path ).forEach(( nTarget ) => (
        fJoin( nSource, nTarget )
      ));
    });
  });

  const vnDiscovery = new Array( vaNode.length ).fill( -1 );
  const vnLow = new Array( vaNode.length ).fill( -1 );
  const vnParent = new Array( vaNode.length ).fill( -1 );
  const vnComponent = new Array( vaNode.length ).fill( -1 );
  const anArticulation = new Set(), vaBiconnected = [];
  const vaEdgeStack = [];
  const fPushBiconnected = ( nParent, nChild ) => {
    const anNode = new Set();
    let aEdge = null;
    while( vaEdgeStack.length ){
      aEdge = vaEdgeStack.pop();
      anNode.add( aEdge[ 0 ] );
      anNode.add( aEdge[ 1 ] );
      if( aEdge[ 0 ] === nParent && aEdge[ 1 ] === nChild ){ break; }
    }
    if( anNode.size > 0 ){
      vaBiconnected.push( Array.from( anNode ).sort(( nA, nB ) => nA - nB ));
    }
  };
  let nClock = 0, nComponent = 0;
  vaNode.forEach(( aNode, nNode ) => {
    if( vnDiscovery[ nNode ] >= 0 ){ return; }
    const nComponentId = nComponent++;
    vnDiscovery[ nNode ] = nClock;
    vnLow[ nNode ] = nClock++;
    vnComponent[ nNode ] = nComponentId;
    const vaStack = [{
      nNode, nCursor: 0, cChild: 0,
      vnNext: Array.from( vaAdjacent[ nNode ])
    }];
    while( vaStack.length ){
      const aFrame = vaStack[ vaStack.length - 1 ];
      if( aFrame.nCursor < aFrame.vnNext.length ){
        const nNext = aFrame.vnNext[ aFrame.nCursor++ ];
        if( vnDiscovery[ nNext ] < 0 ){
          aFrame.cChild++;
          vnParent[ nNext ] = aFrame.nNode;
          vaEdgeStack.push([ aFrame.nNode, nNext ]);
          vnDiscovery[ nNext ] = nClock;
          vnLow[ nNext ] = nClock++;
          vnComponent[ nNext ] = nComponentId;
          vaStack.push({
            nNode: nNext, nCursor: 0, cChild: 0,
            vnNext: Array.from( vaAdjacent[ nNext ])
          });
        } else if( nNext !== vnParent[ aFrame.nNode ]
          && vnDiscovery[ nNext ] < vnDiscovery[ aFrame.nNode ]
        ){
          vaEdgeStack.push([ aFrame.nNode, nNext ]);
          vnLow[ aFrame.nNode ] = Math.min(
            vnLow[ aFrame.nNode ], vnDiscovery[ nNext ]
          );
        }
        continue;
      }
      vaStack.pop();
      const nParent = vnParent[ aFrame.nNode ];
      if( nParent < 0 ){
        if( aFrame.cChild > 1 ){ anArticulation.add( aFrame.nNode ); }
      } else {
        vnLow[ nParent ] = Math.min( vnLow[ nParent ], vnLow[ aFrame.nNode ]);
        if( vnLow[ aFrame.nNode ] >= vnDiscovery[ nParent ] ){
          if( vnParent[ nParent ] >= 0 ){
            anArticulation.add( nParent );
          }
          fPushBiconnected( nParent, aFrame.nNode );
        }
      }
    }
  });

  const faPartitionsWithout = ( nCut ) => {
    const nComponentId = vnComponent[ nCut ];
    const anSeen = new Set([ nCut ]), vaPartition = [];
    for( let nStart = 0; nStart < vaNode.length; nStart++ ){
      if( vnComponent[ nStart ] !== nComponentId || anSeen.has( nStart )){ continue; }
      const vaStack = [ nStart ], vaMember = [];
      anSeen.add( nStart );
      while( vaStack.length ){
        const nCurrent = vaStack.pop();
        vaMember.push( nCurrent );
        vaAdjacent[ nCurrent ].forEach(( nNext ) => {
          if( vnComponent[ nNext ] === nComponentId && !anSeen.has( nNext )){
            anSeen.add( nNext );
            vaStack.push( nNext );
          }
        });
      }
      const vnGroup = vaMember.filter(( n ) => vaNode[ n ].sType === "group");
      if( vnGroup.length ){
        vaPartition.push({
          vnNode: vaMember,
          vnGroup,
          vsSpecification: fss( vaMember.filter(( n ) => (
            vaNode[ n ].sType === "specification"
          )).map(( n ) => vaNode[ n ].sId ))
        });
      }
    }
    return vaPartition;
  };
  const fsGroupIdentity = ( nGroup ) => {
    const aRegion = vaNode[ nGroup ].aRegion;
    return JSON.stringify([
      aRegion.path, aRegion.specification_ids,
      aRegion.test_unit_ids, aRegion.test_paths
    ]);
  };
  const fsPartitionIdentity = ( aPartition ) => JSON.stringify(
    aPartition.vnGroup.map( fsGroupIdentity ).sort()
  );

  const fvaCohesiveBlocks = ( aPartition, nCut ) => {
    const asPartitionNode = new Set( aPartition.vnNode );
    return vaBiconnected.filter(( vnBlock ) => (
      vnBlock.every(( nNode ) => nNode === nCut || asPartitionNode.has( nNode ))
    )).map(( vnBlock ) => {
      const vnGroup = vnBlock.filter(( nNode ) => (
        nNode !== nCut && vaNode[ nNode ].sType === "group"
      ));
      const vsSpecification = fss( vnBlock.filter(( nNode ) => (
        nNode !== nCut && vaNode[ nNode ].sType === "specification"
      )).map(( nNode ) => vaNode[ nNode ].sId ));
      return {
        specification_ids: vsSpecification,
        implementation_group_count: vnGroup.length,
        code_files: fss( vnGroup.map(( nNode ) => vaNode[ nNode ].aRegion.path ))
      };
    }).filter(( aBlock ) => (
      aBlock.specification_ids.length >= 2
        && aBlock.implementation_group_count >= 2
    ));
  };
  const maRecommendation = new Map();
  Array.from( anArticulation ).filter(( n ) => (
    vaNode[ n ].sType === "specification"
  )).sort(( nA, nB ) => vaNode[ nA ].sId.localeCompare( vaNode[ nB ].sId ))
    .forEach(( nBridge ) => {
      const vaPartition = faPartitionsWithout( nBridge );
      if( vaPartition.length < 2
        || vaPartition.some(( aPartition ) => aPartition.vnGroup.length < 2 )
      ){ return; }
      const maPathPartition = new Map();
      const bFilesAreIndependent = vaPartition.every(( aPartition, nPartition ) => {
        const vsCodePath = fss( aPartition.vnGroup.map(( nGroup ) => (
          vaNode[ nGroup ].aRegion.path
        )));
        if( vsCodePath.length === 0 ){ return false; }
        return vsCodePath.every(( sPath ) => {
          if( maPathPartition.has( sPath )
            && maPathPartition.get( sPath ) !== nPartition
          ){
            return false;
          }
          maPathPartition.set( sPath, nPartition );
          return true;
        });
      });
      if( !bFilesAreIndependent ){ return; }
      const vaCohesionByPartition = vaPartition.map(( aPartition ) => ({
        ...aPartition,
        cohesive_components: fvaCohesiveBlocks( aPartition, nBridge )
      }));
      if( !vaCohesionByPartition.some(( aPartition ) => (
        aPartition.cohesive_components.length > 0
      ))){ return; }
      const sPartitionKey = JSON.stringify(
        vaPartition.map( fsPartitionIdentity ).sort()
      );
      const aCandidate = maRecommendation.get( sPartitionKey ) || {
        vaBridge: [], vaPartition: vaCohesionByPartition
      };
      aCandidate.vaBridge.push( vaNode[ nBridge ].sId );
      maRecommendation.set( sPartitionKey, aCandidate );
    });

  const vaRecommendation = [];
  maRecommendation.forEach(( aCandidate ) => {
    const vsBridge = fss( aCandidate.vaBridge );
    const vsAllGroupNode = aCandidate.vaPartition.flatMap(( aPartition ) => (
      aPartition.vnGroup
    ));
    const vaGroup = vsAllGroupNode.map(( nGroup ) => {
      const aRegion = vaNode[ nGroup ].aRegion;
      const vsRoots = fss( aRegion.specification_ids.flatMap(( sId ) => (
        maRoots.get( sId ) || []
      )));
      return {
        path: aRegion.path, paths: [ aRegion.path ],
        implementation_ids: [ aRegion.implementation_id ],
        specification_ids: aRegion.specification_ids,
        motive_root_ids: vsRoots,
        test_unit_ids: aRegion.test_unit_ids,
        integration_test_unit_ids: aRegion.integration_test_unit_ids,
        test_paths: aRegion.test_paths,
        implementation_regions: [
          `${aRegion.path}:${aRegion.start_line}-${aRegion.end_line}`
        ]
      };
    });
    const vaPartition = aCandidate.vaPartition.map(( aPartition ) => {
      const vaImplementationGroup = aPartition.vnGroup.map(( nGroup ) => {
        const aRegion = vaNode[ nGroup ].aRegion;
        return {
          path: aRegion.path,
          implementation_id: aRegion.implementation_id,
          specification_ids: aRegion.specification_ids,
          test_unit_ids: aRegion.test_unit_ids,
          integration_test_unit_ids: aRegion.integration_test_unit_ids,
          test_paths: aRegion.test_paths,
          implementation_region: `${aRegion.path}:${aRegion.start_line}-${aRegion.end_line}`
        };
      });
      return {
        paths: fss( vaImplementationGroup.map(( aGroup ) => aGroup.path )),
        specification_ids: aPartition.vsSpecification,
        cohesive_components: aPartition.cohesive_components,
        test_unit_ids: fss( vaImplementationGroup.flatMap(( aGroup ) => (
          aGroup.test_unit_ids
        ))),
        integration_test_unit_ids: fss( vaImplementationGroup.flatMap(( aGroup ) => (
          aGroup.integration_test_unit_ids
        ))),
        test_paths: fss( vaImplementationGroup.flatMap(( aGroup ) => (
          aGroup.test_paths
        ))),
        implementation_regions: fss( vaImplementationGroup.map(( aGroup ) => (
          aGroup.implementation_region
        ))),
        implementation_groups: vaImplementationGroup
      };
    });
    const vaTestOverlap = [];
    vaPartition.forEach(( aA, nA ) => vaPartition.slice( nA + 1 ).forEach(( aB ) => {
      const vsShared = aA.test_unit_ids.filter(( sUnit ) => (
        aB.test_unit_ids.includes( sUnit )
      ));
      const vsSharedIntegration = aA.integration_test_unit_ids.filter(( sUnit ) => (
        aB.integration_test_unit_ids.includes( sUnit )
      ));
      if( vsShared.length ){
        vaTestOverlap.push({
          paths: [ aA.paths, aB.paths ], test_unit_ids: fss( vsShared )
        });
      }
      if( vsSharedIntegration.length ){
        vaTestOverlap.push({
          paths: [ aA.paths, aB.paths ],
          integration_test_unit_ids: fss( vsSharedIntegration )
        });
      }
    }));
    const vsPaths = fss( vaGroup.flatMap(( aGroup ) => aGroup.paths ));
    const vaRelevantEdges = vaRelevantDependency.filter(( aEdge ) => (
      vsPaths.includes( aEdge.path ) && vsPaths.includes( aEdge.target_path )
    ));
    const vaUnexamined = aDependencies.vaUnexamined.filter(( aItem ) => (
      vsPaths.includes( aItem.path )
    ));
    const vaCandidateStatement = vsBridge.map(( sId ) => {
      const aMarker = maMarker.get( sId );
      return {
        id: sId, text: aMarker?.sText || "",
        path: aMarker?.sPath || null,
        motive_root_ids: maRoots.get( sId ) || []
      };
    });
    vaRecommendation.push( faRecommendation(
      "specification-split", vaGroup, null,
      {
        additional_paths: fss( vaCandidateStatement.map(( aStatement ) => aStatement.path )),
        identity: {
          articulation_specification_ids: vsBridge,
          partitions: aCandidate.vaPartition.map(( aPartition ) => (
            aPartition.vnGroup.map( fsGroupIdentity ).sort()
          )).sort(( aA, aB ) => JSON.stringify( aA ).localeCompare( JSON.stringify( aB ))),
          dependency_edges: vaRelevantEdges.map(( aEdge ) => ({
            path: aEdge.path, target_path: aEdge.target_path,
            specifier: aEdge.specifier, kind: aEdge.kind
          })),
          unexamined_dependencies: vaUnexamined.map(( aItem ) => ({
            path: aItem.path, specifier: aItem.sSpecifier,
            kind: aItem.sKind, reason: aItem.sReason
          }))
        },
        fields: {
          candidate_statements: vaCandidateStatement,
          split_analysis: {
            premise: "If the candidate statement combines separable obligations, replacing it with one statement per obligation could let these file groups become independent.",
            independent_file_partitions: vaPartition.map(( aPart ) => ({
              code_files: aPart.paths,
              implementation_group_count: aPart.implementation_groups.length,
              existing_specification_ids: aPart.specification_ids,
              cohesive_components: aPart.cohesive_components
            }))
          },
          partitions: vaPartition,
          dependency_edges: vaRelevantEdges,
          unexamined_dependencies: vaUnexamined,
          shared_test_unit_ids: fss( vaTestOverlap.flatMap(( aOverlap ) => (
            aOverlap.test_unit_ids
          ))),
          shared_integration_test_unit_ids: fss( vaTestOverlap.flatMap(( aOverlap ) => (
            aOverlap.integration_test_unit_ids || []
          ))),
          test_unit_overlap: vaTestOverlap
        }
      }
    ));
  });
  return vaRecommendation;
};

// @implements s-fjq6de
// @implements s-6qboe1
// @implements s-wg5p06
// @implements s-jfjxwk
// @implements s-3oite7
// @implements s-8d2du5
// @implements s-w7v08t
// @implements s-jo065h
// @implements s-cdc659
// @implements s-ad00a0
// @implements s-e21f9a
// @implements s-emjfbe
// @implements s-rupnjk
// #im-7741a169
// @tested-by #it-kb6he3
// @tested-by #ut-x4n7g2
// @tested-by #ut-qsvvtj
const faRecommendations = ( aModel ) => {
  const vaRegion = faImplementationRegions( aModel );
  const vaRecommendation = [];

  const maRegionByPath = new Map();
  vaRegion.forEach(( aRegion ) => {
    const vaPath = maRegionByPath.get( aRegion.path ) || [];
    vaPath.push(aRegion);
    maRegionByPath.set( aRegion.path, vaPath );
  });
  maRegionByPath.forEach(( vaPath, sPath ) => {
    const vaUsable = vaPath.filter(( aRegion ) => (
      aRegion.specification_ids.length > 0 && aRegion.test_unit_ids.length > 0
        && !fbCommonJsExportOnly( aRegion, aModel )
    ));
    if( vaUsable.length < 2 ){ return; }
    const vaParent = vaUsable.map(( aRegion, n ) => n);
    const fFind = ( n ) => vaParent[ n ] === n ? n : ( vaParent[ n ] = fFind( vaParent[ n ]));
    const fJoin = ( nA, nB ) => { vaParent[ fFind( nA ) ] = fFind( nB ); };
    const fbShared = ( vaA, vaB ) => vaA.some(( sId ) => vaB.includes( sId ));
    vaUsable.forEach(( aA, nA ) => vaUsable.slice( nA + 1 ).forEach(( aB, nOffset ) => {
      if( fbShared( aA.specification_ids, aB.specification_ids )
        || fbShared( aA.test_unit_ids, aB.test_unit_ids )
      ){
        fJoin( nA, nA + nOffset + 1 );
      }
    }));
    const aFile = ( aModel.vaCode || []).find(( aFile ) => (
      path.posix.normalize( aFile.sPath.replace( /\\/g, "/" ))
        === path.posix.normalize( sPath.replace( /\\/g, "/" ))
    ));
    if( aFile ){
      const vaLine = aFile.sText.split( "\n" );
      const vaRegionText = vaUsable.map(( aRegion ) => (
        vaLine.slice( aRegion.start_line - 1, aRegion.end_line - 1 ).join( "\n" )
      ));
      const vaDeclaration = vaRegionText.map(( sText ) => (
        Array.from( sText.matchAll(
          /^(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/gm
        ), ( aMatch ) => aMatch[ 1 ] )
      ));
      vaDeclaration.forEach(( vsName, nOwner ) => vsName.forEach(( sName ) => {
        const reName = new RegExp( `\\b${sName}\\b` );
        vaRegionText.forEach(( sText, nRef ) => {
          if( nRef !== nOwner && reName.test( sText )){
            fJoin( nOwner, nRef );
          }
        });
      }));
      const vsFileDeclaration = Array.from(
        aFile.sText.matchAll(
          /^(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/gm
        ), ( aMatch ) => aMatch[ 1 ]
      );
      vsFileDeclaration.forEach(( sName ) => {
        const reName = new RegExp( `\\b${sName}\\b` );
        const vnReference = vaRegionText.flatMap(( sText, nRegion ) => (
          reName.test( sText ) ? [ nRegion ] : []
        ));
        vnReference.forEach(( nA, nIndex ) => vnReference.slice(
          nIndex + 1
        ).forEach(( nB ) => fJoin( nA, nB )));
      });
    }
    const maComponents = new Map();
    vaUsable.forEach(( aRegion, n ) => {
      const nRoot = fFind( n );
      const aGroup = maComponents.get( nRoot ) || {
        path: sPath, specification_ids: [], test_unit_ids: [], test_paths: [],
        implementation_regions: []
      };
      aGroup.specification_ids.push( ...aRegion.specification_ids );
      aGroup.test_unit_ids.push( ...aRegion.test_unit_ids );
      aGroup.test_paths.push( ...aRegion.test_paths );
      aGroup.implementation_regions.push(
        `${sPath}:${aRegion.start_line}-${aRegion.end_line}`
      );
      maComponents.set( nRoot, aGroup );
    });
    const vaGroup = Array.from( maComponents.values()).map(( aGroup ) => ({
      ...aGroup,
      specification_ids: fss( aGroup.specification_ids ),
      test_unit_ids: fss( aGroup.test_unit_ids ),
      test_paths: fss( aGroup.test_paths ),
      implementation_regions: fss( aGroup.implementation_regions )
    }));
    if( vaGroup.length < 2 ){ return; }
    vaRecommendation.push( faRecommendation(
      "code-split", vaGroup, faPairs( vaGroup )
    ));
  });

  vaRecommendation.push( ...faSpecBridgeRecommendations( aModel, vaRegion ));

  vaRecommendation.push( ...faFilePurityRecommendations(
    aModel, faModules( aModel ).modules
  ));

  return vaRecommendation.sort(( aA, aB ) => aA.id.localeCompare( aB.id ));
};

module.exports = {
  faRecommendation, faRecommendations, faSpecBridgeRecommendations,
  faFilePurityRecommendations
};
