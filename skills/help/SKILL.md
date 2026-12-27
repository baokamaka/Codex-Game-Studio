---
name: help
description: "Game Studio · 仅用于游戏开发。Compatibility alias for explicit $help requests. Old name of $next-step. Prints one line, then runs $next-step."
---

**Usage** `$help [optional: what you just finished, e.g. 'finished design-review' or 'stuck on ADRs']`

Read @@CODEX_HOME@@/game-studio/GLOBAL.md for the global workflow. Run from the current game directory, never the shared installation. Resolve references/ beside this skill. No project setup is needed for reading, planning or a browser prototype. Before the first authorized settings write run `node @@CODEX_HOME@@/game-studio/studio.mjs init`. For engine setup append the engine id. Use local .studio/stack.md for engine settings. Leave the project's AGENTS.md intact.

Use this workflow only when requested. Confirm consequential actions within the scope of the request.

# $help — old name of $next-step

Most AI tools keep `$help` for a command of their own, so this skill is now
`$next-step`.

1. Print this line exactly, as the first line of your reply:

   $help is now $next-step. Running $next-step.

2. Run the `next-step` skill with the linked SKILL.md instructions, passing these arguments unchanged
   (none, if this is empty): the request text after the skill name

Do nothing else here: `$next-step` does the work.
