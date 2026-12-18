# Move tagged content between files

{#m-mv2b7q} Add `concord move` for directly moving tagged content between files in batches.

Use Concord’s specs-before-code process. First update the specifications to define the command, its syntax, span selection, behavior, and errors. Then run `bin/concord remap` and `bin/concord validate`. Implement from those specifications, add tests, update command dispatch and documentation, then run the full test suite and `bin/concord validate`.

## Command syntax

Accept one or more groups of this form:

    concord move <tag> [<tag> ...] <destination-file>

For example:

    concord move #s-123 #p-456 foo.md #im-345 #im-789 bar.js

This moves `#s-123` and `#p-456` to `foo.md`, and `#im-345` and `#im-789` to `bar.js`.

A destination filename ends its group. The next tag starts another group. Require at least one tag per group and at least one complete group. Print usage and exit 2 for malformed arguments.

## Behavior

- Resolve each tag using Concord’s parsed project index.
- Move the tag and its complete associated payload byte-for-byte. Use the parsed span rules for that tag type; do not reconstruct or rewrite its content.
- Preserve IDs, roots, flags, indentation where meaningful, and all immutable statement and motive text.
- Apply all requested moves in one invocation.
- Create destination directories when needed. Append moved content to existing files with appropriate line separation.
- Do not modify links, imports, code, tests, or other references. The caller can repair those in a later pass.
- Do not require a preview, confirmation, or approval step. Git is the undo mechanism.
- Make the operation deterministic. If any argument, tag, span, source file, or destination is invalid or ambiguous, report the problem and make no changes.
- Detect duplicate tags, conflicting moves, moves to the same source file, and destinations that would cause invalid or ambiguous output. Report these clearly and make no changes.
- Preserve `.concord` sidecar semantics. Moving a tag represented through a sidecar must update the sidecar safely or fail without changing files; never edit the underlying target just to move a directive.
- After applying the batch, report each tag’s original and destination file and location.

## Tests

Cover:

- Multiple tags moved to one destination and multiple destination groups.
- Exact payload preservation for specification statements, pointers, implementation groups, and test groups.
- Existing and newly created destination files.
- Duplicate tags, missing tags, malformed groups, ambiguous spans, invalid paths, and same-file moves.
- Atomic failure: if one requested move fails, none of the batch is applied.
- IDs, roots, integrity hashes, and source locations after moving.
- Sidecar moves and failure cases.

Keep the implementation focused on tag lookup, span extraction, batch validation, and atomic file updates. Reuse Concord’s existing parser and index; do not build a second parser.
