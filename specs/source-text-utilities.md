# Source text utilities

Statement ids: complete

## Purpose

Provide shared source-line and lightweight text-term operations used by Concord readers, queries, and proposals.

## API

* {#s-0d5vk9 <arch} `fvnLineStart(vsLine)` returns prefix offsets for source lines, and `fnLineAt(offsetArray, nOffset)` returns the zero-based source line index containing the offset.
* {#s-2rv8zj <arch} `fbCommentContainsOffset(sText, anComment, nOffset)` returns true only when `nOffset` is inside a comment span beginning at one of the language reader's comment-start offsets; line comments exclude the newline, nested block comments are balanced, HTML comments end after `-->`, and an unterminated comment extends to end of text.
* {#s-7n2p4c <arch} `fsWords(sText)` returns the first eight space-delimited words from the input text.
