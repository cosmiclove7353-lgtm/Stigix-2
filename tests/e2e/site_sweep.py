# Every page at every required width: overflow, broken images, console errors, headings, dead links, clipped headlines
import sys;from pathlib import Path;sys.path.insert(0,str(Path(__file__).resolve().parent.parent));from settings import BASE as B,OUT,ROOT
from playwright.sync_api import sync_playwright
import json,re,collections
with sync_playwright() as p:
    b=p.chromium.launch();r=b.new_context().request
    urls=[u.replace('https://stigix.net','') for u in re.findall(r'<loc>(.*?)</loc>',r.get(B+'/sitemap.xml').text())]+['/cart/','/checkout/','/wishlist/','/my-account/','/search/?q=polo','/nope/']
    print('sitemap',len(urls)-6);links=set();titles=collections.Counter();bad=[]
    c=b.new_context(viewport={'width':1280,'height':800});g=c.new_page();er=[];g.on('console',lambda m:er.append((g.url,m.text[:200])) if m.type in('error','warning') else None);g.on('pageerror',lambda e:er.append((g.url,str(e)[:200])))
    for u in urls:
        g.goto(B+u,wait_until='load');g.wait_for_timeout(60)
        d=g.evaluate('''()=>({t:document.title,d:document.querySelector("meta[name=description]")?.content,c:document.querySelector("link[rel=canonical]")?.href,h:document.querySelectorAll("h1").length,l:[...document.querySelectorAll("a[href^='/']")].map(a=>a.getAttribute("href")),n:[...document.querySelectorAll("button,a")].filter(e=>!(e.innerText||"").trim()&&!e.getAttribute("aria-label")&&!e.closest("[aria-hidden],[inert],details:not([open])")&&!e.querySelector("[aria-label]")).length,noalt:document.querySelectorAll("img:not([alt])").length})''')
        links|={l.split('#')[0] for l in d['l']};titles[d['t']]+=1
        if d['h']!=1 or not d['d'] or not(d['c'] or u in('/nope/',)) or d['n'] or d['noalt']: bad.append((u,{k:v for k,v in d.items() if k!='l'}))
    print('meta issues',bad[:5],len(bad));print('dup titles',[t for t,n in titles.items() if n>1]);print('console',[e for e in er if '/nope/' not in e[0]][:5])
    dead=[(l,s) for l in links for s in[r.get(B+l).status] if s>=400];print('links',len(links),'dead',dead)
    P=['/','/shop/','/product-category/cricket/','/product/csp-f/','/product/socks/','/teamwear/','/teamwear/design/','/fabric-colors/','/lookbook/','/about/','/contact/','/cart/','/checkout/','/faq/','/size-guide/','/terms-conditions/','/my-account/','/search/?q=polo','/nope/']
    for w in (3840,1920,1440,1280,1024,768,430,390,360):
        c=b.new_context(viewport={'width':w,'height':900 if w>900 else 800});g=c.new_page();o=[]
        for u in P:
            g.goto(B+u,wait_until='load');g.wait_for_timeout(250)
            H=g.evaluate('document.documentElement.scrollHeight')
            for y in range(0,H,1600): g.evaluate(f'scrollTo({{top:{y},behavior:"instant"}})');g.wait_for_timeout(35)
            g.wait_for_timeout(350)
            x=g.evaluate('''()=>({ov:document.documentElement.scrollWidth-document.documentElement.clientWidth,br:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.offsetWidth).length,clip:[...document.querySelectorAll(".ln,.btn,h1,h2")].filter(e=>e.offsetWidth&&e.scrollWidth>e.clientWidth+3&&!e.closest("[inert],dialog")).map(e=>e.innerText.slice(0,30))})''')
            if x['ov']>0 or x['br'] or x['clip']: o.append((u,x))
        print(w,o)
    b.close()
