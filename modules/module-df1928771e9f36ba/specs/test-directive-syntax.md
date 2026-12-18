# Test proof directive syntax

Statement ids: complete

## Purpose

Provide the comment-line forms used to recognize proof and guard directives in test source.

## API

* {#s-vz10aq <arch} `aFormLink` is `{reText:/^\s*@proves/, reLine:/^\s*\/\/ @proves +([a-z]-[a-z0-9]{6})(?:@([0-9a-f]{7}))?\s*$/, reLoose:/@proves\s+([a-z]-[a-z0-9]*)@?(\S*)/, bGuard:false}`.
* {#s-8pgxax <arch} `aFormGuard` provides the text, line, and loose patterns for `@guards` and sets `bGuard:true`.

## Dependencies

* `specs/artifact-markers.md` defines the directive relationships and their target identities.
