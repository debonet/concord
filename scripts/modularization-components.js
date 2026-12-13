"use strict";

const path = require( "path" );
const {
  fsHash, fsModuleId, fsModuleCompositionId, fss, fsModuleColor
} = require( "./modularization-common.js" );
const { faImplementationRegions } = require( "./modularization-regions.js" );
const { faDependenciesByFile } = require( "./modularization-dependencies.js" );

// @implements s-l53jq1
// @implements s-rovmjx
// @implements s-dn5cvy
// @implements s-zdhie5
// @implements s-4lyrs9
// @implements s-uoexoy
// @implements s-aoey0z
// @implements s-j8llok
// @implements s-q509ol
// @implements s-t1x8ia
// @tested-by #it-sjrfrh
// @tested-by #ut-7duoyk
// #im-c19b292e
const faModules = ( aModel, aNames = {}) => {
  const vaRegion = faImplementationRegions( aModel );
  const aDependencies = faDependenciesByFile( aModel );
  const maAdjacent = new Map();
  const fConnect = ( sA, sB ) => {
    const vsA = maAdjacent.get( sA ) || new Set();
    const vsB = maAdjacent.get( sB ) || new Set();
    vsA.add( sB ); vsB.add( sA );
    maAdjacent.set( sA, vsA ); maAdjacent.set( sB, vsB );
  };
  vaRegion.forEach(( aRegion ) => {
    const sFile = "file:" + aRegion.path;
    ( aRegion.specification_ids || []).forEach(( sSpec ) => {
      fConnect( sFile, "spec:" + sSpec );
    });
  });
  const vsParsedCodePath = new Set(( aModel.vaCode || []).map(( aFile ) => (
    path.posix.normalize( aFile.sPath.replace( /\\/g, "/" ))
  )));
  aDependencies.vaDependency.forEach(( aDependency ) => {
    if( vsParsedCodePath.has( aDependency.path )
      && vsParsedCodePath.has( aDependency.target_path )
    ){
      fConnect( "file:" + aDependency.path, "file:" + aDependency.target_path );
    }
  });
  const vsSeen = new Set();
  const vaComponent = [];
  Array.from( maAdjacent.keys()).sort().forEach(( sStart ) => {
    if( vsSeen.has( sStart )){ return; }
    const vsNode = new Set([ sStart ]);
    const vaQueue = [ sStart ];
    vsSeen.add( sStart );
    while( vaQueue.length ){
      const sCurrent = vaQueue.shift();
      Array.from( maAdjacent.get( sCurrent ) || []).sort().forEach(( sNext ) => {
        if( vsSeen.has( sNext )){ return; }
        vsSeen.add( sNext ); vsNode.add( sNext ); vaQueue.push( sNext );
      });
    }
    const specification_ids = fss( Array.from( vsNode )
      .filter(( sNode ) => sNode.startsWith( "spec:" )).map(( sNode ) => sNode.slice( 5 )));
    const files = fss( Array.from( vsNode )
      .filter(( sNode ) => sNode.startsWith( "file:" )).map(( sNode ) => sNode.slice( 5 )));
    const implementation_groups = vaRegion.filter(( aRegion ) => files.includes( aRegion.path )
      && aRegion.specification_ids.some(( sId ) => specification_ids.includes( sId )))
      .map(( aRegion ) => ({
        path: aRegion.path, start_line: aRegion.start_line,
        end_line: aRegion.end_line,
        implementation_id: aRegion.implementation_id,
        specification_ids: aRegion.specification_ids,
        test_unit_ids: aRegion.test_unit_ids,
        integration_test_unit_ids: aRegion.integration_test_unit_ids,
        integration_test_unit_keys: aRegion.integration_test_unit_keys,
        test_paths: aRegion.test_paths
      })).sort(( aA, aB ) => JSON.stringify( aA ).localeCompare( JSON.stringify( aB )));
    const implementation_group_ids = fss( implementation_groups
      .map(( aGroup ) => aGroup.implementation_id ));
    const id = implementation_group_ids.length
      ? fsModuleId( implementation_group_ids[ 0 ] ) : null;
    const composition_id = fsModuleCompositionId( specification_ids );
    vaComponent.push({
      id, composition_id, specification_ids, files, implementation_groups,
      implementation_group_ids, color: null,
      name: typeof aNames[ id ] === "string" ? aNames[ id ] : null
    });
  });
  const vsColors = [];
  vaComponent.sort(( aA, aB ) => aA.id.localeCompare( aB.id ))
    .forEach(( aModule ) => {
      aModule.color = fsModuleColor( aModule.id, vsColors );
      vsColors.push( aModule.color );
    });
  const vsAssigned = new Set( vaComponent.flatMap(( aModule ) => aModule.specification_ids ));
  const vsAllSpecs = fss(( aModel.vaMarker || [])
    .filter(( aMarker ) => aMarker.sType === "s" && !aMarker.bMalformed
      && typeof aMarker.sId === "string")
    .map(( aMarker ) => aMarker.sId ));
  return {
    modules: vaComponent,
    unassigned_specification_ids: vsAllSpecs.filter(( sId ) => !vsAssigned.has( sId ))
  };
};

module.exports = { faModules };
