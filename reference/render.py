"""Offline alternate renderer using a local browser plus an installed FFmpeg. Never overwrites files."""
import subprocess as sp,sys,json,base64,os
from pathlib import Path
from playwright.sync_api import sync_playwright
def render(target,config=None,first=0,end=360):
 path=Path(target)
 if path.exists()or path.suffix.lower()!='.mp4' or not (0<=first<end<=360):raise ValueError('Choose a new .mp4 and 0 <= first < end <= 360')
 with sync_playwright()as pl:
  browser=pl.chromium.launch(executable_path=os.environ.get('CHROMIUM')or None,args=['--disable-dev-shm-usage'])
  tab=browser.new_page();tab.goto(Path(__file__).with_name('index.html').resolve().as_uri())
  if config:
   inp=Path(config)
   if inp.stat().st_size>4096:raise ValueError('Config > 4 KB')
   tab.evaluate('v=>install(v)',json.loads(inp.read_text(encoding='utf-8')))
  ff=sp.Popen([os.environ.get('FF')or'ffmpeg','-n','-v','error','-f','image2pipe','-framerate','24','-vcodec','png','-i','pipe:0','-an','-c:v','libx264','-threads','4','-crf','16','-pix_fmt','yuv420p','-movflags','+faststart',str(path)],stdin=sp.PIPE)
  try:
   for n in range(first,end):
    frame=tab.evaluate('n=>{jump(n);return view.canvas.toDataURL("image/png").split(",")[1]}',n)
    ff.stdin.write(base64.b64decode(frame))
   ff.stdin.close()
   if ff.wait()!=0:raise RuntimeError('See FFmpeg output')
  except BaseException:
   if ff.poll()is None:ff.terminate();ff.wait()
   raise
  finally:browser.close()
 print('Rendered',end-first,'frames at 24 fps')
if __name__=='__main__':
 if len(sys.argv)not in (2,3):raise SystemExit('python render.py new-output.mp4 [settings.json]')
 render(*sys.argv[1:])