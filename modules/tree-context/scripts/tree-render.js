"use strict";

const fs = require( "fs" );
const path = require( "path" );
const sTreeBrowserScript = fs.readFileSync(
  path.join( __dirname, "tree-browser.js" ), "utf8"
).trimEnd();

// @implements s-wtqhwy
// #im-1537bbd6
// @tested-by #ut-yqmaah
const fsJsonForHtml = ( aData ) => JSON.stringify( aData )
  .replace( /</g, "\\u003c" )
  .replace( />/g, "\\u003e" )
  .replace( /&/g, "\\u0026" )
  .replace( /\u2028/g, "\\u2028" )
  .replace( /\u2029/g, "\\u2029" );

// @implements s-wtqhwy
// @implements s-wxvbg6
// @tested-by #ut-gfco3p
// @implements s-kwgrcr
// @implements s-g26vpi
// @implements s-56duwf
// @implements s-492yro
// @implements s-n2fi4h
// @implements s-atjqwb
// @implements s-1rxs4t
// @implements s-hjhnid
// @implements s-4z6n2a
// #im-f5822e07
// @tested-by #ut-z4379b
// @tested-by #ut-dkr9ju
// @tested-by #it-uwklao
const fsTreePage = ( aData ) => {
  const sTemplate = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Concord graph browser</title>
<style>
:root { color-scheme: light dark; --bg:#f3f6fa; --panel:#fff; --text:#16283c; --muted:#53677c; --line:#d9e1e9; --accent:#146c7a; --soft:#e4f1f3; font:16px/1.5 system-ui,-apple-system,sans-serif; }
@media (prefers-color-scheme: dark) { :root { --bg:#101922; --panel:#182532; --text:#e6edf4; --muted:#9eb0c0; --line:#344757; --accent:#77c6d2; --soft:#203a43; } }
* { box-sizing:border-box; }
body { margin:0; height:100vh; display:flex; flex-direction:column; overflow:hidden; background:var(--bg); color:var(--text); }
header { padding:1.4rem clamp(1rem,4vw,3rem); border-bottom:1px solid var(--line); background:var(--panel); }
h1 { margin:0; font-size:1.5rem; }
.lede { color:var(--muted); margin:.3rem 0 1rem; }
.layout { flex:1; min-height:0; display:grid; grid-template-columns:minmax(18rem, 34%) 1fr; gap:1rem; padding:1rem clamp(.7rem,2vw,1.5rem); }
nav,.detail { min-height:0; overflow:auto; background:var(--panel); border:1px solid var(--line); border-radius:.7rem; }
nav { height:100%; }
#file-tabs { display:grid; grid-template-columns:repeat(auto-fit,minmax(4.5rem,1fr)); position:sticky; top:0; z-index:1; padding:.45rem; gap:.2rem; background:var(--panel); border-bottom:1px solid var(--line); }
#file-tabs button { border:0; border-radius:.4rem; padding:.5rem .2rem; color:var(--muted); background:transparent; font:inherit; font-size:.82rem; cursor:pointer; }
#file-tabs button[aria-selected="true"] { color:var(--text); background:var(--soft); font-weight:700; }
#file-tree { list-style:none; margin:0; padding:.5rem; display:grid; gap:.3rem; }
.module-entry,.proposal-entry { list-style:none; border:1px solid var(--line); border-radius:.5rem; overflow:hidden; }
.module-button,.proposal-button { display:flex; align-items:center; gap:.55rem; width:100%; padding:.55rem .65rem; border:0; background:transparent; color:var(--text); text-align:left; font:inherit; cursor:pointer; }
.module-button[aria-current="page"],.proposal-button[aria-current="page"] { background:var(--soft); }
.module-caret { display:inline-flex; align-items:center; justify-content:center; width:1rem; height:1rem; flex:none; }
.module-caret::before,.module-disclosure-toggle::before,.module-artifact-category-title::before { content:""; display:block; width:0; height:0; border-top:.28rem solid transparent; border-bottom:.28rem solid transparent; border-left:.42rem solid var(--accent); transform-origin:35% 50%; transition:transform .12s ease; }
.module-button[aria-expanded="true"] .module-caret::before,.module-disclosure-toggle[aria-expanded="true"]::before,.module-artifact-category[open] > .module-artifact-category-title::before { transform:rotate(90deg); }
.module-color { width:.9rem; height:.9rem; flex:none; border-radius:50%; background:var(--module-color); }
.module-color-pair { display:inline-flex; width:1.4rem; height:.8rem; flex:none; overflow:hidden; border-radius:999px; border:1px solid var(--line); }
.module-color-pair span { flex:1; background:var(--module-color); }
.module-members { padding:0 .7rem .6rem 1.9rem; margin:0; list-style:none; }
.module-private-children { margin:.25rem 0 0 1.15rem; padding-left:.7rem; border-left:2px solid var(--line); list-style:none; }
.module-visibility { margin-left:auto; color:var(--muted); font-size:.75em; font-weight:500; }
.module-members button,.module-members span { display:inline-block; max-width:100%; border:0; border-radius:.35rem; padding:.08rem .25rem; background:none; color:var(--accent); text-align:left; font:inherit; cursor:pointer; }
.module-members span[aria-current="page"] { font-weight:700; box-shadow:0 0 0 2px var(--accent); }
.module-artifact-category { margin:.35rem 0; }
.module-artifact-category-title { display:flex; align-items:center; gap:.45rem; list-style:none; padding:.3rem .35rem; color:var(--text); font:600 1rem/1.5 system-ui,-apple-system,sans-serif; cursor:pointer; }
.module-artifact-category-title::-webkit-details-marker { display:none; }
.module-artifact-category-title::marker { content:""; }
.module-artifact-category-content { padding:0 .35rem .25rem; }
.module-category-list,.module-artifact-files,.module-artifact-tags { list-style:none; margin:.2rem 0 .45rem; padding-left:.8rem; }
.module-artifact-file { margin:.25rem 0 .5rem; }
.module-artifact-file-disclosure,.module-navigation-heading { display:grid; grid-template-columns:1rem minmax(0,1fr); grid-template-rows:auto auto; align-items:start; min-width:0; }
.module-disclosure-toggle { grid-column:1; grid-row:1; display:flex; align-items:center; justify-content:center; width:1rem; min-height:1.45rem; border:0; padding:0; background:transparent; cursor:pointer; }
.module-disclosure-toggle::before { transition:transform .12s ease; }
.module-disclosure-children[hidden] { display:none!important; }
.module-button,.module-artifact-category-title,.module-source-link { color:var(--text); font:600 1rem/1.5 system-ui,-apple-system,sans-serif; text-decoration:none; }
.module-source-link { grid-column:2; grid-row:1; display:block; max-width:100%; border:0; border-radius:.3rem; padding:.12rem .25rem; background:transparent; text-align:left; overflow-wrap:anywhere; cursor:pointer; }
.module-source-link:hover { background:var(--soft); }
.module-artifact-file-content,.module-navigation-heading > .module-members { grid-column:2; grid-row:2; min-width:0; padding-left:.45rem; }
.module-artifact-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(7rem,1fr)); gap:.2rem .45rem; padding-left:0; }
.module-artifact-grid li { min-width:0; }
.module-artifact-grid button { max-width:100%; overflow-wrap:anywhere; }
.module-tag-chip { display:inline-block; border-radius:.35rem; padding:.04em .24em; background:var(--module-tag-background)!important; color:var(--module-tag-foreground)!important; font-weight:700; text-decoration:none!important; }
.module-notice { padding:.55rem .7rem; color:var(--muted); font-size:.85rem; }
.module-detail-list { margin:.4rem 0 1rem; padding-left:1.4rem; }
.module-detail-list button { border:0; background:none; color:var(--accent); font:inherit; text-decoration:underline; cursor:pointer; }
.module-pair-list { display:grid; gap:.65rem; margin:1rem 0; }
.module-pair-card { border:1px solid var(--line); border-radius:.5rem; padding:.7rem; }
.module-pair-card h3 { display:flex; align-items:center; gap:.5rem; margin:0 0 .4rem; font-size:1rem; }
.module-pair-card ul { margin:.25rem 0; padding-left:1.4rem; }
.file-entry { min-width:0; }
.file-button,.tag-button { width:100%; text-align:left; border:0; border-radius:.4rem; padding:.5rem .55rem; color:var(--text); background:transparent; font:inherit; overflow-wrap:anywhere; cursor:pointer; }
.navigation-group-button { display:block; width:100%; text-align:left; border:0; border-radius:.35rem; padding:.35rem .45rem; color:var(--muted); background:transparent; font:600 .9rem/1.35 system-ui,-apple-system,sans-serif; text-decoration:none; overflow-wrap:anywhere; cursor:pointer; }
.navigation-group-button:hover { color:var(--accent); background:var(--soft); }
.file-button:hover,.tag-button:hover,.file-button[aria-current="true"],.tag-button[aria-current="page"],.navigation-group-button[aria-current="page"] { background:var(--soft); }
.file-button { font-weight:650; }
.file-button[aria-current="true"],.tag-button[aria-current="page"],.navigation-group-button[aria-current="page"] { box-shadow:inset 3px 0 var(--accent); }
.file-caret { display:inline-block; width:1.1em; color:var(--accent); }
.file-tags { list-style:none; margin:0 0 0 .65rem; padding:.2rem 0 .4rem .5rem; border-left:1px solid var(--line); }
.tag-button { display:block; color:var(--accent); font:700 .88rem/1.4 ui-monospace,SFMono-Regular,Menlo,monospace; text-decoration:none; }
.tag-button[aria-current="true"] { box-shadow:inset 3px 0 var(--accent); }
button:focus-visible,a:focus-visible { outline:3px solid var(--accent); outline-offset:2px; }
.detail { padding:clamp(1rem,3vw,2rem); min-width:0; }
.detail h2 { margin:.1rem 0; overflow-wrap:anywhere; }
.meta,.empty { color:var(--muted); }
pre { white-space:pre-wrap; overflow-wrap:anywhere; font:.92rem/1.55 ui-monospace,SFMono-Regular,Menlo,monospace; padding:1rem; border:1px solid var(--line); border-radius:.5rem; background:var(--bg); }
#breadcrumbs { margin:0 0 1rem; color:var(--muted); font-size:.9rem; }
#breadcrumbs ol { display:flex; flex-wrap:wrap; align-items:center; gap:.35rem; list-style:none; margin:0; padding:0; }
#breadcrumbs li+li::before { content:"›"; margin-right:.35rem; color:var(--muted); }
#breadcrumbs button { border:0; padding:0; color:var(--accent); background:transparent; font:inherit; cursor:pointer; }
#breadcrumbs [aria-current="page"] { color:var(--text); font-weight:700; }
#source-title a { color:var(--accent); text-decoration:underline; }
#source-location { margin:-.65rem 0 1rem; color:var(--muted); font-size:.9rem; }
#source-location a { color:var(--accent); }
#source-view { min-width:0; overflow:auto; }
#source-file { min-height:12rem; }
#source-file.source-plain { white-space:pre-wrap; overflow-wrap:anywhere; font:.92rem/1.55 ui-monospace,SFMono-Regular,Menlo,monospace; padding:1rem; border:1px solid var(--line); border-radius:.5rem; background:var(--bg); }
#source-file.markdown-snippet { white-space:normal; overflow-wrap:anywhere; font:inherit; padding:0; border:0; background:transparent; }
#source-file.markdown-snippet h1,#source-file.markdown-snippet h2,#source-file.markdown-snippet h3,#source-file.markdown-snippet h4,#source-file.markdown-snippet h5,#source-file.markdown-snippet h6 { line-height:1.25; }
#source-file.markdown-snippet blockquote,.context-text.markdown-snippet blockquote { margin:.75rem 0; padding:.2rem .9rem; border-left:3px solid var(--accent); color:var(--muted); }
#context-path .context-text.markdown-snippet { white-space:normal; }
#source-file.markdown-snippet ul,#source-file.markdown-snippet ol { padding-left:1.5rem; }
#source-file.markdown-snippet code { padding:.08rem .25rem; border-radius:.25rem; background:var(--soft); font: .9em ui-monospace,SFMono-Regular,Menlo,monospace; }
#source-file .source-code { margin:0; }
.token-comment { color:#6b7280; font-style:italic; }
.token-string { color:#13804a; }
.token-keyword { color:#7757b7; font-weight:650; }
.token-number { color:#b05b12; }
.token-markup { color:#146c7a; font-weight:650; }
#source-file a { color:inherit; text-decoration:none; }
#source-file a:focus-visible { outline:3px solid var(--accent); }
.source-tag .tag { color:var(--accent); font-weight:700; }
#source-file .source-tag a.source-tag-local { color:inherit; text-decoration:none; }
#source-file a.source-reference-tag { color:var(--accent); text-decoration:underline; }
.node-relations { margin-top:1.25rem; padding-top:1rem; border-top:1px solid var(--line); }
.node-relations h3 { margin:0 0 .5rem; font-size:1rem; }
.node-relations ul { list-style:none; margin:0; padding:0; display:grid; gap:.35rem; }
.node-relations .relationship-targets { margin:.25rem 0 .35rem .8rem; padding-left:.75rem; border-left:1px solid var(--line); }
.node-relations a { color:var(--accent); }
.node-relations [aria-current="page"] { font-weight:700; }
.source-tag-selected { background:var(--soft); outline:2px solid var(--accent); }
.source-tag-current { color:var(--text); font-weight:700; text-decoration:none; }
.context-path { display:grid; gap:0; margin:0 0 1.25rem; }
.context-card { border:1px solid var(--line); border-radius:.55rem; background:var(--bg); overflow:hidden; }
.context-heading { display:block; padding:.5rem .7rem; color:var(--accent); font-size:.82rem; }
.context-heading a,.context-locations a { color:var(--accent); }
.context-locations { display:flex; gap:.8rem; padding:0 .7rem .65rem; font-size:.8rem; }
.context-text { margin:0; padding:.2rem .7rem .7rem; white-space:pre-wrap; overflow-wrap:anywhere; }
.context-collapsed { width:100%; min-height:2.5rem; padding:.45rem .7rem; border:1px solid var(--line); border-radius:.45rem; background:var(--bg); color:var(--accent); text-align:left; font:inherit; cursor:pointer; }
.context-arrow { height:1.7rem; color:var(--accent); text-align:center; line-height:1.7rem; font-weight:700; }
@media(max-width:760px) { body { height:auto; min-height:100vh; overflow:auto; } .layout { flex:none; grid-template-columns:1fr; } nav { height:auto; max-height:42vh; } .detail { height:58vh; } }
</style>
</head>
<body>
<header>
  <h1>Concord graph browser</h1>
  <p class="lede">Browse Concord files, expand their tags, and follow each tag to its source.</p>
</header>
<div class="layout">
  <nav id="left-pane" aria-label="Concord files">
    <div id="file-tabs" role="tablist" aria-label="Concord tree view">
      <button type="button" role="tab" id="tab-modules" data-kind="modules" aria-controls="file-tree" aria-selected="true">Modules</button>
      __SUGGESTED_TAB__
      <button type="button" role="tab" id="tab-m" data-kind="m" aria-controls="file-tree" aria-selected="false">Motives</button>
      <button type="button" role="tab" id="tab-s" data-kind="s" aria-controls="file-tree" aria-selected="false">Specs</button>
      <button type="button" role="tab" id="tab-g" data-kind="g" aria-controls="file-tree" aria-selected="false">Guidance</button>
      <button type="button" role="tab" id="tab-t" data-kind="t" aria-controls="file-tree" aria-selected="false">Tests</button>
      <button type="button" role="tab" id="tab-c" data-kind="c" aria-controls="file-tree" aria-selected="false">Code</button>
    </div>
    <ul id="file-tree" role="tabpanel" aria-labelledby="tab-modules"></ul>
  </nav>
  <main class="detail" id="source-view" aria-live="polite">
    <div id="breadcrumbs" role="navigation" aria-label="Breadcrumb" hidden><ol></ol></div>
    <div id="context-path" class="context-path" role="region" aria-label="Motive and specification context" hidden></div>
    <h2 id="source-title">Choose a file</h2>
    <div id="source-location" hidden></div>
    <p id="source-empty" class="empty">Select a file from the tree on the left to inspect its source and tags.</p>
    <div id="source-file" hidden></div>
    <section id="node-relations" class="node-relations" aria-label="Tag relationships" hidden>
      <h3>Relationships</h3>
      <ul id="node-relations-list"></ul>
    </section>
  </main>
</div>
<script type="application/json" id="graph-data">__GRAPH_DATA__</script>
<script>
__TREE_BROWSER_SCRIPT__
</script>
</body>
</html>
`;
  return sTemplate.replace(
    "__TREE_BROWSER_SCRIPT__", () => sTreeBrowserScript
  ).replace( "__SUGGESTED_TAB__", aData.bHasModuleReport
    ? '<button type="button" role="tab" id="tab-suggested" data-kind="suggested" aria-controls="file-tree" aria-selected="false">Suggested changes</button>'
    : "" ).replace(
    "__GRAPH_DATA__", () => fsJsonForHtml( aData )
  );
};

module.exports = { fsJsonForHtml, fsTreePage };
