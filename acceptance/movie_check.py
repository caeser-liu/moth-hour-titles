"""Independent ISO base media structure check, full FFmpeg decode and per-frame comparison."""
from pathlib import Path
import os,struct,json,sys,csv,subprocess as sp,base64,hashlib
root=Path(__file__).resolve().parent.parent
film=root/'reference/master.mp4'
def inspect(path):
 data=path.read_bytes()
 u=lambda k:struct.unpack_from('>I',data,k)[0]
 found={}
 def walk(a,b):
  while a<b:
   n=u(a);key=data[a+4:a+8].decode('ascii')
   assert n>=8 and a+n<=b and key not in found,key
   found[key]=(a+8,n-8)
   if key in ['moov','trak','mdia','minf','stbl']:walk(a+8,a+n)
   a+=n
  assert a==b
 walk(0,len(data))
 p=lambda n:found[n][0]
 assert p('moov')<p('mdat')
 assert data[p('hdlr')+8:p('hdlr')+12]==b'vide'
 assert data[p('stsd')+12:p('stsd')+16]==b'avc1'
 assert [u(p('tkhd')+k)>>16 for k in [76,80]]==[1920,1080]
 assert [u(p('mdhd')+k)for k in [12,16]]==[24000,360000]
 assert [u(p('stts')+k)for k in [4,8,12]]==[1,360,1000]
 assert [u(p('stsc')+k)for k in [4,8,12,16]]==[1,1,360,1]
 assert [u(p('stco')+k)for k in [4,8]]==[1,p('mdat')]
 assert [u(p('stsz')+k)for k in [4,8]]==[0,360]
 sizes=[u(p('stsz')+12+i*4)for i in range(360)]
 assert sum(sizes)==found['mdat'][1] and min(sizes)>0
 keys=[u(p('stss')+8+4*i)-1 for i in range(u(p('stss')+4))]
 assert set([0,66,126,186,252])<=set(keys)
 print('MP4 | AVC | 1920x1080 | video tracks 1 | audio tracks 0 | 24/1 | 360 samples | 15.000 s | sync samples',keys)
 return keys,sizes
def decode(path,save=False):
 from playwright.sync_api import sync_playwright
 keys,sizes=inspect(path);rows=[]
 with sync_playwright()as pl:
  b=pl.chromium.launch(executable_path=os.environ.get('CHROMIUM')or None,args=['--disable-dev-shm-usage'])
  page=b.new_page();page.goto((root/'reference/index.html').as_uri())
  ff=os.environ.get('FF')or'ffmpeg'
  raw=sp.check_output([ff,'-v','error','-xerror','-i',str(path),'-map','0:v:0','-vf','scale=160:90:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'])
  stride=160*90*3
  assert len(raw)==stride*360
  page.evaluate("""()=>{window.tiny=document.createElement('canvas');tiny.width=160;tiny.height=90;window.g=tiny.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high'}""")
  stamps=set()
  for n in range(360):
   direct=base64.b64decode(page.evaluate("""n=>{jump(n);g.drawImage(document.querySelector('canvas'),0,0,160,90);let pixels=g.getImageData(0,0,160,90).data,raw='';for(let i=0;i<pixels.length;i+=4)raw+=String.fromCharCode(pixels[i],pixels[i+1],pixels[i+2]);return btoa(raw)}""",n))
   out=raw[n*stride:(n+1)*stride];stamp=hashlib.sha256(out).hexdigest()
   stamps.add(stamp)
   assert len(direct)==stride
   mae=sum(abs(a-b)for a,b in zip(out,direct))/stride
   assert mae<9 and max(out)-min(out)>28,(n,mae,max(out),min(out))
   rows.append([n,1000*n,int(n in keys),sizes[n],round(mae,4),stamp])
  b.close()
 assert len(stamps)==360
 if save:
  with (root/'acceptance/decoded.csv').open('w',encoding='utf8',newline='')as fp:
   w=csv.writer(fp,lineterminator='\n');w.writerow('frame pts_24000 sync bytes abs_error_rgb sha256_160x90'.split());w.writerows(rows)
 print('FFmpeg decode | 360 unique pictures | timeline vs decoded RGB at 160x90 | max MAE',max(r[4]for r in rows),'| mean MAE',round(sum(r[4]for r in rows)/360,4))
if __name__=='__main__':
 if '--boxes'in sys.argv:inspect(film)
 else:decode(film,'--capture'in sys.argv)