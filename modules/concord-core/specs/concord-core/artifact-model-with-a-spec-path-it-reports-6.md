# With a spec path it reports (6), (7), (10) and (12) for that

Statement ids: complete


* {#s-b8vvpd} With a spec path it reports (6), (7), (10) and (12) for that
  spec, (8) and (11) over that spec's test files, and (9) for links
  naming that spec's statements wherever they sit. It exits non-zero
  when (6) holds an entry for that spec, (8) an entry in one of its test
  files, or (9) any entry, and, for a complete spec only, when (7) or
  (10) holds any entry, except that a (7) entry for a statement marked
  `not-yet-implemented` does not change the exit code; (11), (12), and (7) of a spec that is not
  complete, never change the exit code. So a placeholder is reported
  and fails a run only through a complete spec's completeness failures.
  