# Test Owner Analysis

Statement ids: complete

* {#s-85c4a1 <arch} `faOwnership(vaTestParsed, asPathSpec)` returns `{vsPathNoOwner, vaUnresolved, vaRemovable}`; the first field lists non-full test files without a file-level owner, and the remaining fields contain unresolved and removable test-owner records.
* {#s-14d9bc <arch} `faOwnershipScoped(aOwnership, asPathScope)` returns the same three fields filtered to `asPathScope`, with `null` including all paths.
* {#s-s7wgz7 <arch,m-154s6w} A test file's derived owners are the specs holding statements proved by test calls overlapping resolving `@proves` regions. Its explicit owner lines remain valid for files without proof-derived owners; when proof regions derive every test's owners, file-level owner lines do not change them and are reported as removable. 
* {#s-n7deu7 <arch} A test file whose test calls all have proof-derived owners is never reported as having no owner line, and each of its owner lines is reported as removable.
