"""Practice area re-tag, step 1: fetch each firm's own website (home page plus up to two
services pages) and save the text. Input firms.json = rows of
  select id, full_name, slug, website, practice_areas, entity_type, is_barrister from lawyers where status='live'
Output crawl.jsonl. Run 2026-12-04: 1,058 sites, about 4 minutes. Step 2 is retag_classify.py."""
import json,re,sys,html,concurrent.futures as cf,urllib.parse as u,httpx
UA="AussieLawyerDirectory/1.0 (directory listing verification; hello@aussielawyerdirectory.com.au)"
firms=[f for f in json.load(open('firms.json')) if f['website']]
def text(h):
    h=re.sub(r'(?is)<(script|style|noscript|svg)[^>]*>.*?</\1>',' ',h)
    t=re.sub(r'(?s)<[^>]+>',' ',h); return re.sub(r'\s+',' ',html.unescape(t)).strip()
def get(c,url):
    try:
        r=c.get(url,timeout=12,follow_redirects=True)
        if r.status_code==200 and 'html' in r.headers.get('content-type',''): return r
    except Exception as e: return None
def work(f):
    out={'id':f['id'],'site':f['website'],'pages':[]}
    with httpx.Client(headers={'User-Agent':UA},verify=False) as c:
        r=get(c,f['website'])
        if not r: out['err']=1; return out
        base=str(r.url); host=u.urlparse(base).netloc
        title=re.search(r'(?is)<title[^>]*>(.*?)</title>',r.text); desc=re.search(r'(?is)<meta[^>]+name=["\']description["\'][^>]+content=["\'](.*?)["\']',r.text)
        out['final']=base; out['title']=html.unescape(title.group(1).strip())[:300] if title else ''; out['desc']=html.unescape(desc.group(1))[:500] if desc else ''
        out['pages'].append(text(r.text)[:20000])
        links=[]
        for m in re.finditer(r'(?is)<a[^>]+href=["\']([^"\'#]+)["\'][^>]*>(.*?)</a>',r.text):
            href=u.urljoin(base,m.group(1)); a=text(m.group(2)).lower()
            if u.urlparse(href).netloc!=host: continue
            links.append((href,a))
        out['nav']=sorted({a for _,a in links if 2<len(a)<45})[:150]
        seen=set()
        for href,a in links:
            if re.search(r'service|practice|expertise|what-we-do|areas|our-law',href.lower()+' '+a) and href.rstrip('/')!=base.rstrip('/') and href not in seen and len(seen)<2:
                seen.add(href); r2=get(c,href)
                if r2: out['pages'].append(text(r2.text)[:15000])
    return out
with cf.ThreadPoolExecutor(24) as ex, open('crawl.jsonl','w') as o:
    n=0
    for res in ex.map(work,firms):
        o.write(json.dumps(res)+'\n'); n+=1
        if n%100==0: print(n,flush=True)
print('done')
