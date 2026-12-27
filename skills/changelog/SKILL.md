---
name: changelog
description: "Game Studio · 仅用于游戏开发。Compatibility alias for explicit $changelog requests. Old name of $write-changelog. Prints one line, then runs $write-changelog."
---

**Usage** `$changelog [version|sprint-number]`

Read @@CODEX_HOME@@/game-studio/GLOBAL.md for the global workflow. Run from the current game directory, never the shared installation. Resolve references/ beside this skill. No project setup is needed for reading, planning or a browser prototype. Before the first authorized settings write run `node @@CODEX_HOME@@/game-studio/studio.mjs init`. For engine setup append the engine id. Use local .studio/stack.md for engine settings. Leave the project's AGENTS.md intact.

Use this workflow only when requested. Confirm consequential actions within the scope of the request.

# $changelog — old name of $write-changelog

Several AI tools keep `$changelog` for a command of their own, so this skill is now
`$write-changelog`.

1. Print this line exactly, as the first line of your reply:

   $changelog is now $write-changelog. Running $write-changelog.

2. Run the `write-changelog` skill with the linked SKILL.md instructions, passing these arguments unchanged
   (none, if this is empty): the request text after the skill name

Do nothing else here: `$write-changelog` does the work.
