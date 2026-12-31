# Concord Tree Modules

Statement ids: complete

{#s-0adtt0 <m-p64n2g} Module specification lists roll down when opened and roll up when closed, while keeping the activated module row at the same viewport position whenever possible; reduced-motion preferences disable the animation.
* {#s-0nmc5q <m-n8jbfb} A merge preview colors the merged module with a pair containing the base colors of all source modules being merged.
* {#s-128xqn <m-p64n2g} Every tree tag for a specification, implementation region or file, test unit or file, and other artifact assigned to a module uses that module's background color in a rounded rectangle; a dark background whose RGB component sum is less than 381 uses white text, and a light background uses black text.
* {#s-1rxs4t <m-2qpkst} Every accordion in the left-pane module hierarchy shows the same-sized right-pointing triangle while collapsed and downward-pointing triangle while expanded.
* {#s-2i2o5e <m-2fade3} In the left-pane module view, each file or heading label is itself a source-navigation anchor using `#file=<encoded-path>`; a heading anchor also includes its line, and activating the anchor opens that file or heading.
* {#s-2j82am <m-93vrsx} When a left-pane module disclosure group has no sibling disclosure group at its level, its descendants are always visible and it has no collapse control.
* {#s-2jgq1p <m-4v8q2c} Expanding a category, file, or heading in the left-pane module hierarchy increases its containing row to show all visible descendants without clipping; completed opening animations do not leave a fixed height that limits later expansion.
* {#s-34hjvj <m-6fa7b4,m-93vrsx} When a left-pane module disclosure group has sibling disclosure groups at the same level, all siblings start collapsed, and opening one closes any other open sibling.
* {#s-3crqik <m-6fa7b4} In an expanded left-pane module row, each source-file row under Tests or Code and each Markdown heading row under Specs that has descendants is a disclosure group; a separate source-navigation control remains available for opening its corresponding file or heading.
* {#s-3fqjqa <m-b40d23} Within one module, heading groups with the same ordered sequence of heading text are shared across specification files, and the specifications from each matching path appear beneath that shared heading hierarchy.
* {#s-3o62g4 <m-vxy55d,m-3p485i} The Specs, Tests, and Code category groups in an expanded left-pane module row start collapsed.
* {#s-4gldmr <m-k6hmk6} Each source-file entry in the module detail view links to the full file, each heading entry links to that heading in the file, and each specification tag links to its specification snippet.
* {#s-4z6n2a <m-4v8q2c} Module names, category names, source-file names, and heading names in the left-pane module hierarchy use the same bold theme-text styling without underlines; a disclosure triangle occupies a separate position before its label and never overlaps it.
* {#s-7d4b2m <m-v9jskp} Following an implementation relationship from a specification in the module view switches the left pane to Code, expands the implementation's source file, highlights the implementation tag, and scrolls it into view.
* {#s-9b815b <m-ebj7z0} When the user's module-navigation preference is Specs, selecting a specification displays it in the right pane and keeps the Specs tab active.
* {#s-9d551b <m-p64n2g} At most one module row is expanded at a time.
* {#s-af9xzw <m-ebj7z0} The user's module-navigation preference changes only when the user selects the Modules or Specs tab directly; selecting a specification does not change that preference, and browser history restores the tab that was active for each selection.
* {#s-atjqwb <m-vxy55d} In the right-pane module detail, specification, test-unit, and implementation-group tags use a compact responsive multi-column layout; file and heading navigation remains available.
* {#s-b9q4gi <m-n8jbfb} Selecting a recommendation previews the proposed module membership in the tree without applying the recommendation or changing the current module assignments.
* {#s-bsatl8 <m-n8jbfb} Proposed membership is distinguished from current membership by a visible `Proposed` label and by the paired color treatment; the distinction does not rely on color alone.
* {#s-d2x5j7 <m-vxy55d} Each artifact group in the right-pane module detail is initially expanded and can be independently collapsed or expanded without changing the selected module or current tree selection.
* {#s-de4sck <m-b40d23} In the Modules tab, each specification appears beneath its ordered Markdown heading ancestry from its source specification file; a specification with no headings appears directly beneath the module.
* {#s-f1d799 <m-d231e2} Every module displayed in a generated tree has its saved short name; the tree never substitutes a deterministic module identifier when a saved name is absent.
* {#s-f3f0nv <m-p64n2g,m-z2mod1} The Modules tab presents each current module as an expandable row; activating its row toggles its specification list.
* {#s-f9m3q2 <m-km8x1y} Selecting a heading or specification from an expanded Specs category in the left-pane module hierarchy preserves the expanded Specs category and its expanded heading ancestors.
* {#s-g8cw6n <m-4hyyw8} Clicking a heading's source-navigation label in the left-pane Specs hierarchy expands that heading's children and its heading ancestors while navigating the right pane; clicking an already-expanded heading label leaves it expanded.
* {#s-gafito <m-p64n2g} If a displayed artifact tag belongs to more than one module, its rounded background shows the associated module colors in equal-width segments and its text contrast uses the arithmetic mean of those colors' RGB components.
* {#s-gq2i9j <m-n8jbfb} Selecting a module shows its member specification statements and implementation files; it does not change the current artifact tabs or project files.
* {#s-gzi0o2 <m-p64n2g} A specification selected from a module row is visibly highlighted as the current specification in the module list.
* {#s-hb9lk5 <m-p64n2g} Selecting the already-current specification again from any tree location leaves the current view and browser history unchanged.
* {#s-hjhnid <m-2qpkst} All non-tag navigation anchors in the left-pane module hierarchy use the same font family, font size, line height, color, and text decoration.
* {#s-j6a7zd <m-b40d23} Distinct heading paths remain separate even when their final heading text is equal.
* {#s-k78wur <m-n8jbfb} The tree displays a textual module label alongside each module's color, so module identity is not conveyed by color alone.
* {#s-k7v3n9 <m-vxy55d} The module detail in the right pane groups the module's specification, test-unit, and implementation-group artifacts under collapsible `Specs`, `Tests`, and `Code` groups.
* {#s-kwgrcr <m-n8jbfb} The left pane's first tab is `Modules`; it appears before the existing artifact tabs.
* {#s-l8m4q2 <m-vxy55d} The expanded module entry in the left pane groups the module's specification, test-unit, and implementation-group artifacts under collapsible `Specs`, `Tests`, and `Code` groups.
* {#s-lejmom <m-vxy55d} The `Code` group groups every assigned persistent `#im-` implementation-group tag by its source file; the file name links to the full file and each tag links to its implementation snippet.
* {#s-m9y3o3 <m-ebj7z0} When the user's module-navigation preference is Modules, selecting a specification from the module view displays that specification in the right pane and keeps the Modules tab active.
* {#s-mm6mno <m-vxy55d} The `Specs` group lists every assigned specification statement under its Markdown heading ancestry; headings link to the corresponding heading in the source file, and each `#s-` tag links to that statement's snippet.
* {#s-nhjd7w <m-n8jbfb} Selecting a proposed statement, file, or module retains ordinary tree navigation to its underlying tag, source file, or specification.
* {#s-qt3jkb <m-itacmk} A `#ut-` unit test is colored with its one module's color, while a `#it-` integration test spanning modules shows the colors of every module it links; an unresolved legacy `#t-` test is labeled as unclassified and is not shown as unit-test evidence.
* {#s-qwagh7 <m-vxy55d} The `Tests` group groups every assigned `#ut-` or `#it-` test-unit tag by its test file; the file name links to the full test file and each tag links to its test-unit snippet.
* {#s-sfmfsp <m-n8jbfb} Selecting a recommendation shows its evidence.
* {#s-v96kym <m-itacmk} Every test-unit tag displayed in the tree shows a visible `Unit`, `Integration`, or `Unclassified` label based on its `#ut-`, `#it-`, or unresolved legacy `#t-` identity; the label is not conveyed by color alone.
* {#s-vz6gje <m-k6hmk6} The module detail view groups specification statements first by source file and then by each statement's ordered Markdown heading ancestry; statements without headings appear directly beneath their file.
* {#s-z172jj <m-n8jbfb} A split preview colors each resulting module with a pair consisting of the original module color and a distinct result color; all resulting groups retain the shared original color.
* {#s-zamzro <arch} A test-unit tag receives module colors only from implementation groups that name that exact test-unit id; a test file's module memberships do not propagate to every test unit in that file.


{#s-agwj07 <m-cef4cf} The Modules tab lists modules from the accepted directory-root module map; when no accepted map exists, it explains that modules are not configured and directs the user to `concord propose-modules --prompt`.
* {#s-qz7m34 <arch} Rerendering the module list while an artifact tab has focus restores keyboard focus to that same tab without scrolling the left pane.
* {#s-7vczkx <arch} Rerendering the module list while a module button has focus restores keyboard focus to that same module button without scrolling the left pane.





{#s-wxvbg6 <m-cef4cf} The Suggested changes tab displays current model-assisted module proposals and their remediation.
{#s-ykfg0k <m-cef4cf} Every module name displayed in the tree comes from the module's stable name in the accepted module map.

* {#s-b3b298 <m-21003a} The Modules tab displays a nested module beneath its containing module and labels it as private; each module row and detail view lists only files and artifacts owned by that module, excluding all nested child roots.
* {#s-f4p7w2 <m-7n4k2p} After a successful `concord modules rename`, the tree's module tabs, hierarchy labels, and module detail headings display the new accepted name while continuing to identify the module by its unchanged durable id.




