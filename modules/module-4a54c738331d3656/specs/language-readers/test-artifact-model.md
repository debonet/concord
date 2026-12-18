# artifact model

Statement ids: complete

{#s-pjx54j <arch} **Declared test wrappers.** A test file may declare a
  function as a test wrapper with a wrapper line: a `//` line comment
  whose whole text, after optional leading whitespace, is `@test-wrapper`,
  one or more spaces and a JavaScript identifier, and nothing after but
  trailing whitespace.
  {#s-b01rqk <arch} A wrapper line is recognized only in the test file's header,
  where a file-level owner line may sit.
  {#s-0abyvp <arch} Every other file there, a helper module or a fixture, is no
  test file: the command reads no owner, link or wrapper line in it,
  counts none of its calls as tests, and names it in no list.
* 
