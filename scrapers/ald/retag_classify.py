"""Practice area re-tag, step 2: score each firm against keyword rules (title and menu count
most, body text least) plus strict rules on the firm name, and write retag.json {id: [slugs]}.
Generalists keep general-practice; boutiques and barristers lose it. Then update lawyers.practice_areas
and recount practice_areas.listing_count. First run 2026-12-04 changed 1,099 firms."""
import json,re,collections,sys
RULES={
 'family-lawyers':[r'family law',r'family lawyers?',r'separation',r'parenting (orders|arrangements|matters)',r'property settlements?',r'de facto',r'consent orders'],
 'divorce-lawyers':[r'divorce'],
 'child-custody-lawyers':[r'child custody',r'custody',r'parenting orders',r'children.s matters',r'child support'],
 'criminal-lawyers':[r'criminal (law|lawyers?|defence|matters|charges)',r'bail applications?',r'assault charges',r'drug (offences|charges)',r'criminal'],
 'traffic-lawyers':[r'traffic (law|lawyers?|offences|matters)',r'drink driving',r'drug driving',r'licence (appeals?|suspension)',r'\bdui\b'],
 'conveyancers':[r'conveyanc\w+'],
 'property-lawyers':[r'property law',r'property lawyers?',r'real estate law',r'leasing',r'leases',r'property (transactions|development|disputes)',r'conveyanc\w+',r'strata'],
 'wills-estates-lawyers':[r'wills?\b(?=.{0,25}(estate|probate|power))',r'wills (and|&) estates',r'probate',r'estate (planning|administration)',r'powers? of attorney',r'deceased estates?',r'succession'],
 'estate-dispute-lawyers':[r'contest\w* (a |the )?wills?',r'will disputes?',r'estate (disputes?|litigation)',r'family provision',r'challeng\w+ (a |the )?will',r'inheritance disputes?'],
 'personal-injury-lawyers':[r'personal injur\w+',r'injury (law|lawyers?|claims?|compensation)',r'motor vehicle accidents?',r'public liability',r'tpd',r'car accident'],
 'compensation-lawyers':[r'compensation (law|lawyers?|claims?)',r'personal injur\w+',r'superannuation claims?',r'tpd claims?',r'compensation'],
 'workers-compensation-lawyers':[r'workers.? compensation',r'work ?cover',r'work(place)? injur\w+',r'workers comp'],
 'medical-negligence-lawyers':[r'medical negligence',r'medical malpractice',r'clinical negligence'],
 'employment-lawyers':[r'employment (law|lawyers?|contracts?|disputes?)',r'unfair dismissal',r'workplace (law|relations|disputes?|investigations?)',r'industrial relations',r'general protections',r'redundanc\w+'],
 'immigration-lawyers':[r'immigration',r'migration (law|lawyers?|agents?|services)',r'visas?\b',r'citizenship'],
 'commercial-lawyers':[r'commercial (law|lawyers?|litigation|agreements?|contracts?|transactions|leas\w+)',r'corporate (law|advisory|governance)',r'mergers',r'commercial'],
 'business-lawyers':[r'business (law|lawyers?|sales?|purchases?|structur\w+|succession|advice|contracts?)',r'buying (or|and) selling (a )?business',r'sale of business',r'small business',r'partnership agreements?',r'shareholder'],
 'contract-lawyers':[r'contract (law|lawyers?|disputes?|drafting|review)',r'contracts? (drafting|review|disputes?)',r'terms and conditions'],
 'litigation-lawyers':[r'litigation',r'dispute resolution',r'court (proceedings|representation)',r'civil disputes?'],
 'debt-recovery-lawyers':[r'debt (recovery|collection)',r'recover\w* debts?',r'statutory demands?'],
 'construction-lawyers':[r'building (and|&) construction',r'construction (law|lawyers?|disputes?|contracts?)',r'building disputes?',r'security of payment'],
 'franchise-lawyers':[r'franchis\w+'],
 'tenancy-lawyers':[r'tenanc\w+',r'retail leas\w+',r'commercial leas\w+'],
 'ip-lawyers':[r'intellectual property',r'trade ?marks?',r'patents?',r'copyright'],
 'tax-lawyers':[r'tax (law|lawyers?|disputes?|advice|planning)',r'taxation',r'\bato\b'],
 'insolvency-lawyers':[r'insolvenc\w+',r'bankruptc\w+',r'liquidat\w+',r'restructuring'],
 'elder-lawyers':[r'elder (law|abuse)',r'aged care',r'retirement villages?',r'guardianship'],
 'planning-environment-lawyers':[r'planning (law|and environment|& environment|permits?|appeals?)',r'environment(al)? law',r'town planning',r'development (applications?|approvals?)',r'land and environment'],
 'administrative-lawyers':[r'administrative law',r'tribunals?\b',r'judicial review',r'\b(ncat|vcat|qcat|sacat|aat|art)\b',r'professional (discipline|conduct)',r'government law'],
 'defamation-lawyers':[r'defamation',r'media law',r'reputation management'],
 'mediators':[r'mediat(ion|ors?)',r'arbitrat\w+',r'family dispute resolution',r'collaborative (law|practice)'],
 'notary-public':[r'notar(y|ies|ial)'],
 'barristers':[r'barristers?',r'chambers',r'\bcounsel\b',r'\b[sq]c\b'],
}
RX={k:[re.compile(p,re.I) for p in v] for k,v in RULES.items()}
IMPLY={'divorce-lawyers':['family-lawyers'],'child-custody-lawyers':['family-lawyers'],'family-lawyers':['divorce-lawyers','child-custody-lawyers'],
 'workers-compensation-lawyers':['compensation-lawyers'],'medical-negligence-lawyers':['compensation-lawyers','personal-injury-lawyers'],'personal-injury-lawyers':['compensation-lawyers'],
 'conveyancers':['property-lawyers'],'estate-dispute-lawyers':['wills-estates-lawyers'],'commercial-lawyers':['business-lawyers'],'business-lawyers':['commercial-lawyers']}
ORDER=list(RULES)
def score(strong,nav,body):
    sc={}
    for k,rxs in RX.items():
        s=sum(3 for r in rxs if r.search(strong))
        s+=sum(2 for r in rxs if any(r.search(a) for a in nav))
        b=sum(len(r.findall(body)) for r in rxs)
        s+=min(b,6)*0.5
        sc[k]=s
    return sc
def tags(sc,thr=3.0,maxn=10):
    hit=[k for k in sorted(sc,key=lambda k:-sc[k]) if sc[k]>=thr][:maxn]
    out=list(hit)
    for k in hit:
        for i in IMPLY.get(k,[]):
            if i not in out: out.append(i)
    return out
# strict name rules (word-level, on firm name)
NAME=[(r'famil(y|ies) law|family lawyers?|divorce|matrimonial','family-lawyers'),(r'divorce','divorce-lawyers'),(r'criminal|defen[cs]e lawyers?','criminal-lawyers'),(r'traffic|drink driving|\bdui\b','traffic-lawyers'),
 (r'conveyanc','conveyancers'),(r'property (law|lawyers?|solicitors?)','property-lawyers'),(r'\bwills?\b|probate|estate (law|lawyers?|planning)|succession','wills-estates-lawyers'),
 (r'injur|accident|compensation','personal-injury-lawyers'),(r'compensation','compensation-lawyers'),(r'workers.? comp|work ?cover','workers-compensation-lawyers'),(r'medical negligence','medical-negligence-lawyers'),
 (r'employment|workplace|industrial relations','employment-lawyers'),(r'immigration|migration|visa','immigration-lawyers'),(r'commercial|corporate','commercial-lawyers'),(r'business (law|lawyers?)','business-lawyers'),
 (r'litigation|dispute','litigation-lawyers'),(r'debt recover|mercantile|collections','debt-recovery-lawyers'),(r'construction|building law','construction-lawyers'),(r'franchis','franchise-lawyers'),
 (r'intellectual property|\bip\b|patent|trade ?mark|copyright','ip-lawyers'),(r'\btax','tax-lawyers'),(r'insolven|bankrupt','insolvency-lawyers'),(r'elder law|aged care','elder-lawyers'),
 (r'planning|environment','planning-environment-lawyers'),(r'defamation|media law','defamation-lawyers'),(r'mediat|arbitrat','mediators'),(r'notar','notary-public'),(r'barrister|chambers|\b[sq]\.?c\.?$|counsel','barristers')]
NAMERX=[(re.compile(p,re.I),t) for p,t in NAME]
def name_tags(n):
    out=[]
    for r,t in NAMERX:
        if r.search(n) and t not in out: out.append(t)
    for k in list(out):
        for i in IMPLY.get(k,[]):
            if i not in out: out.append(i)
    return out
if __name__=='__main__':
    firms={f['id']:f for f in json.load(open('firms.json'))}
    crawl={}
    for l in open('crawl.jsonl'):
        c=json.loads(l); crawl[c['id']]=c
    res={};stat=collections.Counter()
    for id,f in firms.items():
        c=crawl.get(id); web=[]
        if c and c.get('pages'):
            host=re.sub(r'^www\.','',re.sub(r'https?://','',c.get('final','')).split('/')[0])
            orig=re.sub(r'^www\.','',re.sub(r'https?://','',c['site']).split('/')[0])
            body=' '.join(c['pages'])
            parked=len(body)<300 or re.search(r'domain (is )?for sale|buy this domain|parked|godaddy|coming soon|account suspended',body[:1500],re.I)
            if parked: stat['parked']+=1
            elif not re.search(r'law|legal|solicitor|barrister|conveyanc|notary|mediat|migration',body,re.I): stat['notlaw']+=1
            else:
                web=tags(score((c.get('title','')+' '+c.get('desc','')),c.get('nav',[]),body)); stat['web_ok']+=1
        elif c: stat['fetch_fail']+=1
        nm=name_tags(f['full_name'])
        old=[t for t in f['practice_areas'] if t!='general-practice']
        final=[]
        for t in nm+web+old:
            if t not in final: final.append(t)
        if f.get('is_barrister') and 'barristers' not in final: final.insert(0,'barristers')
        spec=[t for t in final if t not in('barristers','mediators','notary-public')]
        # generalists keep the general-practice tag; boutiques (one or two fields) and barristers do not
        fam={'family-lawyers','divorce-lawyers','child-custody-lawyers'}
        groups=len({('fam' if t in fam else 'inj' if t in('personal-injury-lawyers','compensation-lawyers','workers-compensation-lawyers','medical-negligence-lawyers') else 'prop' if t in('property-lawyers','conveyancers','tenancy-lawyers') else 'biz' if t in('commercial-lawyers','business-lawyers','contract-lawyers') else t) for t in spec})
        final=final[:11]
        if not final or (groups>=3) : final.append('general-practice')
        elif not spec and 'barristers' not in final: final.append('general-practice')
        res[id]=final
        stat['changed' if sorted(final)!=sorted(f['practice_areas']) else 'same']+=1
        stat['src_web' if web else 'src_name' if nm else 'src_none']+=1
    print(stat)
    c=collections.Counter(t for v in res.values() for t in v)
    for k,v in c.most_common(): print(v,k)
    print('gp_only',sum(1 for v in res.values() if v==['general-practice']))
    json.dump(res,open('retag.json','w'))
    import random
    random.seed(4)
    for id in random.sample([i for i in res if crawl.get(i,{}).get('pages')],14):
        print(firms[id]['full_name'],'|',firms[id]['website'],'->',res[id])
