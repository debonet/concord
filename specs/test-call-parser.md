# Test call parser

Statement ids: complete

## Purpose

Identify test-framework calls and their source spans in language-masked JavaScript and TypeScript source.

## API

* {#s-8t1m6p <arch} `fvaCallForRe(aSource, re, bWrapper)` returns an array of non-null call records `{sKind, sName, sBody, nStart, nEnd, nLine}`; offsets refer to the original source and `nLine` is zero-based.
* {#s-9c3m7v <arch} `sBody` is the original-source slice `sText.slice(nStart,nEnd)`; `nStart` is inclusive and `nEnd` exclusive, immediately after the matching closing delimiter or at source length when no closing delimiter is found.
* {#s-b3n5w9 <arch} A call record has `sKind:"describe"` only when the matched call name is `describe`; every other matched test call has `sKind:"test"`.
* {#s-0nmcwv <arch} A call to an
  undeclared identifier is never a test call, whatever it calls, and a
  wrapper line binds only the file it sits in.
* {#s-q6d2h7 <arch} `sName` is the concatenation of adjacent string and template literals immediately following the opening parenthesis, or the empty string when no such literal follows; when `bWrapper` is true, a wrapper match with no name is omitted.
* {#s-k4m9p2 <arch} Call matching uses the language-masked source to find the matching close of nested call groups, so delimiters inside strings and template literals do not change the call span; literal names are read from the original source.

## Dependencies

* `specs/language-readers.md` supplies language-masked source while preserving offsets with the original text.
* `specs/source-text-utilities.md` defines source-offset and comment-span utilities used by source readers.
