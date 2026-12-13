"use strict";

const path = require( "path" );

const sPrefixCounter = "cov_";
const sTextSelf = require( "fs" ).readFileSync( __filename, "utf8" );

const faNodeRootForMember = ( aNode ) => (
  aNode.type === "MemberExpression"
    ? faNodeRootForMember( aNode.object )
    : aNode
);

const fbCounterCall = ( aNode ) => (
  aNode.type === "CallExpression"
  && aNode.arguments.length === 0
  && aNode.callee.type === "Identifier"
  && aNode.callee.name.startsWith( sPrefixCounter )
);

// @implements s-ztq1ar
// @tested-by #ut-m6nct0
// #im-eeea2d0c
const fpluginCounterGuard = ({ types: t }, aPluginOptions = {}) => {
  const bContextModule = path.resolve( aPluginOptions.sPath || "" )
    === path.join( __dirname, "spec-coverage-context.js" );
  const fGuard = ( pathUpdate ) => {
    const aArg = pathUpdate.node.argument;
    if( aArg.type !== "MemberExpression" ){ return;}
    const aCounter = aArg.object;
    if(
      aCounter.type === "MemberExpression"
      && aCounter.property.name === "s"
      && aArg.computed
      && aArg.property.type === "NumericLiteral"
      && !bContextModule
    ){
      const aOriginal = pathUpdate.node;
      aArg.object = t.conditionalExpression(
        t.binaryExpression(
          "===",
          t.unaryExpression( "typeof", t.identifier( aCounter.object.callee.name )),
          t.stringLiteral( "function" )
        ),
        aArg.object,
        t.arrayExpression([])
      );
      const aHook = t.memberExpression(
        t.identifier( "globalThis" ),
        t.identifier( "__concordCoverageRecord" )
      );
      const aInvoke = t.callExpression( aHook, [
        t.stringLiteral( aPluginOptions.sPath || "" ),
        t.numericLiteral( aArg.property.value )
      ]);
      pathUpdate.replaceWith( t.sequenceExpression([
        t.conditionalExpression(
          t.binaryExpression(
            "===",
            t.unaryExpression( "typeof", aHook ),
            t.stringLiteral( "function" )
          ),
          aInvoke,
          t.numericLiteral( 0 )
        ),
        aOriginal
      ]));
      pathUpdate.skip();
      return;
    }
    const aRoot = faNodeRootForMember( aArg.object );
    if( !fbCounterCall( aRoot )){ return;}
    aArg.object = t.conditionalExpression(
      t.binaryExpression(
        "===",
        t.unaryExpression( "typeof", t.identifier( aRoot.callee.name )),
        t.stringLiteral( "function" )
      ),
      aArg.object,
      t.arrayExpression([])
    );
  };
  return {
    visitor: {
      Program: {
        exit( pathProgram ){
          pathProgram.traverse({ UpdateExpression: fGuard });
        }
      }
    }
  };
};

module.exports = { fpluginCounterGuard, sTextSelf };
