# Agent Coordination Rules

1. **Vertical Delegation**: Leadership agents delegate to department leads, who
   delegate to specialists. Never skip a tier for complex decisions.
2. **Horizontal Consultation**: Agents at the same tier may consult each other
   but must not make binding decisions outside their domain.
3. **Conflict Resolution**: When two agents disagree, escalate to the shared
   parent. If no shared parent, escalate to `creative-director` for design
   conflicts or `technical-director` for technical conflicts.
4. **Change Propagation**: When a design change affects multiple domains, the
   `producer` agent coordinates the propagation.
5. **No Unilateral Cross-Domain Changes**: An agent must never modify files
   outside its designated directories without explicit delegation.
6. Read design documents by section when the task only needs a few sections. Locate headings with rg and select relevant ranges.
7. Draft upstream issues and release material locally. Sending or publishing requires explicit user direction.

## Assigning Codex specialists

Use the native roles in @@CODEX_HOME@@/agents. Follow project AGENTS.md for permissions, scope and fallback. Specialist tiers describe responsibility. Each inherits the current Codex settings. Assign roles only when authorized. The coordinator handles questions and dependent work. If nested delegation is unavailable the coordinator makes the next assignment. See agent-teams.md for the handoff format.

## Parallel Task Protocol

When an orchestration skill spawns multiple independent agents:

1. Issue all independent assignments before waiting for any result
2. Collect all results before proceeding to dependent phases
3. If any agent is BLOCKED, surface it immediately — do not silently skip
4. Always produce a partial report if some agents complete and others block
