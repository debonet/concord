# Modules in the Concord tree

Statement ids: complete

## Module model

* {#s-kwgrcr <m-n8jbfb@dc1278b} The left pane's first tab is `Modules`; it appears before the existing artifact tabs.
* {#s-m9y3o3 <m-ebj7z0@ac380c6} When the user's module-navigation preference is Modules, selecting a specification from the module view displays that specification in the right pane and keeps the Modules tab active.
* {#s-9b815b <m-ebj7z0@ac380c6} When the user's module-navigation preference is Specs, selecting a specification displays it in the right pane and keeps the Specs tab active.
* {#s-af9xzw <m-ebj7z0@ac380c6} The user's module-navigation preference changes only when the user selects the Modules or Specs tab directly; selecting a specification does not change that preference, and browser history restores the tab that was active for each selection.
* {#s-y33kl5 <m-ebj7z0@ac380c6} The Modules tab lists each inferred module and, beneath it, every specification statement assigned to that module.
* {#s-l53jq1 <m-n8jbfb@dc1278b} A module is a connected component of the current implementation graph: implementation groups connect their source file to the statements they implement, and statically resolved local code dependencies connect source files.
* {#s-rovmjx <m-n8jbfb@dc1278b} All implementation groups in one source file belong to the same module, so a source file cannot appear in two modules.
* {#s-t1x8ia <m-gn0n1u@ea012ad} A specification, source-code, or test file contains artifacts assigned to at most one inferred module; a module may contain any number of files.
* {#s-f71p33 <arch,m-gn0n1u@ea012ad} A test file's module assignment is determined by the modules of the specification statements its `@proves` groups name; an integration test may exercise code from other modules, but a test file may not prove statements assigned to more than one module.
* {#s-bhsava <m-gn0n1u@ea012ad} A specification file whose statements are assigned to multiple modules is not module-pure and must be split into files so each resulting file contains statements assigned to one module; statement text, ids, roots, and heading ancestry are preserved.
* {#s-q4dezf <arch,m-gn0n1u@ea012ad} A test file whose proof groups name statements assigned to multiple modules is not module-pure and must be split into files so each resulting file proves statements assigned to one module; test-unit identities, test behavior, and proof relationships are preserved.
* {#s-dn5cvy <m-n8jbfb@dc1278b} A specification statement with no implementation path belongs to an `Unassigned` group rather than disappearing from the Modules tab.
* {#s-zdhie5 <m-75f660@d6698cc} Each inferred module's anchor is its lexicographically smallest persistent implementation-group id, and its deterministic module identifier is derived from that anchor; specification ids, specification text, other group membership, and source paths do not contribute to the identifier.
* {#s-4lyrs9 <m-75f660@d6698cc} Changing, adding, or removing specification statements, or adding or removing non-anchor implementation groups, leaves a module's identifier, saved name, and base color unchanged while its anchor implementation group remains in that module.
* {#s-uoexoy <m-75f660@d6698cc} When module inference changes, a current module retains the name associated with its anchor implementation group; a newly formed module whose anchor has no saved name appears unnamed, and names for anchors no longer present in a current module remain stored without being reassigned.
* {#s-q509ol <m-n8jbfb@dc1278b} A module displays its saved short name when one exists and otherwise displays its deterministic identifier.
* {#s-j8llok <m-n8jbfb@dc1278b} The tree renders each current module with a deterministic base color.
* {#s-k78wur <m-n8jbfb@dc1278b} The tree displays a textual module label alongside each module's color, so module identity is not conveyed by color alone.
* {#s-gq2i9j <m-n8jbfb@dc1278b} Selecting a module shows its member specification statements and implementation files; it does not change the current artifact tabs or project files.
* {#s-lbkj7p <m-p64n2g@7bbdbdc} The Modules tab presents each inferred module as an expandable row; activating its row toggles its specification list.
* {#s-9d551b <m-p64n2g@7bbdbdc} At most one module row is expanded at a time.
* {#s-0adtt0 <m-p64n2g@7bbdbdc} Module specification lists roll down when opened and roll up when closed, while keeping the activated module row at the same viewport position whenever possible; reduced-motion preferences disable the animation.
* {#s-gzi0o2 <m-p64n2g@7bbdbdc} A specification selected from a module row is visibly highlighted as the current specification in the module list.
* {#s-hb9lk5 <m-p64n2g@7bbdbdc} Selecting the already-current specification again from any tree location leaves the current view and browser history unchanged.
* {#s-128xqn <m-p64n2g@7bbdbdc} Every tree tag for a specification, implementation region or file, test unit or file, and other artifact assigned to a module uses that module's background color in a rounded rectangle; a dark background whose RGB component sum is less than 381 uses white text, and a light background uses black text.
* {#s-gafito <m-p64n2g@7bbdbdc} If a displayed artifact tag belongs to more than one module, its rounded background shows the associated module colors in equal-width segments and its text contrast uses the arithmetic mean of those colors' RGB components.
* {#s-v96kym <m-itacmk@d52f8ab} Every test-unit tag displayed in the tree shows a visible `Unit`, `Integration`, or `Unclassified` label based on its `#ut-`, `#it-`, or unresolved legacy `#t-` identity; the label is not conveyed by color alone.
* {#s-qt3jkb <m-itacmk@d52f8ab} A `#ut-` unit test is colored with its one module's color, while a `#it-` integration test spanning modules shows the colors of every module it links; an unresolved legacy `#t-` test is labeled as unclassified and is not shown as unit-test evidence.
* {#s-zamzro <arch} A test-unit tag receives module colors only from implementation groups that name that exact test-unit id; a test file's module memberships do not propagate to every test unit in that file.
* {#s-de4sck <m-b40d23@2ecfe5c} In the Modules tab, each specification appears beneath its ordered Markdown heading ancestry from its source specification file; a specification with no headings appears directly beneath the module.
* {#s-3fqjqa <m-b40d23@2ecfe5c} Within one module, heading groups with the same ordered sequence of heading text are shared across specification files, and the specifications from each matching path appear beneath that shared heading hierarchy.
* {#s-j6a7zd <m-b40d23@2ecfe5c} Distinct heading paths remain separate even when their final heading text is equal.
* {#s-vz6gje <m-k6hmk6@153e5ca} The module detail view groups specification statements first by source file and then by each statement's ordered Markdown heading ancestry; statements without headings appear directly beneath their file.
* {#s-4gldmr <m-k6hmk6@153e5ca} Each source-file entry in the module detail view links to the full file, each heading entry links to that heading in the file, and each specification tag links to its specification snippet.
* {#s-l8m4q2 <m-vxy55d@1ebc4bb} The expanded module entry in the left pane groups the module's specification, test-unit, and implementation-group artifacts under collapsible `Specs`, `Tests`, and `Code` groups.
* {#s-k7v3n9 <m-vxy55d@1ebc4bb} The module detail in the right pane groups the module's specification, test-unit, and implementation-group artifacts under collapsible `Specs`, `Tests`, and `Code` groups.
* {#s-mm6mno <m-vxy55d@1ebc4bb} The `Specs` group lists every assigned specification statement under its Markdown heading ancestry; headings link to the corresponding heading in the source file, and each `#s-` tag links to that statement's snippet.
* {#s-qwagh7 <m-vxy55d@1ebc4bb} The `Tests` group groups every assigned `#ut-` or `#it-` test-unit tag by its test file; the file name links to the full test file and each tag links to its test-unit snippet.
* {#s-lejmom <m-vxy55d@1ebc4bb} The `Code` group groups every assigned persistent `#im-` implementation-group tag by its source file; the file name links to the full file and each tag links to its implementation snippet.
* {#s-p4c6w8 <m-vxy55d@1ebc4bb} Each artifact group in an expanded left-pane module entry is initially expanded and can be independently collapsed or expanded without changing the selected module or current tree selection.
* {#s-d2x5j7 <m-vxy55d@1ebc4bb} Each artifact group in the right-pane module detail is initially expanded and can be independently collapsed or expanded without changing the selected module or current tree selection.
* {#s-atjqwb <m-vxy55d@1ebc4bb} In the right-pane module detail, specification, test-unit, and implementation-group tags use a compact responsive multi-column layout; file and heading navigation remains available.
## Suggested changes

* {#s-jgwtzn <m-n8jbfb@dc1278b} The tree shows a `Suggested changes` tab after `Modules` only when `.concord/modularization-report.json` exists, is valid, and describes the current graph fingerprint.
* {#s-uohuko <m-n8jbfb@dc1278b} The Suggested changes tab lists the current open modularization recommendations from the report, with their kinds and affected modules.
* {#s-sfmfsp <m-n8jbfb@dc1278b} Selecting a recommendation shows its evidence.
* {#s-b9q4gi <m-n8jbfb@dc1278b} Selecting a recommendation previews the proposed module membership in the tree without applying the recommendation or changing the current module assignments.
* {#s-z172jj <m-n8jbfb@dc1278b} A split preview colors each resulting module with a pair consisting of the original module color and a distinct result color; all resulting groups retain the shared original color.
* {#s-0nmc5q <m-n8jbfb@dc1278b} A merge preview colors the merged module with a pair containing the base colors of all source modules being merged.
* {#s-bsatl8 <m-n8jbfb@dc1278b} Proposed membership is distinguished from current membership by a visible `Proposed` label and by the paired color treatment; the distinction does not rely on color alone.
* {#s-nhjd7w <m-n8jbfb@dc1278b} Selecting a proposed statement, file, or module retains ordinary tree navigation to its underlying tag, source file, or specification.
* {#s-f3680t <m-n8jbfb@dc1278b} If the report is missing, malformed, or has a graph fingerprint that differs from the current graph, the tree omits `Suggested changes` and explains that `concord modularize` must refresh the report.
