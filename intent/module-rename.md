{#m-7n4k2p} USER: Add a supported command to rename an accepted module’s display name, for example:

    concord modules rename <module-id> <new-name>

A rename changes only the display name. Preserve the durable module ID, directory root, ownership, and all artifact identities and contents. Update the tree viewer and other user-facing module displays to show the new name. Add tests and document the command. The command must validate the module ID and new name, update the accepted module map atomically, and report clear errors without changing anything on failure.
