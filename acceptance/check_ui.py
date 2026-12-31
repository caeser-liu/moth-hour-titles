"""Test the actual local page. Re-create evidence only on --capture."""
from pathlib import Path
import sys,os,json,tempfile,hashlib,base64
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
ev=root/'acceptance'
capture='--capture'in sys.argv
count=0
def check(test,name):
 global count
 assert test,name
 count+=1
def stamp(p):
 return p.evaluate('''async()=>{let pixels=document.querySelector("canvas").getContext("2d").getImageData(0,0,1920,1080).data;return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels)),v=>v.toString(16).padStart(2,'0')).join('')}''')
def snap(p,name):
 if capture:p.screenshot(path=ev/'screens'/(name+'.png'),full_page=True)
def raw(p,name):
 if capture:(ev/'screens'/(name+'.png')).write_bytes(base64.b64decode(p.evaluate('document.querySelector("canvas").toDataURL().split(",")[1]')))
def run(p,folder):
 p.set_default_timeout(7000);p.goto((root/'reference/index.html').as_uri())
 l=p.locator; frame=lambda:int(l('#seek').input_value());seek=lambda v:p.evaluate('(n)=>{let s=document.getElementById("seek");s.value=n;s.dispatchEvent(new Event("input"))}',v)
 notice=lambda:l('#notice').inner_text()
 print('Studio',p.evaluate('navigator.userAgent.split("Chrome/").pop().split(" ")[0]'))
 check(frame()==0,'start');check(p.title().startswith('蛾时'),'title')
 check(p.evaluate('Object.keys(roman).sort().join("")')=='ABCDEFGHIJKLMNOPQRSTUVWXYZ','capitals')
 check(p.evaluate('JSON.stringify(S)')==json.dumps(json.loads((root/'inputs/sequence.json').read_text(encoding='utf-8')),ensure_ascii=False,separators=(',',':')),'locked input')
 check(p.evaluate('[view.canvas.width,view.canvas.height]')==[1920,1080],'raster')
 l('#back').click();check(frame()==0,'clamp');l('#next').click();check(frame()==1,'advance')
 sel=l('#segments button')
 for i,n in enumerate([0,66,126,186,252]):
  sel.nth(i).click();check(frame()==n,'marker')
  check(sel.nth(i).get_attribute('aria-current')=='true','active shot')
  if n:
   l('#back').click();check(sel.nth(i-1).get_attribute('aria-current')=='true','previous shot')
   l('#next').click();check(frame()==n,'next cross')
 stamps={}
 for n in [0,29,65,66,90,125,126,156,185,186,226,251,252,312,359]:
  seek(n);stamps[n]=stamp(p);check(l('#tc').inner_text()==f'00:00:{n//24:02d}:{n%24:02d}','tc')
  if n in [29,90,156,226,312]:raw(p,'f'+str(n))
 check(len(set(stamps.values()))==15,'fifteen distinct probes')
 for n in [312,126,186,359,0,226,90,65,66,156]:
  seek(n);check(stamp(p)==stamps[n],f'reverse seek {n}')
 seek(359);l('#next').click();check(frame()==359,'clamp end')
 p.keyboard.press('Home');check(frame()==0,'Home')
 p.keyboard.press('ArrowRight');check(frame()==1,'right');p.keyboard.press('ArrowLeft');check(frame()==0,'left')
 p.keyboard.press('End');check(frame()==359,'End')
 l('#play').click();p.wait_for_function('current>0&&current<60');l('#play').click();check(not p.evaluate('playing'),'play again')
 seek(357);l('#play').click();p.wait_for_function('!playing');check(frame()==359,'park')
 l('#loop').check();seek(358);l('#play').click();p.wait_for_function('current<41');l('#play').click();check(frame()<70,'loop');l('#loop').uncheck()
 seek(312);snap(p,'wide');l('#safe').check()
 check(l('#guide').is_visible()and stamp(p)==stamps[312],'overlay isolation')
 with p.expect_download()as event:l('#png').click()
 d=event.value;check(d.suggested_filename=='MOTH-HOUR-07-312.png','frame name')
 d.save_as(folder/'saved.png');
 encoded=base64.b64encode((folder/'saved.png').read_bytes()).decode()
 decoded=p.evaluate("""async data=>{const im=new Image();im.src='data:image/png;base64,'+data;await im.decode();let c=document.createElement('canvas');c.width=im.width;c.height=im.height;let y=c.getContext('2d');y.drawImage(im,0,0);const pixels=y.getImageData(0,0,im.width,im.height).data;return [im.width,im.height,Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',pixels)),v=>v.toString(16).padStart(2,'0')).join('')]}""",encoded)
 print('PNG decoded exact',decoded==[1920,1080,stamps[312]],'PNG container equality',p.evaluate('document.querySelector("canvas").toDataURL().split(",")[1]')==encoded)
 check(decoded==[1920,1080,stamps[312]],'PNG pixels')
 l('#safe').uncheck()
 for width in [320,375,390,576,620,832,960,1280,1440]:
  p.set_viewport_size({'width':width,'height':850})
  check(p.evaluate('document.documentElement.scrollWidth<=innerWidth&&Array.from(document.querySelectorAll("button")).every(b=>b.getBoundingClientRect().right<=innerWidth+1&&b.scrollWidth<=b.clientWidth+1)'),'layout '+str(width))
  if width==390:snap(p,'phone')
 l('#a').fill('ab1');l('#apply').click();check('英文字母'in notice()and stamp(p)==stamps[312],'bad title')
 l('#a').fill('Night');l('#b').fill('Moth');l('#num').fill('18');l('#seed').fill('125');l('#pal').select_option('indigo')
 l('#save').click();check('未应用' in notice(),'draft protection')
 l('#apply').click();check(l('#name').inner_text()=='NIGHT MOTH'and frame()==312,'change')
 alternate=stamp(p);check(alternate!=stamps[312],'different');snap(p,'alternate')
 with p.expect_download()as event:l('#save').click()
 event.value.save_as(folder/'test.json');doc=json.loads((folder/'test.json').read_text(encoding='utf-8'))
 check(doc=={'line1':'NIGHT','line2':'MOTH','edition':18,'seed':125,'palette':'indigo'},'saved')
 l('#reset').click();seek(312);check(stamp(p)==stamps[312],'restored original')
 l('#file').set_input_files(folder/'test.json');p.wait_for_function('!checking && edition.cfg.seed===125')
 check(stamp(p)==alternate,'loaded exact')
 for bad in [b'123',b'{',b'x'*4097,*[json.dumps({**doc,k:v}).encode()for k,v in [('seed',0),('palette','constructor'),('line1','<img>'),('edition',1.25),('unexpected',8)]]]:
  p.evaluate('say("")')
  l('#file').set_input_files({'name':'bad.json','mimeType':'application/json','buffer':bad});p.wait_for_function('!checking&&document.getElementById("notice").textContent.includes("未载入")')
  check(stamp(p)==alternate and l('#name').inner_text()=='NIGHT MOTH','atomic reject')
 l('#reset').click();seek(226);check(stamp(p)==stamps[226],'reset exact')
 downloads=[];p.on('download',lambda d:downloads.append(d))
 p.wait_for_function('cap!==null')
 l('#render').click();p.wait_for_function('document.querySelector("progress").value>=7')
 check(l('#save').is_disabled()and l('#apply').is_disabled()and l('#png').is_disabled(),'locked export')
 l('#render').click();p.wait_for_function('!active');check('已取消'in notice()and not downloads and l('#apply').is_enabled(),'cancel safe')
 print('15 frame fingerprints / 10 reverse seeks / 9 viewport widths / 8 invalid imports / cancel OK')
 if capture:(ev/'checksums.json').write_text(json.dumps(stamps,indent=2)+'\n')
 if capture or '--film'in sys.argv:
  with p.expect_download(timeout=240000)as event:
   l('#render').click();p.wait_for_function('document.querySelector("progress").value>=4');seek(29)
  d=event.value;check(d.suggested_filename=='MOTH-HOUR-07.mp4' and len(downloads)==1,'MP4')
  d.save_as((root/'reference/master.mp4') if capture else (folder/'out.mp4'))
  check('360'in notice()and frame()==29,'export leaves timeline')
  print('MP4 exported by UI and last frame decoded by browser')
if __name__=='__main__':
 with tempfile.TemporaryDirectory()as folder,sync_playwright()as engine:
  browser=engine.chromium.launch(executable_path=os.environ.get('CHROMIUM')or None,args=['--disable-dev-shm-usage','--disable-background-timer-throttling'])
  page=browser.new_page(viewport={'width':1440,'height':950},accept_downloads=True)
  net=[];errors=[]
  page.on('request',lambda r:net.append(r.url)if r.url.startswith(('http:','https:'))else None)
  page.on('pageerror',lambda e:errors.append(str(e)))
  run(page,Path(folder));check(not errors,str(errors));check(not net,'external request')
  page=browser.new_page();page.add_init_script("Object.defineProperty(globalThis,'VideoEncoder',{value:undefined})")
  page.goto((root/'reference/index.html').as_uri())
  check(page.locator('#render').is_disabled()and '不能编码'in page.locator('#notice').inner_text()and page.locator('#png').is_enabled(),'encoder fallback')
  print('Checks',count,'PASS');browser.close()