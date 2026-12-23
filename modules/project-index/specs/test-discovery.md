# Test Discovery

Statement ids: complete

* {#s-3oxidy <arch,m-yy30zw} **Test files by suite.** In an adopting project a test
  file is a file that the reading of its language counts as one, under a
  directory of one of the project's declared suites; this replaces the
  `.test.js` file names and the three directories of Test files, and
  `--cross-suite` counts the project's declared suites in place of AIOS's
  three.
* {#s-te9wza <arch} **Test files.** A test file is one the configured language
  reading recognizes under a configured test directory, or one explicitly
  listed by the project in `test_files` (`specs/concord-process.md`, The
  settings file).
  {#s-8xr9d5 <arch} In that file a call to the declared identifier whose first
  argument is a string literal, or string literals joined by `+`, is a
  `test` call wherever this spec reads one: that argument is its name, it
  is owned and linked as a `test` is, and an owner line directly
  above it sits above a test. 

