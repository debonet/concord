{#m-py6cv1} That build fails before starting pytest because it tries to load Jest. With Jest available for a diagnostic run, it still couldn’t match a documented Python test ID to its declaration, even in a one-test project. The coverage gate and module map are still pending.

{#m-pycov1} USER: "If the tests fail, concord should still report coverage info."
