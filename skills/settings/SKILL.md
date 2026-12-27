---
name: settings
description: "Game Studio · 仅用于游戏开发。Compatibility alias for explicit $settings requests. Old name of $project-settings. Prints one line, then runs $project-settings."
---

**Usage** `$settings [key | key=value | --local key=value]`

Read @@CODEX_HOME@@/game-studio/GLOBAL.md for the global workflow. Run from the current game directory, never the shared installation. Resolve references/ beside this skill. No project setup is needed for reading, planning or a browser prototype. Before the first authorized settings write run `node @@CODEX_HOME@@/game-studio/studio.mjs init`. For engine setup append the engine id. Use local .studio/stack.md for engine settings. Leave the project's AGENTS.md intact.

Use this workflow only when requested. Confirm consequential actions within the scope of the request.

# $settings — old name of $project-settings

Several AI tools keep `$settings` for a command of their own, so this skill is now
`$project-settings`.

1. Print this line exactly, as the first line of your reply:

   $settings is now $project-settings. Running $project-settings.

2. Run the `project-settings` skill with the linked SKILL.md instructions, passing these arguments unchanged
   (none, if this is empty): the request text after the skill name

Do nothing else here: `$project-settings` does the work.
