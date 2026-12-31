const $=id=>document.getElementById(id),say=text=>$('notice').textContent=text;
const view=$('screen').getContext('2d',{alpha:false});
let edition=makePlate(S.defaults),current=-1,playing=false,at=0,tick=0,t0=0,active=null,cap=null,checking=false;
const progress=document.querySelector('progress');
const ready='可预览、改版或导出。MP4 逐帧生成，不依赖预览速度。';
function validate(v){
 const keys=Object.keys(S.defaults);
 if(typeof v!=='object'||v===null||Object.keys(v).length!==keys.length||!keys.every(k=>Object.hasOwn(v,k)))throw Error('参数字段不完整或含多余字段');
 for(const k of ['line1','line2'])if(typeof v[k]!=='string'||!/^[A-Z]{2,6}$/.test(v[k]))throw Error('片名每行应为 2–6 个英文字母');
 if(!Number.isInteger(v.edition)||v.edition<1||v.edition>99)throw Error('集号须为 1–99 的整数');
 if(!Number.isInteger(v.seed)||v.seed<1||v.seed>999999)throw Error('种子须为 1–999999 的整数');
 if(typeof v.palette!=='string'||!Object.hasOwn(S.inks,v.palette))throw Error('色版不存在');
 return v
}
function requested(){return validate({line1:$('a').value.trim().toUpperCase(),line2:$('b').value.trim().toUpperCase(),edition:$('num').valueAsNumber,seed:$('seed').valueAsNumber,palette:$('pal').value})}
function validEdit(){try{const v=requested();if(Object.keys(v).every(k=>v[k]===edition.cfg[k]))return true;say('有未应用的修改，请先点「应用并看尾版」。')}catch(e){say(e.message)}return false}
function palette(){
 $('inks').replaceChildren(...S.inks[$('pal').value].map(v=>{const block=document.createElement('i');block.style.background=v;return block}))
}
function reflect(){
 const v=edition.cfg;
 $('a').value=v.line1;$('b').value=v.line2;$('num').value=v.edition;$('seed').value=v.seed;$('pal').value=v.palette;palette();
 $('name').textContent=v.line1+' '+v.line2;document.querySelector('footer').firstChild.nodeValue='FIELD NOTES　 /　 '+pad(v.edition)+' ';
}
function stop(){
 cancelAnimationFrame(tick);playing=false;$('play').setAttribute('aria-label','播放');$('playIcon').setAttribute('d','M5 3L17 10L5 17Z')
}
function setFrame(f,force=false){
 f=lim(Math.round(f),0,N-1);if(!force&&current===f)return;
 current=f;const section=movie(view,edition,f);$('tc').value='00:00:'+pad(Math.floor(f/FPS))+':'+pad(f%FPS);
 $('seek').value=f;$('index').textContent=String(f).padStart(3,'0')+' / 359';
 for(let [i,p] of Array.from($('segments').children).entries())p.setAttribute('aria-current',String(i===section))
}
function jump(n){stop();setFrame(n)}
function advance(t){
 if(!playing)return;
 let f=at+Math.floor(Math.max(0,t-t0)*FPS/1000);
 if(f>=N&&!$('loop').checked){jump(N-1);return}
 setFrame(f%N);tick=requestAnimationFrame(advance)
}
function play(){
 if(playing){stop();return}
 if(current===N-1)jump(0);playing=true;at=current;t0=performance.now();
 $('playIcon').setAttribute('d','M5 4H9V16H5ZM12 4H16V16H12Z');$('play').setAttribute('aria-label','暂停');tick=requestAnimationFrame(advance)
}
function install(v){
 validate(v);stop();
 const previous=edition.cfg;
 if(v.seed!==previous.seed||v.palette!==previous.palette)edition=makePlate(v);
 else edition={...edition,cfg:{...v}};
 reflect();setFrame(312,true);say('已应用到 360 帧。点击「林隙」或按 Home 从头预览。')
}
for(const [i,s]of S.cuts.entries()){
 const k=document.createElement('button');k.style.setProperty('--n',(S.cuts[i+1]?.at||N)-s.at);
 let v=document.createElement('span');v.textContent=pad(i+1);k.append(v,s.label);k.title='第 '+s.at+' 帧';k.onclick=()=>jump(s.at);$('segments').appendChild(k)
}
$('play').onclick=play;$('seek').oninput=()=>jump(Number($('seek').value));$('next').onclick=()=>jump(current+1);$('back').onclick=()=>jump(current-1);
$('safe').onchange=()=>{$('guide').hidden=!$('safe').checked};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
document.addEventListener('keydown',e=>{
 if(e.target.matches('input,select,textarea')||e.altKey||e.metaKey||e.ctrlKey)return;
 let f={' ':play,ArrowLeft:()=>jump(current-1),ArrowRight:()=>jump(current+1),Home:()=>jump(0),End:()=>jump(N-1)}[e.key];
 if(f&&!(e.key===' '&&e.target.matches('button'))){e.preventDefault();f()}
});
$('fields').onsubmit=e=>{e.preventDefault();try{install(requested())}catch(e){say(e.message)}};
$('fields').oninput=()=>{palette();say('修改尚未应用。请点击「应用并看尾版」。')};
$('reset').onclick=()=>{install(S.defaults);jump(0);say('已恢复初始参数和首帧。')};
function saveFile(blob,name){
 let a=document.createElement('a'),href=URL.createObjectURL(blob);a.href=href;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(href),30000)
}
function stem(){const c=edition.cfg;return c.line1+'-'+c.line2+'-'+pad(c.edition)}
$('save').onclick=()=>{if(validEdit())saveFile(new Blob([JSON.stringify(edition.cfg,null,2)+'\n'],{type:'application/json'}),stem()+'.json')};
$('png').onclick=()=>{if(!validEdit())return;stop();const name=stem()+'-'+String(current).padStart(3,'0')+'.png';$('screen').toBlob(b=>{if(b)saveFile(b,name);else say('无法写入静帧')},'image/png')};
$('load').onclick=()=>$('file').click();
$('file').onchange=async()=>{
 const file=$('file').files[0];$('file').value='';if(!file||active||checking)return;
 checking=true;freeze(true);$('render').disabled=true;
 try{if(file.size>4096)throw Error('文件大于 4 KB');install(JSON.parse(await file.text()))}
 catch(e){say('未载入。'+(e instanceof SyntaxError?'请检查 JSON 格式。':e.message))}
 finally{checking=false;freeze(false);$('render').disabled=!cap}
};
function freeze(yes){for(let id of ['params','load','save','png'])$(id).disabled=yes}
$('render').onclick=async()=>{
 if(active){active.abort();return}
 if(!cap||checking||!validEdit())return;
 stop();const snapshot=edition;active=new AbortController();freeze(true);progress.hidden=false;progress.value=0;
 $('render').querySelector('span').textContent='取消导出';say('开始逐帧绘制。');
 try{
  const movieFile=await renderFilm(snapshot,cap,active.signal,n=>{progress.value=n;say(n===N?'正在核对时长和最后一帧…':('正在绘制 '+n+' / 360 帧'))});
  saveFile(movieFile,stem()+'.mp4');say('已生成 360 帧并回读末帧。文件大小 '+(movieFile.size/1e6).toFixed(1)+' MB。')
 }catch(e){say(active.signal.aborted?'已取消导出，未保存半成品。':'无法导出。请使用支持 H.264 的 Chrome 或 Edge，或按说明离线渲染。')}
 finally{active=null;progress.hidden=true;freeze(false);$('render').querySelector('span').textContent='导出 MP4'}
};
reflect();setFrame(0);$('render').disabled=true;
findEncoder().then(v=>{cap=v;$('render').disabled=checking||!v;say(v?ready:'当前浏览器不能编码 AVC。可保存 PNG 或按说明离线渲染。')});
