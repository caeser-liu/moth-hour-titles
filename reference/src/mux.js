// Single unfragmented, silent AVC track. Baseline, no B frames, exact 1/24 s sample deltas.
const u8=(...a)=>Uint8Array.of(...a),u16=n=>u8(n>>>8,n),u32=n=>u8(n>>>24,n>>>16,n>>>8,n),zeros=n=>new Uint8Array(n);
const four=s=>u8(...Array.from(s,v=>v.charCodeAt(0)));
function join(...rows){const d=new Uint8Array(rows.reduce((a,b)=>a+b.length,0));let k=0;for(let a of rows){d.set(a,k);k+=a.length}return d}
const box=(id,...pieces)=>join(u32(8+pieces.reduce((a,b)=>a+b.length,0)),four(id),...pieces);
const full=(id,flags,...pieces)=>box(id,u32(flags),...pieces);
function mp4(samples,desc){
 if(samples.length!==N||!desc||!samples[0].key)throw Error('编码器没有提供完整影像');
 for(let i=0;i<N;i++)if(samples[i].stamp!==Math.round(i*1e6/FPS))throw Error('时间戳顺序错误');
 const prefix=box('ftyp',four('isom'),u32(512),four('isomiso2avc1mp41'));
 const matrix=join(u32(65536),zeros(12),u32(65536),zeros(12),u32(1<<30));
 const brand=full('mvhd',0,zeros(8),u32(24000),u32(N*1000),u32(65536),u16(256),zeros(10),matrix,zeros(24),u32(2));
 const tk=full('tkhd',7,zeros(8),u32(1),u32(0),u32(N*1000),zeros(16),matrix,u32(W*65536),u32(H*65536));
 const md=full('mdhd',0,zeros(8),u32(24000),u32(N*1000),u16(0x55c4),u16(0));
 const hd=full('hdlr',0,u32(0),four('vide'),zeros(12),four('Field Study'),u8(0));
 const vh=full('vmhd',1,zeros(8)),di=box('dinf',full('dref',0,u32(1),full('url ',1)));
 const avc=box('avc1',zeros(6),u16(1),zeros(16),u16(W),u16(H),u32(72<<16),u32(72<<16),u32(0),u16(1),zeros(32),u16(24),u16(65535),box('avcC',desc));
 const keys=samples.flatMap((s,i)=>s.key?[i+1]:[]);
 const table=offset=>box('stbl',full('stsd',0,u32(1),avc),full('stts',0,u32(1),u32(N),u32(1000)),full('stss',0,u32(keys.length),...keys.map(u32)),full('stsc',0,u32(1),u32(1),u32(N),u32(1)),full('stsz',0,u32(0),u32(N),...samples.map(s=>u32(s.data.length))),full('stco',0,u32(1),u32(offset)));
 const main=offset=>box('moov',brand,box('trak',tk,box('mdia',md,hd,box('minf',vh,di,table(offset)))));
 const metadata=main(prefix.length+main(0).length+8);
 return new Blob([prefix,metadata,box('mdat',...samples.map(s=>s.data))],{type:'video/mp4'})
}
const encSpec={codec:'avc1.420028',width:W,height:H,bitrate:9200000,framerate:FPS,latencyMode:'realtime',avc:{format:'avc'},hardwareAcceleration:'prefer-software'};
async function findEncoder(){
 if(!globalThis.VideoEncoder||!globalThis.VideoFrame)return null;
 for(const hardwareAcceleration of ['prefer-software','no-preference']){
  const test={...encSpec,hardwareAcceleration};
  try{if((await VideoEncoder.isConfigSupported(test)).supported)return test}catch(e){}
 }return null
}
function verifyLocal(file,signal){
 return new Promise((resolve,reject)=>{
  const v=document.createElement('video'),url=URL.createObjectURL(file);
  const finish=e=>{clearTimeout(watch);v.onloadedmetadata=v.onseeked=v.onerror=null;v.removeAttribute('src');v.load();URL.revokeObjectURL(url);signal.removeEventListener('abort',cancel);e?reject(e):resolve()};
  const cancel=()=>finish(new Error('已取消导出'));
  const watch=setTimeout(()=>finish(new Error('播放回读超时')),18000);
  signal.addEventListener('abort',cancel,{once:true});
  v.onerror=()=>finish(new Error('无法回读影片'));
  v.onloadedmetadata=()=>{if(v.videoWidth!==W||v.videoHeight!==H||Math.abs(v.duration-N/FPS)>1e-4)finish(new Error('分辨率或时长不匹配'));else v.currentTime=(N-.5)/FPS};
  v.onseeked=()=>finish();v.preload='auto';v.src=url;
 })
}
async function renderFilm(P,opt,signal,progress){
 const c=surface(W,H),x=c.getContext('2d',{alpha:false}),chunks=[];
 let config=null,failure;
 const encoder=new VideoEncoder({output:(chunk,meta)=>{
  if(meta?.decoderConfig?.description)config=new Uint8Array(meta.decoderConfig.description).slice();
  const copy=new Uint8Array(chunk.byteLength);chunk.copyTo(copy);
  chunks.push({data:copy,key:chunk.type==='key',stamp:chunk.timestamp})
 },error:e=>failure=e});
 const guard=()=>{if(signal.aborted)throw Error('已取消导出');if(failure)throw failure};
 try{
  encoder.configure(opt);
  for(let n=0;n<N;n++){
   guard();movie(x,P,n);
   const stamp=Math.round(n*1e6/FPS);
   const data=new VideoFrame(c,{timestamp:stamp,duration:Math.round((n+1)*1e6/FPS)-stamp});
   try{encoder.encode(data,{keyFrame:n%48===0||S.cuts.some(k=>k.at===n)})}finally{data.close()}
   if(n%3===0||encoder.encodeQueueSize>4){
    progress(n+1);
    do{await new Promise(r=>setTimeout(r,2));guard()}while(encoder.encodeQueueSize>4)
   }
  }
  await encoder.flush();guard();progress(N);
  const file=mp4(chunks,config);await verifyLocal(file,signal);guard();return file
 }finally{if(encoder.state!=='closed')encoder.close();c.width=c.height=1}
}
