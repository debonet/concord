# Concord graph browser

Statement ids: complete

## Purpose







> Instead, have tabs at the top of the left pane, which shows [motives] [specs] [tests] [code] and each shows a list of FILES not a list of tags. The proble with a list of tags is they're meaninglss without some context. THen when you click a file, it puts the file in the right hand pane (with all tags as hyperlinks), and in the left, the file it expands (like it were a directory) and shows the list of tags inside it. Hovering on those tags needs to show (the head of) the snippet.

> When viewing a tag, the left-hand tree should auto-expand to show where that tag shows up (it should be highlisted), but DO NOT SCROLL the view. So if you're walking the tree, your location and visual focus doesn't change even though things might expand above and below"







## Command

* {#s-e4hinp <m-r665b1@2823062} `concord tree [--output <path>]` writes a self-contained HTML page to `tmp/concord-tree.html` by default or to the supplied path, resolved relative to the caller's working directory; `--help` prints usage and exits 0.
* {#s-bsz0yt <arch} The command creates missing parent directories, replaces an existing output file, writes the chosen output path to standard output, and writes no HTML to standard output.
* {#s-wlm9lb <arch} The command exits 0 after successfully writing the page.
* {#s-ss3jyn <arch} The command exits 1 when it cannot write the selected output.
* {#s-nkhd6o <arch} The command exits 2 for invalid arguments or a missing or invalid project configuration or Concord map.

## Graph

* {#s-x5ol0d <m-r665b1@2823062,m-2xr2e6@7e323df,m-kq3ywd@720f773} The page contains one node for each indexed human motive, guidance line, specification statement, interactive check, test file, parsed test unit, and implementation file, and each synthetic `@implements` group. `@proves`, `@guards`, `@tested-by` and `@checks` groups provide relationships or retain source-region nodes where applicable; an `@proves` group is not a graph node.
* {#s-v76hlt <arch,m-2xr2e6@7e323df} A specification statement points to its root motives or parent statements as `derived from` and to each statement included in its text as `includes`; test-unit nodes point directly to statements they prove using the `proof-of` label (the reverse label is `proved-by`); implementation nodes point to statements they implement, the specific test units that verify them (or legacy test files), and interactive checks they support; code `@follows` links point to guidance nodes.
* {#s-9eh7mg <m-q5zmcy@ccaac94,m-cujp57@bdb49fb} Each valid direct motive supersession is a graph edge from
  the older motive to its replacement, labeled `superseded by`; the reverse
  relationship is labeled `supersedes`. Viewing either motive shows these
  relationships as navigable links, and the older motive's source shows its
  `superseded-by` metadata. The tree includes every motive in a supersession
  chain with its original verbatim text. Invalid attributes create no graph
  edge.
* {#s-66q4xz <arch,m-rsq8qw@e6348fe} Each parsed test unit points directly to every statement in a resolving `@proves` group whose source range overlaps that unit. When one proof group overlaps multiple test units, every such unit receives the same proof relationships; the test-file node does not repeat those relationships as file-wide links.
* {#s-rhxy5e <arch,m-qjsb4e@13a1a47,m-2id1z1@1b8a848} Every `@implements` group has a synthetic implementation node, including a header group that applies to the whole file; scoped groups carry their source line range, while a whole-file group has no line range.
* {#s-3xlcr2 <m-f2l7in@553258b,m-6fm7fs@7662419} A tagged node's snippet starts at the beginning of the first tag line in its group and continues through the start of the line containing the next group at the same source level, or through end of file for the last group. It includes all text on the group's tag lines before and after the tags, but omits every tag token in the group. It excludes the entire next group's line. The same rule applies to motive and specification tags.
* {#s-18beuw <m-4d2dsk@31216a1,m-mhakrx@cd9ceb0} Selecting a file shows its full source, with every recognized tag except the currently selected tag rendered as a hyperlink that focuses the corresponding tag snippet; the current tag is rendered as a non-interactive label.
* {#s-paybrj <m-mwc3bm@b96d350} In full-file source views, every recognized artifact id in a marker or directive links to its corresponding graph node, whether written with a leading `#` or as a bare stamped reference such as `s-id@hash`; the stamp is not part of the id. The marker's own id links to its own node, while other referenced ids link to their respective nodes.
* {#s-1uk931 <m-mwc3bm@b96d350} Artifact-id links in source views do not nest inside other interactive links. The surrounding marker and directive syntax remains visible, and the currently selected artifact id remains a non-interactive label.
* {#s-2dq3c4 <m-msemdh@f4d3b9f} An implementation node displays the persistent `#im-` identity stored with its `@implements` group. Its containing file and current line range remain available as separate links to the full file and implementation snippet. A test-unit node displays its stable `#ut-` or `#it-` identity and links to its containing test source.

## Navigation

* {#s-s906ft <m-edoxhm@944a707} Expanding a Markdown file in the left pane shows its heading hierarchy as navigation groups, with each tag nested under the nearest heading that contains it; tags outside headings remain directly under the file.
* {#s-o5uz5a <m-edoxhm@944a707} Expanding an implementation file in the left pane shows the named function or method declarations supplied by its language reading as navigation groups. A scoped code tag group appears under the innermost declaration whose source range overlaps the code region owned by that group; a file-wide tag or group with no matching declaration remains directly under the file.
* {#s-y7h3u2 <m-edoxhm@944a707} Selecting a heading or function navigation group displays its enclosing full source file in the right pane and scrolls that view to the heading or declaration; it does not select a tag snippet.
* {#s-g26vpi <m-9vv4ay@0435676} The left navigation pane and right content pane have independent scroll positions; scrolling one pane does not scroll the other.
* {#s-mj7kdq <m-9vv4ay@0435676} After selecting a file, tag, or navigation group from the left pane, the corresponding source location is positioned about one-third of the way down the visible right pane. The location is the start of the full file for a file selection, the selected snippet for a tag selection, and the heading or declaration for a navigation-group selection.
* {#s-56duwf <m-9vv4ay@0435676} Selection styling does not change the layout height of left-pane entries or shift neighboring entries.
* {#s-46e2n8 <m-9vv4ay@0435676,m-q15axd@10cc552} After a left-pane item is clicked and the tree updates, its top remains at the same viewport position whenever the pane's scroll range permits. If preserving that position would require scrolling above the pane's top, the pane scrolls to the top and the item may move with the updated layout.
* {#s-4ke08t <m-3w33tb@76e3f83} At most one source file is expanded in the left pane at a time. Opening a file expands it and collapses any previously expanded file.
* {#s-futoa8 <m-fjsasz@aaaa3ee} Opening a file rolls its contents down into view while the previously expanded file's contents roll up out of view.
* {#s-pcwu6w <m-fjsasz@aaaa3ee} During file expansion and collapse animations, the clicked file row remains at the same viewport position whenever the left pane's scroll range permits; if preserving the position would require scrolling above the pane's top, the pane scrolls to the top.

* {#s-492yro <arch} Artifact tabs, file expansion, tag selection, and source-tag navigation are usable by keyboard and expose their control names to assistive technology.
* {#s-wtqhwy <arch} The page includes its styles, graph data, and behavior in the output file and makes no network requests, so it works when opened from disk without a server; project code and raw HTML embedded in Markdown are rendered as text and never executed.
* {#s-vg8mup <arch,m-dm8b5w@8e39eb8} Selecting a file or tag adds that selection to browser history; browser Back and Forward restore the file, selected tag, and breadcrumb trail.
* {#s-fjsmy1 <arch,m-dm8b5w@8e39eb8} The page shows the navigation path as breadcrumbs and marks the current node. A long path keeps the most recently visited motive and the last two nodes, eliding intervening nodes; when the path has no motive, it keeps the last three nodes and the ellipsis.
* {#s-4dzcmn <m-jia6s8@416d01d} A selection made from the left pane starts a new breadcrumb path at the selected graph node and does not add inferred motive or specification ancestors to the right-pane context path. Only navigation initiated from the right pane extends the current breadcrumb path and its context.
* {#s-fjnkuo <arch,m-5pb5km@a3e431a} When a test or implementation tag is selected and its breadcrumb path contains a motive, the right pane shows a vertical context path from the most recent motive through the selected tag; motive and specification ancestors show their text expanded, other non-leaf ancestors are collapsed to navigable links, and the selected file stays expanded.
* {#s-znpy76 <arch,m-xq5ewp@e9bf295} When a specification is selected and its breadcrumb path has no motive, the context path follows its `derived from` relationships to show its motive ancestry expanded above the selected specification.
* {#s-zfoabw <m-qtajns@dc75f3e} When an implementation or test-unit tag is selected from a specification and the breadcrumb path contains no motive, the context path shows that specification and its `derived from` ancestry above the selected tag.
* {#s-1xji25 <arch,m-bgyaei@8f9b24e,m-mhakrx@cd9ceb0} The left pane has Motives, Specs, Guidance, Tests and Code tabs; each tab lists source files containing artifacts of that type, not a flat list of artifact tags.
* {#s-po5x3x <arch,m-bgyaei@8f9b24e,m-mhakrx@cd9ceb0} Selecting a file expands it in the left pane to list its tags and displays its full source in the right pane, with every recognized tag except the currently selected tag as a hyperlink to its snippet.
* {#s-0scbtx <m-bgyaei@8f9b24e,m-f7w7q5@a811883,m-hgho7o@57c7380,m-sybj1o@cf304dc} The file tree does not render tag snippet text below its tag controls; each control exposes the beginning of its tag group's snippet only through its non-visible `title` text.
* {#s-p7cquo <arch,m-bgyaei@8f9b24e,m-mhakrx@cd9ceb0} Selecting a tag highlights the tag, not its enclosing file, in the left pane and expands that file without changing the pane's scroll position or moving focus away from the initiating control. Selecting a file highlights the file and makes its path the right-pane heading.
* {#s-n2fi4h <arch,m-bgyaei@8f9b24e} Before a file or tag is selected, the right pane has no link to a source file.
* {#s-fnp72m <m-xdmnq9@3c417f7,m-7unypa@f1c33b6,m-mhakrx@cd9ceb0} Selecting a file in the left pane displays its full source and uses its path as the right-pane heading; selecting one of its tags displays only that tag group's snippet and uses the tag as the right-pane heading, with the enclosing filename linked to the full file and the source range linked to the snippet.
* {#s-l54zgw <m-xdmnq9@3c417f7} Tag labels in the left pane omit surrounding braces and use bold, colored, non-underlined link styling.
* {#s-5nelav <m-xdmnq9@3c417f7} In full-file source view, a recognized marker retains its braces and delimiters, while only its inner artifact identifiers receive tag syntax highlighting.
* {#s-fvq6z2 <m-msemdh@f4d3b9f,m-3up48c@9084166,m-2id1z1@1b8a848,m-mhakrx@cd9ceb0,m-qtajns@dc75f3e,m-c2k0s4@b2fc2cd} In the left pane, motive, guidance and specification marker labels show only their primary `#id`, omitting braces, roots and hashes; implementation groups show their persistent `#im-` tag; unit and integration tests show their stable `#ut-` and `#it-` tags. Each displayed artifact tag includes its leading `#`.
* {#s-qtvmr3 <m-msemdh@f4d3b9f,m-3up48c@9084166,m-2id1z1@1b8a848,m-mhakrx@cd9ceb0,m-qtajns@dc75f3e,m-c2k0s4@b2fc2cd} In the left pane, a non-artifact directive label shows the directive name and its target; any artifact tag in the target includes its leading `#`.
* {#s-1gc96f <arch,m-c2k0s4@b2fc2cd} In the left pane, every non-current tag is navigable, and the current tag is a non-interactive highlighted label.
* {#s-21fca6 <m-gparvl@a3b8275,m-c2k0s4@b2fc2cd} The selected tag's relationships appear below its snippet, grouped by directional relationship label, with the destination tags listed as links under each label. Every displayed artifact tag begins with `#`; file paths remain paths.
* {#s-idz0d3 <m-fpbor1@e288e7a,m-c2k0s4@b2fc2cd} Breadcrumbs label each graph node with its Concord tag, including its leading `#`, or source-location key, never with its snippet text.
* {#s-0jh0fh <m-9x27v7@e71ee3a} Selecting the already-current source occurrence does not add a duplicate history entry and renders that occurrence as non-interactive; selecting another occurrence of the same graph node adds a history entry.
* {#s-xqmdu3 <m-o2ddjm@7e2bce3} The test-file source view shows each recognized `@proves` directive as a hyperlink to its proof region; selecting the file displays the complete source, including those directives.
* {#s-4rpb0q <m-o2ddjm@7e2bce3} Expanding a test file in the left pane lists every parsed test unit as a `#ut-` or `#it-` entry.
* {#s-ic5kke <m-o2ddjm@7e2bce3} Expanding a test file in the left pane does not list its `@proves` directive groups.
* {#s-4x7kpx <m-o2ddjm@7e2bce3} The test file's `@proves` directives remain visible in its full source view.
* {#s-cvzhmv <m-o2ddjm@7e2bce3} Each test-unit entry links directly to every statement named by an overlapping `@proves` group.
* {#s-h4734p <m-o2ddjm@7e2bce3} Following a relationship to a file node opens the file in the matching artifact tab, expands its entry in the left pane, and displays its complete source.
* {#s-9o22fp <m-o2ddjm@7e2bce3} Following a relationship to a file node preserves the current breadcrumb path and appends the destination file node; direct file selection starts a new path.
* {#s-bmmmrm <m-kq3ywd@720f773} The left pane has a Guidance tab listing files under guidance directories and their `#g-` markers; selecting a guidance marker shows its source snippet and its resolved relationships.
* {#s-yy6qyo <m-msemdh@f4d3b9f} Each `@implements` group is a graph node whose identity is the persistent `#im-` tag stored beside that group. An `@proves` group creates direct edges from every overlapping test unit to the statements named by the group; it creates no synthetic tag or graph node. An implementation tag snippet uses its node's owned source region rather than the marker-line interval; standalone Concord directive and identity-marker lines inside that region are omitted so the snippet shows the owned code.
* {#s-i9jl91 <m-2id1z1@1b8a848,m-mhakrx@cd9ceb0,m-qtajns@dc75f3e} Implementation relationships link through the synthetic `#im-` node, and proof relationships link directly to stable `#ut-` or `#it-` test-unit nodes, never to a generated proof identity, bare file, or untagged source range. Breadcrumbs, relationship links, and the right-pane heading show those tags; a tag's details show a link to its containing file and a separate line-range link that selects its snippet. Whole-file implementation tags omit a line range.
* {#s-u5vc2t <m-2id1z1@1b8a848,m-c2k0s4@b2fc2cd} Each motive or specification card in the context path links its `#`-prefixed heading tag to that node's snippet, shows its containing file as a full-file link, and shows its source line range as a link to the tag snippet.
* {#s-f6hd06 <m-gd4p2n@a6899de,m-crpm38@dfb3e45} Each parsed test unit has a `#ut-<id>` or `#it-<id>` node identified by its explicit source marker, not by its path or line range. The Tests tab lists this node beneath its test file; selecting it shows only that test unit's source lines, and a modern tested-by relationship points to this node. During migration, a legacy `#t-<id>` node remains visible as unclassified, and legacy path-only references continue to point to the test-file node; legacy `#tu-` references resolve to the corresponding current node.
* {#s-pibra6 <m-qjnly6@e66b5c6} A selected Markdown snippet is rendered with Markdown formatting, and raw HTML in the Markdown remains visible as text.
* {#s-7buwlw <m-qjnly6@e66b5c6} A selected snippet from a recognized code-file extension is rendered with syntax highlighting for its Concord language, while an unrecognized extension is rendered as plain text.
* {#s-77jgxd <m-thy101@8ec0587} Selecting a source file displays all of its content using the same extension-aware formatting as tag snippets. Recognized Concord marker tokens remain clickable links to their snippets, except the currently selected tag, which is a label; raw HTML remains inert text.
* {#s-les80t <m-sfmbo2@e6ea20b} When a selected snippet has expanded motive or specification ancestors in its context path, each ancestor's content uses formatting appropriate to its source file, and raw HTML remains inert text.
* {#s-ou7iko <m-sfmbo2@e6ea20b} A Markdown blockquote in an expanded context card retains its quote formatting and has a visible left border that contrasts with the card background.
* {#s-87u29g <m-l8c3oa@59a623e} An indented continuation line in a Markdown list item remains part of that list item and does not render as a separate paragraph outside the list.
* {#s-e0cgqs <m-bdj2nh@958ff5a} In a Markdown source view, each standalone Concord directive tag renders on its own line and in its own block; it is not merged into adjacent Markdown text or another directive tag by soft wrapping.
* {#s-4278l4 <m-msemdh@f4d3b9f,m-kvyv42@667c607} A full source view displays each implementation group's persisted `#im-` marker at its source location as a navigable link. A legacy group without a stored marker may display its compatibility identity until migration; the viewer does not persist that value.
* {#s-5siv85 <m-msemdh@f4d3b9f,m-kvyv42@667c607} A full source view renders each test unit's existing `#ut-` or `#it-` identity as a navigable link at its declaration.
* {#s-b5yw5x <m-0ctk3u@bc14b3f} The synthetic tag line follows the last directive line in its contiguous marker group and reuses that line's comment prefix and closing delimiter, when present.

## Agent instructions
