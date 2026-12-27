// Local bridge for the studio's Bash helpers. No shell evaluation of arguments.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
// Resolve installed resources separately from the caller's game directory.
const root = path.dirname(fileURLToPath(import.meta.url));
const codex = path.dirname(root);
const project = fs.realpathSync(process.cwd());
const manifest = JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
const norm = s => s.replaceAll('\\','/');
const inside = (a,b) => { const rel=path.relative(a,b); return !path.isAbsolute(rel) && rel!=='..' && !rel.startsWith('..'+path.sep); };
function projectFile(name) {
  const out=path.resolve(project,name);
  if (!inside(project,out)) throw Error('Path outside the game project');
  let part=project;
  for(const item of path.relative(project,out).split(path.sep)){
    part=path.join(part,item);
    const stat=fs.lstatSync(part,{throwIfNoEntry:false});
    if(stat?.isSymbolicLink())throw Error('Refusing to initialize through a linked path: '+part);
  }
  return out;
}
function init(engine) {
  const files=['project.yaml','.studio/stack.md','.studio/docs/technical-preferences.md'];
  if(engine){
    if(!['godot','unity','unreal','web'].includes(engine))throw Error('Expected godot, unity, unreal or web');
    const dir='docs/engine-reference/'+engine;
    for(const name of fs.readdirSync(path.join(root,'seed',dir),{recursive:true})){
      const p=path.join(dir,name);
      if(fs.statSync(path.join(root,'seed',p)).isFile())files.push(p);
    }
  }
  const dests=files.map(projectFile);
  if(fs.existsSync(dests[0])&&!/^# CCGS project configuration|^framework:\s*(?:#.*)?\r?\n\s+version:/m.test(fs.readFileSync(dests[0],'utf8')))throw Error('Existing project.yaml belongs to another tool. Leave it intact. Choose a game subfolder for studio settings.');
  files.forEach((file,i)=>{
    const dest=dests[i];
    if(fs.existsSync(dest)){ console.log('kept',file); return; }
    fs.mkdirSync(path.dirname(dest),{recursive:true});
    fs.copyFileSync(path.join(root,'seed',file),dest,fs.constants.COPYFILE_EXCL);
    console.log('created',file);
  });
}

const win = process.platform === 'win32';
const run = (bin, args, options={}) => spawnSync(bin, args, {encoding:'utf8', windowsHide:true, ...options});
const [cmd='doctor', ...args] = process.argv.slice(2);
const dirs = process.env.PATH.split(path.delimiter);
const findExe = name => dirs.filter(d => d && !/\\Microsoft\\WindowsApps$/i.test(d)).map(d=>path.join(d,name)).find(fs.existsSync);
const git = findExe(win ? 'git.exe' : 'git');
const bash = win ? [git && path.resolve(path.dirname(git),'../bin/bash.exe'),path.join(process.env.ProgramFiles || 'C:/Program Files','Git/bin/bash.exe'),findExe('bash.exe')].find(p=>p && fs.existsSync(p)) : 'bash';
if (!bash) throw Error('Install Git for Windows with Git Bash.');
function python() {
  if (!win) return findExe('python3') || findExe('python');
  const paths = dirs.map(d=>d.match(/^(.*\\dependencies)\\/i)?.[1]).filter(Boolean);
  const bundled = paths.map(d=>path.join(d,'python/python.exe')).find(fs.existsSync);
  const found = bundled || findExe('python.exe') || findExe('python3.exe');
  if (found) return found;
  const loc = run('powershell.exe',['-NoProfile','-NonInteractive','-Command','(Get-AppxPackage OpenAI.CodexPrimaryRuntime* | Sort-Object Version -Descending | Select-Object -First 1).InstallLocation']).stdout?.trim();
  if (loc) return path.join(loc,'dependencies/python/python.exe');
}
const py=python();
const env={...process.env, STUDIO_HOME:norm(root), STUDIO_ROOT:norm(project), STUDIO_SKILLS:norm(path.join(codex,'skills')), PYTHONUTF8:'1', PYTHONIOENCODING:'utf-8', BASH_ENV:'', ENV:''};
if (py) env.PATH=path.dirname(py)+path.delimiter+process.env.PATH;
const sh=(script,argv=[],options={})=>run(bash,['--noprofile','--norc',script,...argv],{env,...options});
const scriptFor=name=>norm(path.join(root,name==='yaml-helper'?'.studio/hooks/yaml-helper.sh':'.studio/scripts/'+name+'.sh'));
const resolve=p=>p.startsWith('.agents/skills/')?path.join(codex,'skills',p.slice(15)):p.startsWith('.codex/agents/')?path.join(codex,'agents',p.slice(14)):path.join(root,p);
const read=p=>fs.readFileSync(resolve(p),'utf8');
const list=p=>p==='.agents/skills'?manifest.skills:p==='.codex/agents'?manifest.roles.map(n=>n+'.toml'):fs.readdirSync(resolve(p)).sort();
if(inside(codex,project) && !['list','doctor'].includes(cmd))throw Error('Run from your game project, outside the Codex install.');
if(cmd==='init'){init(args[0]);process.exit(0);}

if(cmd==='doctor'){
  console.log('Game project',project);
  let failed=false;
  function check(ok,label,detail=''){
    console.log((ok?'OK   ':'FAIL ')+label+' '+detail);
    if(!ok) failed=true;
  }
  check(!!git,'Git',git||'missing');
  check(run(bash,['--version']).status===0,'Bash',bash);
  check(!!py&&run(py,['-c','import sys; assert sys.version_info.major==3']).status===0,'Python',py||'missing');
  const agents=list('.codex/agents').filter(n=>n.endsWith('.toml'));
  const skills=list('.agents/skills').filter(n=>fs.existsSync(resolve('.agents/skills/'+n+'/SKILL.md')));
  check(agents.length>=49&&agents.every(n=>{
    const t=read('.codex/agents/'+n);
    return t.startsWith('name = "'+n.slice(0,-5)+'"')&&t.includes('developer_instructions = ')&&t.includes('description = ');
  }),'role files',agents.length);
  check(skills.length===manifest.skills.length&&skills.every(n=>read('.agents/skills/'+n+'/SKILL.md').replaceAll('\r','').startsWith('---\nname: '+n+'\ndescription: ')),'skill files',skills.length);
  const steps=[...read('.studio/docs/workflow-catalog.yaml').matchAll(/^\s*command:\s*["']?\$([\w-]+)/gm)].map(m=>m[1]);
  check(steps.length>0&&steps.every(n=>skills.includes(n)),'workflow steps',steps.length);
  const config=sh(scriptFor('yaml-helper'),['resolve_config','--keys','review_mode,automation,workflow']);
  check(config.status===0&&config.stdout.includes('automation')&&!config.stderr,'project settings',config.stderr?.trim());
  const state=sh(scriptFor('project-state'));
  check(state.status===0&&state.stdout.includes('engine'),'project state',state.stderr?.trim());
  const browser=sh(scriptFor('page-shot'),['--which']);
  if(browser.status===0) check(true,'browser',browser.stdout?.trim());
  else console.warn('WARN browser unavailable. Configure Chrome or Edge for browser checks.');
  process.exitCode=failed?1:0;
}else if(cmd==='list'){
  console.log('Skills\n'+list('.agents/skills').map(n=>'$'+n).join(' ')+'\nAgents\n'+list('.codex/agents').map(n=>n.replace(/\.toml$/,'')).join(' '));
}else if(cmd==='shell'){
  if(!args.length) throw Error('Supply a script or Bash arguments.');
  const r=run(bash,['--noprofile','--norc',...args],{env,stdio:'inherit'});
  process.exitCode=r.status??1;
}else if(/^[a-z0-9-]+$/.test(cmd)&&fs.existsSync(scriptFor(cmd))){
  const r=sh(scriptFor(cmd),args,{stdio:'inherit'});
  if(r.error)console.error(r.error.message);
  process.exitCode=r.status??1;
}else{
  console.error('Use node studio.mjs doctor, list, yaml-helper or one of these scripts\n'+list('.studio/scripts').filter(s=>s.endsWith('.sh')).map(s=>s.slice(0,-3)).join(' '));
  process.exitCode=2;
}
