// Read-only advisory hooks. Do not log inputs or execute project commands.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname,'../..');
const input = JSON.parse(fs.readFileSync(0,'utf8').replace(/^\uFEFF/,''));
const event = input.hook_event_name;
const hints = [];
if (event==='SessionStart') {
  const has = p => fs.existsSync(path.join(root,p));
  if(has('production/session-state/active.md')) hints.push('Review production/session-state/active.md before resuming game work.');
  if(has('design/game-brief.md')) hints.push('An existing brief is available in design/game-brief.md.');
  if(has('prototypes')) hints.push('Check existing prototypes before creating a new one.');
  if(!hints.length) hints.push('Game Studio is available. Use $start for onboarding or $prototype for a specific game.');
}
if(event==='PostToolUse'&&input.tool_name==='apply_patch'){
  const patch = input.tool_input?.command || '';
  const files = new Set([...patch.matchAll(/^\*\*\* (?:Update File|Add File|Move to): (.+)$/gm)].map(m=>m[1].trim()));
  for(const file of files){
    if(!/\.json$/i.test(file))continue;
    try{
      const actual=fs.realpathSync(path.resolve(input.cwd||root,file));
      const rel=path.relative(fs.realpathSync(root),actual);
      if(rel.startsWith('..')||path.isAbsolute(rel)||! /^(?:assets|src|data|prototypes|Assets|Content|tests)[\\/]/.test(rel))continue;
      const stat=fs.statSync(actual);
      if(!stat.isFile()||stat.size>2*1024*1024)continue;
      try{JSON.parse(fs.readFileSync(actual,'utf8').replace(/^\uFEFF/,''));}
      catch{hints.push('Check JSON syntax in '+rel+' before handoff.');}
    }catch{/* A moved or removed file needs no check here. */}
  }
}
if(hints.length) process.stdout.write(JSON.stringify({hookSpecificOutput:{hookEventName:event,additionalContext:hints.join(' ')}}));

