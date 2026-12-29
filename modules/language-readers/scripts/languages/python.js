"use strict";

const { fsDirectiveLine } = require( "../directive-comment-sentinel.js" );

// @implements s-qx8v2a
// @implements s-qx8v2b
// @implements s-qx8v2c
// @implements s-qx8v2d
// @implements s-qx8v2e
// @implements s-qx8v2f
// @implements s-qx8v2g
// @implements s-qx8v2h
// @implements s-qx8v2i
// @implements s-qx8v2j
// @implements s-pycv03
// @implements s-qx8v2m
// @implements s-qx8v2n
// @implements s-qx8v2o
// @implements s-qx8v2q
// @implements s-qx8v2r
// @implements s-qx8v2y
// @implements s-qx8v2z
// @implements s-pyfix3
// @implements s-pycv04
// @implements s-pycv06
// @implements s-pycv07
// @tested-by #ut-77f628
// @tested-by #ut-d0ec04
// @tested-by #ut-3ffd48
// @tested-by #ut-56e707
// @tested-by #ut-15bb58
// @tested-by #ut-d18f7e
// @tested-by #ut-pyline
// #im-2950c7ee
const { spawnSync } = require( "child_process" );
const PYTHON_BRIDGE = String.raw`
import ast, io, json, sys, tokenize
text = sys.stdin.read()
try:
    tree = ast.parse(text)
    tokens = list(tokenize.generate_tokens(io.StringIO(text).readline))
except (SyntaxError, tokenize.TokenError, IndentationError) as exc:
    print(json.dumps({"ok": False, "error": str(exc)}))
    raise SystemExit(0)
def pos(line, col): return {"line": line, "col": col}
def astpos(line, bytecol):
    lines = text.splitlines()
    line_text = lines[line - 1] if line <= len(lines) else ""
    return pos(line, len(line_text.encode("utf-8")[:bytecol].decode("utf-8", "ignore")))
comments, strings = [], []
for tok in tokens:
    if tok.type == tokenize.COMMENT:
        comments.append({"start": pos(*tok.start), "end": pos(*tok.end), "text": tok.string})
    elif tok.type == tokenize.STRING:
        strings.append({"start": pos(*tok.start), "end": pos(*tok.end)})
functions, classes, imports, dynamic = [], [], [], []
parents = {}
for parent in ast.walk(tree):
    for child in ast.iter_child_nodes(parent): parents[child] = parent
def span(node):
    decorators = getattr(node, "decorator_list", [])
    first = min(decorators, key=lambda item: item.lineno) if decorators else node
    return astpos(first.lineno, first.col_offset), astpos(node.end_lineno, node.end_col_offset)
def expr_name(node):
    if isinstance(node, ast.Name): return node.id
    if isinstance(node, ast.Attribute):
        left = expr_name(node.value)
        return (left + "." if left else "") + node.attr
    return ""
for node in ast.walk(tree):
    if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
        start, end = span(node)
        parent = parents.get(node)
        owner = parent.name if isinstance(parent, ast.ClassDef) else ""
        scope = "class" if isinstance(parent, ast.ClassDef) else (
            "module" if isinstance(parent, ast.Module) else "nested")
        functions.append({"name": node.name, "owner": owner, "start": start, "end": end,
                          "decl": astpos(node.lineno, node.col_offset), "scope": scope,
                          "async": isinstance(node, ast.AsyncFunctionDef)})
    elif isinstance(node, ast.ClassDef):
        classes.append({"name": node.name, "bases": [expr_name(base) for base in node.bases]})
    elif isinstance(node, ast.Import):
        for alias in node.names: imports.append({"name": alias.name, "line": node.lineno, "kind": "import"})
    elif isinstance(node, ast.ImportFrom):
        imports.append({"name": ("." * node.level) + (node.module or ""), "line": node.lineno, "kind": "from"})
    elif isinstance(node, ast.Call):
        target = node.func
        is_dynamic = (isinstance(target, ast.Name) and target.id == "__import__") or (
            isinstance(target, ast.Attribute) and target.attr == "import_module"
            and isinstance(target.value, ast.Name) and target.value.id == "importlib")
        if is_dynamic:
            name = node.args[0].value if node.args and isinstance(node.args[0], ast.Constant) and isinstance(node.args[0].value, str) else None
            if name is not None: imports.append({"name": name, "line": node.lineno, "kind": "dynamic-literal"})
            else: dynamic.append({"line": node.lineno})
print(json.dumps({"ok": True, "comments": comments, "strings": strings, "functions": functions,
                  "classes": classes, "imports": imports, "dynamic": dynamic}))
`;

const mCache = new Map();
const fParse = ( sText ) => {
  if( mCache.has( sText )){ return mCache.get( sText );}
  const aRun = spawnSync( process.env.PYTHON || "python3", [ "-c", PYTHON_BRIDGE ], {
    input: sText, encoding: "utf8", maxBuffer: 8 * 1024 * 1024
  });
  let aResult = null;
  if( aRun.status === 0 && aRun.stdout ){
    try{ aResult = JSON.parse( aRun.stdout );} catch( xErr ){ aResult = null;}
  }
  if( mCache.size >= 64 ){ mCache.delete( mCache.keys().next().value );}
  mCache.set( sText, aResult );
  return aResult;
};

const fOffset = ( sText, aPos ) => {
  const vsLine = sText.split( /\r\n|\n|\r/ );
  let nOffset = 0;
  for( let n = 0; n < aPos.line - 1; n++ ){
    nOffset += ( vsLine[ n ] || "" ).length;
    const sBreak = sText.slice( nOffset ).match( /^\r\n|^\n|^\r/ );
    if( sBreak ){ nOffset += sBreak[ 0 ].length;}
  }
  return nOffset + Array.from( vsLine[ aPos.line - 1 ] || "" )
    .slice( 0, aPos.col ).join( "" ).length;
};
const fRange = ( sText, aSpan ) => ({
  nStart: fOffset( sText, aSpan.start ), nEnd: fOffset( sText, aSpan.end ),
  nStartLine: aSpan.start.line, nEndLine: aSpan.end.line
});
const fParseFunctions = ( sText ) => {
  const aParsed = fParse( sText );
  if( !aParsed?.ok ){ return null;}
  return aParsed.functions.map(( aFn ) => ({
    ...fRange( sText, aFn ), sName: aFn.name,
    sQualifiedName: aFn.owner ? aFn.owner + "." + aFn.name : aFn.name,
    nDeclStart: fOffset( sText, aFn.decl ), nDeclLine: aFn.decl.line,
    sScope: aFn.scope, bAsync: aFn.async
  })).sort(( aA, aB ) => aA.nStart - aB.nStart );
};
const fTestFunctions = ( sText, sPath, bExplicitTest = false ) => {
  const aParsed = fParse( sText );
  const vaFunction = fParseFunctions( sText );
  if( !aParsed?.ok || vaFunction === null ){ return [];} 
  const mClass = new Map( aParsed.classes.map(( aClass ) => [ aClass.name, aClass ]));
  const bExplicit = bExplicitTest || /(?:^|\/)(?:test_[^/]*|[^/]*_test)\.py$/.test(
    sPath.replace( /\\/g, "/" )
  );
  return vaFunction.filter(( aFn ) => {
    if( aFn.sScope === "nested" ){ return false;}
    if( aFn.sScope === "module" ){ return bExplicit && aFn.sName.startsWith( "test_" );}
    const sClass = aFn.sQualifiedName.split( "." )[ 0 ];
    const aClass = mClass.get( sClass );
    const bUnittest = aClass?.bases.some(( sBase ) => /(?:^|\.)TestCase$/.test( sBase ));
    return aClass !== undefined && ( bUnittest
      ? aFn.sName.startsWith( "test" )
      : sClass.startsWith( "Test" ) && aFn.sName.startsWith( "test_" ));
  }).map(( aFn ) => ({
    ...aFn, sName: aFn.sQualifiedName, sKind: "test",
    nFirstLine: aFn.nStartLine, nLastLine: aFn.nEndLine,
    nLine: aFn.nDeclLine - 1,
    nIdentityLine: aFn.nStartLine - 1,
    nInlineIdentityLine: aFn.nDeclLine,
    nStart: aFn.nDeclStart,
    nInsert: aFn.nStart
  }));
};

const fCreatePython = ( f ) => {
  const fvsClass = ( sPath, sText ) => {
    const aParsed = fParse( sText );
    const vsClass = new Array( sText.length ).fill( "c" );
    if( !aParsed?.ok ){ return vsClass;}
    aParsed.comments.concat( aParsed.strings ).forEach(( aSpan ) => {
      const nStart = fOffset( sText, aSpan.start ), nEnd = fOffset( sText, aSpan.end );
      const sClass = aParsed.comments.includes( aSpan ) ? "m" : "l";
      for( let n = nStart; n < nEnd; n++ ){ vsClass[ n ] = sClass;}
    });
    return vsClass;
  };
  const faSource = ( sText ) => {
    const aParsed = fParse( sText );
    const vch = sText.split( "" ), asnComment = new Set();
    if( aParsed?.ok ){
      aParsed.comments.forEach(( aComment ) => {
        const nStart = fOffset( sText, aComment.start ), nEnd = fOffset( sText, aComment.end );
        asnComment.add( nStart );
        for( let n = nStart; n < nEnd; n++ ){
          if( vch[ n ] !== "\n" && vch[ n ] !== "\r" ){ vch[ n ] = " ";}
        }
      });
    }
    return { sMasked: vch.join( "" ), asnComment };
  };
  const faDependencies = ( aFile ) => {
    const aParsed = fParse( aFile.sText );
    if( !aParsed?.ok ){
      return { bParsed: false, vaDependency: [], vaUnexamined: [{
        nLine: 1, sReason: "Python source could not be parsed"
      }]};
    }
    return {
      bParsed: true,
      vaDependency: aParsed.imports.map(( aImport ) => ({
        sSpecifier: aImport.name, nLine: aImport.line, sKind: "Python " + aImport.kind
      })),
      vaUnexamined: aParsed.dynamic.map(( aDynamic ) => ({
        nLine: aDynamic.line, sReason: "Python import target is dynamic"
      }))
    };
  };
  const fvaCodeReference = ( aFile ) => {
    const vsLine = aFile.sText.split( /\r\n|\n|\r/ );
    const aSource = faSource( aFile.sText );
    const vaReference = [];
    const reWellForKind = {
      implements: f.reImplementsLine,
      "tested-by": f.reTestedByLine,
      checks: f.reChecksLine
    };
    let nOffset = 0, nHeaderEnd = Infinity, bHeader = true;
    vsLine.forEach(( sLine, nLine ) => {
      const sTrim = sLine.trim();
      if( bHeader && sTrim !== "" && !sTrim.startsWith( "#" )){
        bHeader = false; nHeaderEnd = nLine;
      }
      const nComment = sLine.indexOf( "#" );
      if( nComment >= 0 && aSource.asnComment.has( nOffset + nComment )
        && sLine.slice( 0, nComment ).trim() === "" ){
        const vsDirective = sLine.slice( nComment + 1 ).trim().match(
          /^@(implements|tested-by|checks)\b(.*)$/
        );
        if( vsDirective ){
          const sRest = vsDirective[ 2 ].trim();
          const sTarget = sRest.split( /\s+/ )[ 0 ] || "";
          const vsStamped = sTarget.match( /^([^@]+)(?:@(.+))?$/ );
          vaReference.push({
            sPath: typeof f.fsPosix === "function"
              ? f.fsPosix( aFile.sPath ) : aFile.sPath,
            nLine: nLine + 1, sKind: vsDirective[ 1 ],
            sTarget: vsStamped ? vsStamped[ 1 ] : "",
            sStamp: vsStamped?.[ 2 ] || "",
            bWell: typeof reWellForKind[ vsDirective[ 1 ]] === "object"
              && reWellForKind[ vsDirective[ 1 ]].test( fsDirectiveLine(
                sLine, nComment
              )),
            sText: sLine.trim()
          });
        }
      }
      nOffset += sLine.length + ( aFile.sText.startsWith( "\r\n", nOffset + sLine.length ) ? 2 : 1 );
    });
    return vaReference.concat(
      typeof f.fvaMisplacedForFile === "function"
        ? f.fvaMisplacedForFile( aFile, nHeaderEnd ) : []
    );
  };
  return {
    sName: "python", vsExtension: [ ".py" ], vsTestSuffix: [ "py" ],
    fbHasTestFiles: () => true,
    fbIsTestPath: ( sPath ) => /(?:^|\/)(?:test_[^/]*|[^/]*_test)\.py$/.test( sPath ),
    faProgramForPath: fParse,
    faSource,
    fvsClass,
    fsNormal: ( sPath, sText ) => {
      const aSource = faSource( sText );
      return typeof f.fsCodeNormal === "function"
        ? f.fsCodeNormal( aSource.sMasked, fvsClass( sPath, sText ))
        : aSource.sMasked;
    },
    fvaNamedFunction: ( aFile ) => fParseFunctions( aFile.sText ) || [],
    fvaTestUnit: ( aSource ) => fTestFunctions(
      aSource.sText, aSource.sPath, aSource.bExplicitTest || false
    ),
    fInsertTestIdentity: ( sText, aCall, sId ) => {
      const nInsert = aCall.nInsert ?? aCall.nStart;
      const nLineStart = sText.lastIndexOf( "\n", nInsert - 1 ) + 1;
      const sIndent = ( sText.slice( nLineStart, nInsert ).match( /^\s*/ ) || [ "" ])[ 0 ];
      const sEol = sText.includes( "\r\n" ) ? "\r\n" : "\n";
      return sText.slice( 0, nLineStart ) + sIndent + `# {#${sId}}` + sEol
        + sText.slice( nLineStart );
    },
    fvaDependencies: faDependencies,
    fvaCodeReference,
    fvaFollows: ( aFile ) => typeof f.fvaFollowsForCommentReader === "function"
      ? f.fvaFollowsForCommentReader( aFile ) : [],
    ftComments: ( aFile ) => [ Array.from( faSource( aFile.sText ).asnComment ), [] ],
    faHeader: ( aSource ) => {
      const vsLine = ( aSource.sMasked || "" ).split( "\n" );
      const nFirst = vsLine.findIndex(( sLine ) => sLine.trim() !== "" );
      return { nLineCode: nFirst < 0 ? vsLine.length : nFirst, nLineDoc: 0 };
    },
    freCallWrapper: () => null,
    fbDirectiveGapLine: () => false
  };
};

fCreatePython.sLanguageName = "python";
fCreatePython.fbCanReadPath = ( sPath ) => /\.py$/.test( sPath );
fCreatePython.faProgramForPath = ( sText ) => {
  const aParsed = fParse( sText );
  return aParsed?.ok ? aParsed : null;
};
fCreatePython.fvaNamedFunctionForPath = ( sText ) => fParseFunctions( sText ) || [];
fCreatePython.faDependenciesForPath = ( sText ) => fCreatePython({}).fvaDependencies({ sText });
module.exports = fCreatePython;
