# Sidecar overlays for files without Concord comments

**Relevant since: 2026-11-09.**

For an artifact that cannot carry Concord comments, place a `.concord` sidecar next to it. The sidecar describes virtual Concord directive lines; Concord applies them to an in-memory view and never changes the artifact.

For `assets/picture.json`, use `assets/picture.json.concord`:

```diff
--- a/assets/picture.json
+++ b/assets/picture.json
@@ -0,0 +1,2 @@
+@implements s-xxxxxx@hhhhhhh
+@tested-by test/picture.test.js
```

The `@@ -0,0 +1,2 @@` hunk inserts the two directives before the target's first line. Later hunks can insert `@implements` groups at source locations to associate individual regions. Concord maps virtual lines back to the original file so reports and snippets use the artifact's real line numbers.

Existing sidecars that contain one directive per line remain valid. Concord normalizes such a list to a synthetic insertion diff at the top of the target. This preserves the old file-wide meaning and does not rewrite the sidecar.

## Migration steps

1. Keep legacy directive-list sidecars as they are, or convert them to the top-of-file diff shown above.
2. To identify specific code regions, add insertion hunks at their boundaries. `@implements`, `@tested-by`, and `@checks` use the same indentation grouping rules as inline comments; only an initial contiguous group inserted at the top is file-wide.
3. Keep `@follows` references as supported guidance links; they are not region-scope markers.
4. Run `concord remap`, then `concord diagnostics` and `concord validate`. Review the reported target and sidecar line locations.
5. Commit the sidecar with its artifact using the project's ordinary gated commit.

An eligible sidecar targets an existing regular non-test file under `read_directories` that no configured language reader recognizes as an implementation file. Sidecar directives remain limited to implementation artifacts; test proof links stay in test files.

The normative rules at the time were in `spec-map-line-types.md` and `spec-map.md`; those files were retired when the contracts moved to responsibility-named specifications. For the current sidecar and relationship-index contracts, see [artifact parsing](../specs/artifact-parsing.md), [project source reading](../specs/project-source-reading.md), and [relationship indexing](../specs/relationship-index.md), and follow the [2026-12-13 migration guide](migration-20261213.md). Projects adopted before November 23, 2026 should also read the [dated migration guide](migration-20261123.md).
