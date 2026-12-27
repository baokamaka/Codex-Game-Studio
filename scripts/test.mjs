// Smoke test the packaged manager without writing to the active Codex profile.
import * as fs from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {tmpdir} from 'node:os';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
const box=fs.mkdtempSync(join(tmpdir(),'studio-test-'));
const home=join(box,'用户 profile');
const manager=fileURLToPath(new URL('./manage.mjs',import.meta.url));
const runtime=join(home,'game-studio/studio.mjs');
const settings=join(home,'game-studio/defaults.yaml');
function call(script,args,success=true) {
  const result=spawnSync(process.execPath,[script,...args],{env:{...process.env,CODEX_HOME:home},cwd:box,encoding:'utf8'});
  assert.equal(result.status,success?0:1,result.stdout+result.stderr);
  return result.stdout+result.stderr;
}
const manage=(op,ok)=>call(manager,[op],ok);
const read=p=>fs.readFileSync(p,'utf8');
try {
  fs.mkdirSync(join(home,'skills/start'),{recursive:true});
  fs.writeFileSync(join(home,'config.toml'),'# original');
  fs.writeFileSync(join(box,'AGENTS.md'),'project rules');
  assert.match(manage('install',false),/同名/);
  assert(!fs.existsSync(runtime));
  fs.rmdirSync(join(home,'skills/start'));
  manage('install');
  assert.match(call(runtime,['yaml-helper','resolve_setting','team.size']),/studio\s+global:defaults.yaml/);
  assert.match(manage('install',false),/同名/);
  const custom=join(home,'skills/start/mine.txt');
  fs.writeFileSync(custom,'local');
  assert.match(manage('update',false),/本地改动/);
  assert.match(manage('uninstall',false),/本地改动/);
  assert.equal(read(custom),'local');
  fs.unlinkSync(custom);
  fs.writeFileSync(settings,'team:\n  size: small\n');
  manage('update');
  assert.match(call(runtime,['yaml-helper','resolve_setting','team.size']),/small\s+global:defaults.yaml/);
  for(const engine of ['web','godot','unity','unreal']) call(runtime,['init',engine]);
  fs.appendFileSync(join(box,'project.yaml'),'\n# keep\n');
  call(runtime,['init','web']);
  assert.match(read(join(box,'project.yaml')),/# keep/);
  manage('uninstall');
  assert(!fs.existsSync(runtime));
  for(const d of ['skills','agents']) assert.deepEqual(fs.readdirSync(join(home,d)),[]);
  assert.equal(fs.readdirSync(join(home,'game-studio-backups')).length,2);
  manage('install');
  assert.match(call(runtime,['doctor']),/OK\s+workflow steps 53/);
  assert.equal(read(join(box,'AGENTS.md')),'project rules');
  assert.equal(read(join(home,'config.toml')),'# original');
  console.log('PASS  安装、冲突保护、设置保留、更新、四种项目初始化、卸载和重装');
} finally {
  if(dirname(box)===tmpdir() && box.includes('studio-test-')) fs.rmSync(box,{recursive:true,force:true});
}

