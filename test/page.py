import json, threading, http.server, functools, os, sys
from playwright.sync_api import sync_playwright
os.chdir(os.path.join(os.path.dirname(__file__),'..','public'))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
U=f'http://127.0.0.1:{srv.server_port}/index.html'
G={"name":"Acme CRM","site":"acme.test","summary":"A made-up app for testing.","jobs":[{"id":"read","label":"Read contacts <b>x</b>","asks":"contacts.read","kind":"review","first":{"when":"Same day","limit":"Ten users.","s":"a"},"stages":[{"t":"App review","lo":5,"hi":10,"u":"bd","s":"a"},{"t":"Unsourced","lo":1,"hi":3,"u":"wk","s":"zz"}],"note":"Needs a video.","s":"a"},{"id":"write","label":"Write contacts","asks":"contacts.write","kind":"none","first":{"when":"Same day","limit":"None.","s":"b"},"stages":[],"note":"","s":"b"}],
"split":{"agent":["Draft <i>it</i>"],"you":["Sign in"]},"steps":[{"t":f"Step {i}","d":"Do it","who":"You","min":[5,10],"s":"a"} for i in range(4)],"blockers":[{"q":"It fails","why":"Because","do":"Fix it","s":"a"}],"message":{"to":"Reviewer","text":"Hi <script>alert(1)</script>"},"unknown":["Cost"],"sources":[{"id":"a","t":"Docs","u":"https://docs.acme.test/oauth"},{"id":"b","t":"Made up","u":"https://docs.acme.test/ghost"}]}
C={"checks":[{"id":1,"verdict":"supported","note":"ok","url":"https://docs.acme.test/oauth"},{"id":2,"verdict":"contradicted","note":"Says 20 users.","url":"javascript:alert(1)"}]}
MOCK="""(()=>{const G=%s,C=%s,mode=%s;const D=window.__db={};
const sample=async(p,o)=>{await new Promise(r=>setTimeout(r,300));if(o.signal?.aborted)throw{code:'cancelled'};if(mode==='deny')throw{code:'not_granted'};o.onText?.({text:'x',delta:'x'});const chk=p.startsWith('You are checking');window.__opts=o;
 return {text:chk?(mode==='badcheck'?'sorry':JSON.stringify(C)):mode==='bad'?JSON.stringify({...G,sources:[]}):mode==='none'?'{"none":true,"reason":"No OAuth here."}':'Here you go: '+JSON.stringify(G),truncated:false,sources:chk?[]:[{url:'https://docs.acme.test/oauth?hl=en',title:'t'}]}};
sample.limits=async()=>({webSearch:mode!=='nosearch'});
const db={doc:p=>({set:async v=>{if(mode==='outsider')throw{code:'denied'};D[p]=v},get:async()=>({exists:!!D[p],data:()=>D[p]})})};
window.claude={use:async n=>n==='sample'?sample:n==='db'?db:null}})()"""
fails=[]
def ok(n,c):
    print(('pass ' if c else 'FAIL ')+n); 
    if not c: fails.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome')
    def page(mode=None,w=1280,h=900,**k):
        c=b.new_context(viewport={'width':w,'height':h},permissions=['clipboard-read','clipboard-write'],**k); c.route('**/fonts.g*/**',lambda r:r.abort())
        g=c.new_page(); g.errs=[]; g.on('pageerror',lambda e:g.errs.append(str(e)))
        if mode: g.add_init_script(MOCK%(json.dumps(G),json.dumps(C),json.dumps(mode)))
        g.goto(U); g.wait_for_selector('#chart .row'); return g
    g=page('ok'); ok('home lists every job',g.locator('#chart .row').count()==18)
    g.screenshot(path='../shots/home.png',full_page=True)
    g.fill('#launch','2027-06-30'); g.dispatch_event('#launch','change'); ok('far launch has nothing late',g.locator('.late-t').count()==0)
    g.fill('#q','history'); ok('search narrows',g.locator('#chart .row').count()==2)
    g.fill('#q',''); g.select_option('#kind','audit'); ok('filter works',g.locator('#chart .row').count()==1)
    for a in ['gmail','outlook','slack','hubspot','salesforce','notion','github','linkedin']:
        g.goto(U+'#'+a); g.wait_for_selector('.steps li'); 
        for i in range(g.locator('.jobs button').count()):
            g.locator('.jobs button').nth(i).click(); ok(f'{a} job {i} shows steps',g.locator('.steps li').count()>=3)
    g.goto(U+'#slack--history'); g.wait_for_timeout(100); g.screenshot(path='../shots/slack.png',full_page=True)
    g.click('[data-copy=msg]'); ok('copy message',' channels:history' in g.evaluate('navigator.clipboard.readText()'))
    g.click('[data-copy=brief]'); t=g.evaluate('navigator.clipboard.readText()'); ok('brief for agent','Stop and hand over' in t and 'docs.slack.dev' in t)
    g.click('[data-slack]'); ok('slack needs a name','name first' in g.inner_text('#slackout')); g.fill('#sname','My & Bot'); g.fill('#sredir','https://auth.example.com/cb'); g.click('[data-slack]')
    from urllib.parse import urlparse,parse_qs
    m=json.loads(parse_qs(urlparse(g.get_attribute('#slackout a','href')).query)['manifest_json'][0]); ok('slack form is filled in',m['oauth_config']=={'redirect_urls':['https://auth.example.com/cb'],'scopes':{'bot':['channels:history']}} and m['display_information']['name']=='My & Bot')
    g.locator('[data-done]').first.check(); g.reload(); g.wait_for_selector('.steps li'); ok('ticked steps are remembered',g.locator('[data-done]').first.is_checked())
    g.goto(U+'#new'); g.wait_for_selector('#app'); g.fill('#app','slack.com'); g.click('.go'); g.wait_for_timeout(200); ok('known site opens the guide',True if 'slack' in g.url else False)
    g.goto(U+'#new'); g.wait_for_selector('#app'); g.fill('#app','Acme CRM'); g.click('.go'); g.wait_for_selector('.run'); g.screenshot(path='../shots/run.png'); g.wait_for_selector('.steps li',timeout=8000)
    t=g.inner_text('main'); ok('guide saved at its own link',g.url.endswith('#acme-crm') and 'guides/acme-crm' in g.evaluate('Object.keys(__db)'))
    ok('unsourced wait removed','had no source' in t and '1 to 3 weeks' not in t); ok('invented link flagged',"didn't appear" in t or 'didn’t appear' in t)
    ok('disputed claim shown','Disputed' in t and 'Says 20 users.' in t); ok('no script link',g.locator('a[href^="javascript"]').count()==0); ok('markup escaped','<b>x</b>' in t)
    ok('search was on',g.evaluate('__opts.webSearch')); g.screenshot(path='../shots/live.png',full_page=True)
    g.locator('.jobs button').nth(1).click(); ok('draft job switch',g.locator('.jobs button').nth(1).get_attribute('aria-pressed')=='true')
    g.click('[data-copy=link]'); g.wait_for_timeout(100); ok('link copied','#acme-crm' in g.evaluate('navigator.clipboard.readText()'))
    g.goto(U+'#gmail'); g.wait_for_selector('[data-test]'); g.click('[data-test]'); g.wait_for_selector('text=of our',timeout=8000); ok('self test scores','of our 7 key facts' in g.inner_text('main')); g.screenshot(path='../shots/test.png')
    ok('no script errors',not g.errs); print(g.errs)
    for m,w in [('bad','no sources'),('none','No OAuth here'),('deny','said no'),('nosearch','Web search')]:
        g=page(m); g.goto(U+'#new'); g.wait_for_selector('#app'); g.fill('#app','Acme'); g.click('.go'); g.wait_for_selector('.flag',timeout=8000); ok('refuses: '+m,w in g.inner_text('main')); ok('retry box is readable: '+m,g.evaluate("getComputedStyle(document.getElementById('app')).color")!='rgb(255, 255, 255)')
    g=page('badcheck'); g.goto(U+'#new'); g.fill('#app','Acme'); g.click('.go'); g.wait_for_selector('.steps li',timeout=8000); ok('failed check is admitted',"second check didn't finish" in g.inner_text('main'))
    g=page('outsider'); g.goto(U+'#new'); g.fill('#app','Acme'); g.click('.go'); g.wait_for_selector('.steps li',timeout=8000); g.click('[data-copy=link]'); g.wait_for_timeout(200); ok('outsider gets full text',g.evaluate('navigator.clipboard.readText()').startswith('# Acme'))
    g=page('ok'); g.goto(U+'#new'); g.fill('#app','Acme'); g.click('.go'); g.wait_for_selector('[data-stop]'); g.click('[data-stop]'); g.wait_for_selector('#app',timeout=5000); ok('stop works',True)
    # own server
    g=page(); ND="\n".join(json.dumps(x) for x in [{"t":"step","n":0},{"t":"open","url":"https://docs.acme.test/oauth","ok":True},{"t":"open","url":"https://docs.acme.test/gone","ok":False},{"t":"step","n":1},{"t":"guide","guide":G,"notes":["1 waiting time couldn't be found on the page cited, so it was removed."]},{"t":"step","n":2},{"t":"checks","checks":C["checks"]}])+"\n"
    g.route('**/api/research',lambda r:r.fulfill(status=200,content_type='application/x-ndjson',body=ND))
    g.goto(U+'#new'); g.fill('#app','Acme'); g.click('.go'); g.wait_for_selector('.steps li',timeout=8000); g.click('[data-copy=link]'); g.wait_for_timeout(300); L=g.evaluate('navigator.clipboard.readText()'); ok('link carries the guide','#x.' in L); print('link length',len(L))
    g2=page(); g2.goto(L); g2.wait_for_selector('.steps li'); ok('shared link opens elsewhere','Acme CRM' in g2.inner_text('h1') and 'Disputed' in g2.inner_text('main'))
    for w in (360,390,720,1280):
        for hsh in ('home','gmail--read','slack--history','evidence','new','how','salesforce--list'):
            g=page('ok',w=w); g.goto(U+'#'+hsh); g.wait_for_timeout(120); sw=g.evaluate('document.documentElement.scrollWidth'); 
            if sw>w: ok(f'fits {w} {hsh} ({sw})',False)
            if w==390: g.screenshot(path=f'../shots/m-{hsh}.png',full_page=True)
    g=page('ok'); g.goto(U+'#how'); g.wait_for_timeout(100); g.screenshot(path='../shots/how.png',full_page=True)
    g.goto(U+'#evidence'); g.wait_for_timeout(100); g.screenshot(path='../shots/evidence.png',full_page=True)
    g=page('ok',color_scheme='dark'); g.goto(U+'#gmail--read'); g.wait_for_timeout(100); g.screenshot(path='../shots/dark.png',full_page=True)
    b.close()
print('FAILED' if fails else 'ALL PASS',fails); sys.exit(bool(fails))
