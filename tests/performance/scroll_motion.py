# Scroll the homepage slowly, fast and in reverse; compare states; resize; navigate repeatedly; count triggers and frame times
import sys;from pathlib import Path;sys.path.insert(0,str(Path(__file__).resolve().parent.parent));from settings import BASE as B,OUT,ROOT
from playwright.sync_api import sync_playwright
import cv2,numpy as np
im=lambda g:cv2.imdecode(np.frombuffer(g.screenshot(type='jpeg',quality=80),np.uint8),1)
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1440,'height':860});er=[];g.on('console',lambda m:er.append(m.text[:200]) if m.type in('error','warning') else None);g.on('pageerror',lambda e:er.append(str(e)[:200]))
    g.goto(B+'/');g.wait_for_timeout(2000);H=g.evaluate('document.documentElement.scrollHeight-innerHeight');go=lambda y,w=1300:(g.evaluate(f'scrollTo({{top:{y},behavior:"instant"}})'),g.wait_for_timeout(w))
    pts=[0,700,1500,4000,6000,9200,10400,12200,15200,16400,18900];A={}
    for y in pts: go(y);A[y]=im(g)
    for y in (H,0,H): go(y,250)
    D={}
    P=[]
    for y in reversed(pts):
        go(y);z=im(g);D[y]=float(np.abs(z.astype(int)-A[y]).mean())
        if D[y]>7: P.append(np.hstack([cv2.resize(A[y],(640,382)),cv2.resize(z,(640,382))]))
    cv2.imwrite(str(OUT/'rev.jpg'),np.vstack(P))
    print('forward vs reverse mean diff',{k:round(v,1) for k,v in D.items()})
    g.set_viewport_size({'width':820,'height':1000});g.wait_for_timeout(900);print('after resize overflow',g.evaluate('document.documentElement.scrollWidth-innerWidth'),g.evaluate('document.querySelector(".sp").style.height'))
    g.set_viewport_size({'width':1440,'height':860});g.wait_for_timeout(900);go(4000);print('resize round trip diff',round(float(np.abs(im(g).astype(int)-A[4000]).mean()),1))
    go(0)
    ft=g.evaluate('''()=>new Promise(r=>{const t=[];let l=performance.now(),y=0;const f=n=>{t.push(n-l);l=n;y+=45;scrollTo({top:y,behavior:"instant"});y<15000?requestAnimationFrame(f):r(t)};requestAnimationFrame(f)})''');ft=np.array(ft[2:]);print('frames',len(ft),'median ms',np.median(ft).round(1),'p95',np.percentile(ft,95).round(1),'max',ft.max().round(1))
    cdp=g.context.new_cdp_session(g);m=[]
    go(13000,300);go(0,900)
    for i in range(6):
        g.locator('.hd-nav a',has_text='About').click();g.wait_for_url('**/about/');g.wait_for_timeout(900);g.locator('.hd-logo').click();g.wait_for_url(B+'/');g.wait_for_timeout(1200);cdp.send('HeapProfiler.collectGarbage');x=cdp.send('Memory.getDOMCounters');m.append((x['nodes'],x['jsEventListeners']))
    print('dom nodes, listeners per round trip',m);print('scroll at top after nav',g.evaluate('scrollY'))
    g.goto(B+'/product-category/soccer/');g.wait_for_timeout(1000);c=g.locator('.card h3 a').nth(1);c.scroll_into_view_if_needed();g.wait_for_timeout(500);c.click(no_wait_after=True);F=[]
    for i in range(6): F.append(cv2.resize(im(g),(480,286)));g.wait_for_timeout(40)
    cv2.imwrite(str(OUT/'vt.jpg'),np.vstack([np.hstack(F[:3]),np.hstack(F[3:])]));print('errors',er[:6]);b.close()
