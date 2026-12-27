import * as fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { randomUUID, createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const {join} = path;
const action = process.argv[2];
const home = path.resolve(process.env.CODEX_HOME || join(os.homedir(), '.codex'));
const norm = s => s.replaceAll('\\','/');
const stat = p => fs.lstatSync(p,{throwIfNoEntry:false});
const mkdir = p => fs.mkdirSync(p,{recursive:true});
const read = p => fs.readFileSync(p,'utf8');
const hash = p => createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const manifest = JSON.parse(read(join(root,'runtime/manifest.json')));
const fail = msg => { throw new Error(msg); };
const receipt = 'game-studio/install-receipt.json';
const units = ['game-studio', ...manifest.skills.map(n=>'skills/'+n), ...manifest.roles.map(n=>'agents/'+n+'.toml')];
const files = function* (dir,prefix='') {
  const st = fs.lstatSync(dir);
  if (st.isFile()) {yield [dir,prefix]; return;}
  if (!st.isDirectory() || st.isSymbolicLink()) fail('不支持链接或特殊文件 '+dir);
  for (const name of fs.readdirSync(dir).sort()) {
    yield* files(join(dir,name),prefix ? prefix+'/'+name : name);
  }
};
function inventory(base) {
  const entries = {};
  for (const u of units) {
    for (const [p,key] of files(join(base,u),u)) {
      if(key!==receipt) entries[key]=hash(p);
    }
  }
  return entries;
}
function stage(dir,upgrading) {
  const portable = norm(home);
  for (const [folder,target] of [['runtime','game-studio'],['workflows','game-studio/.studio'],['skills','skills'],['agents','agents']]) {
    for (const [src,rel] of files(join(root,folder))) {
      const dest = join(dir,target,rel);
      const quote = rel.endsWith('.toml') ? '\\"' : '"';
      const content = read(src)
        .replaceAll('node @@CODEX_HOME@@/game-studio/studio.mjs',()=> 'node '+quote+portable+'/game-studio/studio.mjs'+quote)
        .replaceAll('@@CODEX_HOME@@',()=>portable);
      mkdir(path.dirname(dest));
      fs.writeFileSync(dest,content,{flag:'wx'});
      if(rel.endsWith('.sh')) fs.chmodSync(dest,0o755);
    }
  }
  const defaults='game-studio/defaults.yaml';
  if(upgrading) fs.copyFileSync(join(home,defaults),join(dir,defaults));
  const result=spawnSync(process.execPath,[join(dir,'game-studio/studio.mjs'),'doctor'],{
    stdio:'inherit',cwd:dir,env:{...process.env,CODEX_HOME:dir},windowsHide:true
  });
  if(result.status!==0) fail('预检失败。请检查 Git、Bash、Python 3 和上面的诊断信息。');
  const record={product:'Codex-Game-Studio',version:manifest.version,units,files:inventory(dir)};
  fs.writeFileSync(join(dir,receipt),JSON.stringify(record,null,2)+'\n',{flag:'wx'});
}
function run() {
  const [major,minor]=process.versions.node.split('.').map(Number);
  if(major<22 || (major===22 && minor<12)) fail('需要 Node.js 22.12 或更高版本。');
  if(!['install','update','uninstall'].includes(action) || process.argv.length!==3)
    fail('使用 node scripts/manage.mjs install | update | uninstall');
  if(home===path.parse(home).root || (process.env.CODEX_HOME && !path.isAbsolute(process.env.CODEX_HOME)) ||
     /["\r\n`$]/.test(home) || home.includes('@@CODEX_HOME@@')) fail('请选择普通的 CODEX_HOME 绝对路径。');
  if(manifest.skills.length!==79 || manifest.roles.length!==49 || new Set(units).size!==units.length ||
    ![...manifest.skills,...manifest.roles].every(n=>/^[a-z]+[a-z0-9-]*$/.test(n))) fail('安装清单异常。');
  for(const folder of [home,join(home,'skills'),join(home,'agents'),join(home,'game-studio-backups')]) {
    const st=stat(folder);
    if(st && (!st.isDirectory() || st.isSymbolicLink())) fail('请检查目录或符号链接 '+folder);
  }
  console.log('Codex Game Studio '+manifest.version+'  '+action+'\n'+home);
  mkdir(home);
  const lock=join(home,'.game-studio.lock');
  const fd=fs.openSync(lock,'wx');
  fs.closeSync(fd);
  const done=[];
  let temp;
  try {
    const existing=units.filter(u=>stat(join(home,u)));
    if(action==='install') {
      if(existing.length) fail('同名内容已存在，未覆盖。请检查 '+existing.slice(0,6).join(', ')+'。本安装器安装的版本可用 update 更新。');
    } else {
      if(existing.length!==units.length || !stat(join(home,'game-studio'))?.isDirectory() ||
         !stat(join(home,receipt))?.isFile()) fail('未找到完整的受管安装。请核对 CODEX_HOME 和原版安装包。');
      const record=JSON.parse(read(join(home,receipt)));
      if(record.product!=='Codex-Game-Studio'||JSON.stringify(record.units)!==JSON.stringify(units))
        fail('安装记录不匹配。请使用配套安装包。');
      const current=inventory(home);
      const changed=[...new Set([...Object.keys(current),...Object.keys(record.files)])]
        .filter(k=>k!=='game-studio/defaults.yaml' && current[k]!==record.files[k]);
      if(changed.length) fail('检测到本地改动，请先另存并恢复原文件。'+changed.slice(0,6).join(', '));
    }
    temp=fs.mkdtempSync(join(home,'.game-studio-stage-'));
    if(action!=='uninstall') stage(temp,action==='update');
    function move(from,to) {
      if(stat(to)) fail('目标已存在 '+to);
      mkdir(path.dirname(to));
      fs.renameSync(from,to);
      done.push([from,to]);
    }
    let backup;
    if(existing.length) {
      backup=join(home,'game-studio-backups',Date.now()+'-'+randomUUID());
      for(const u of units) move(join(home,u),join(backup,u));
    }
    if(action!=='uninstall') for(const u of units) move(join(temp,u),join(home,u));
    if(backup) console.log('已保留旧文件，可按需清理 '+backup);
    console.log(action==='uninstall'?'已从活动目录卸载。':'已就绪。49 个角色，79 个技能入口。请重启 Codex，在游戏项目中输入 $game-studio。');
  } catch(err) {
    for(const [from,to] of done.reverse()) {
      try { fs.renameSync(to,from); }
      catch(e) { console.error('请手动恢复 '+to+' → '+from,e.message); temp=undefined; }
    }
    throw err;
  } finally {
    fs.unlinkSync(lock);
    if(temp && path.dirname(temp)===home && path.basename(temp).startsWith('.game-studio-stage-'))
      fs.rmSync(temp,{recursive:true,force:true});
  }
}
try {run();} catch(e) {console.error(e.message);process.exitCode=1;}

