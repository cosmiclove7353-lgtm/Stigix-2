import sys;from pathlib import Path;sys.path.insert(0,str(Path(__file__).resolve().parent.parent));from settings import BASE as B,OUT,ROOT
from playwright.sync_api import sync_playwright
ax=open(__import__('os').environ['AXE_PATH']).read()
with sync_playwright() as p:
    b=p.chromium.launch()
    for w in(1280,390):
        for u in('/','/shop/','/product/csp-f/','/teamwear/','/teamwear/design/','/fabric-colors/','/lookbook/','/about/','/contact/','/cart/','/checkout/','/faq/','/size-guide/','/terms-conditions/','/my-account/','/nope/'):
            g=b.new_context(viewport={'width':w,'height':850},reduced_motion='reduce').new_page();g.goto(B+u);g.wait_for_timeout(900);g.evaluate(ax)
            r=g.evaluate('axe.run({runOnly:["wcag2a","wcag2aa","wcag21aa","wcag22aa","best-practice"]}).then(r=>r.violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes[0].target.join(),v.nodes[0].failureSummary.slice(0,170)]))')
            ov=g.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth')
            if r or ov: print(w,u,ov,r)
    for w in(390,360):
        g=b.new_page(viewport={'width':w,'height':800});g.goto(B+'/product/csp-f/');print(w,'pdp overflow',g.evaluate('document.documentElement.scrollWidth-document.documentElement.clientWidth'))
    g=b.new_page(viewport={'width':1440,'height':860});g.goto(B+'/');g.wait_for_timeout(800);print(g.evaluate('[...document.querySelectorAll("button,a")].filter(e=>!e.textContent.trim()&&!e.getAttribute("aria-label")&&!e.closest("[aria-hidden]")).map(e=>e.outerHTML.slice(0,120))'))
    b.close()
    # the 3D tabs, open
    from settings import GL
    b=p.chromium.launch(args=GL)
    for w in(1280,390):
        g=b.new_context(viewport={'width':w,'height':850},reduced_motion='reduce').new_page();g.goto(B+'/product/csp-f/');g.click('#pm-view');g.wait_for_selector('.v3-load.is-done',state='attached',timeout=90000);g.wait_for_timeout(700);g.evaluate(ax)
        for t in('view','fabric'):
            g.click('#pm-'+t);g.wait_for_timeout(700);print(w,t,g.evaluate('axe.run({runOnly:["wcag2a","wcag2aa","wcag21aa","wcag22aa","best-practice"]}).then(r=>r.violations.map(v=>[v.id,v.impact,v.nodes.length,v.nodes[0].target.join(),v.nodes[0].failureSummary.slice(0,200)]))'))
    b.close()
