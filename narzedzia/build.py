import json,math,re,collections
d=json.load(open('raw.json'));G=json.load(open('geo.json'))
t=open('/home/claude/malta-2027/dane.js',encoding='utf8').read();D=json.JSONDecoder().raw_decode(t[t.index('{'):])[0]
km=lambda a,b:math.hypot(a[0]-b[0],(a[1]-b[1])*.81)*111.2
H=json.load(open('hotel.json'))
places={k:v['ll'] for k,v in D['P'].items()};places['hotel']=H
keep=set(c for c in G if any(km(G[c],p)<1.05 for p in places.values()))
for p in places.values(): keep|=set(sorted(G,key=lambda c:km(G[c],p))[:3])
hub=[[35.8944,14.5074],[35.9885,14.3288],[36.0255,14.2955],[36.0445,14.2405],[35.91,14.4257],[35.883,14.3985],[35.9515,14.4155],[35.9015,14.4765]]
keep|=set(c for c in G if any(km(G[c],p)<.6 for p in hub))
# piątek: strona pokazuje 1 stycznia, więc bierzemy zwykły dzień roboczy
def days(r,l):
    return l
L=[];use=set()
for r,v in d['R'].items():
    dirs=collections.defaultdict(list)
    for x in v: dirs[x[0]].append(x)
    for dr,xs in dirs.items():
        sat=[x for x in xs if '6' in x[1]] ; 
        for x in xs:
            dn=x[1]
            if dn=='5': continue
            if any(y in dn for y in '1234') and '5' not in dn: dn=dn+'5'
            idx=[i for i,c in enumerate(x[2]) if c in keep]
            if len(idx)<2: continue
            pat={};tr=[]
            for s in x[3]:
                abs_=[];p=None
                for q in s.split(','):
                    if q=='': abs_.append(None);continue
                    p=int(q) if p is None else p+int(q);abs_.append(p)
                b=[abs_[i] for i in idx]
                if sum(q is not None for q in b)<2: continue
                st0=next(q for q in b if q is not None);p=st0;k=[]
                for q in b:
                    if q is None:k.append('-')
                    else:k.append(str(q-p));p=q
                k=' '.join(k);tr.append((st0,pat.setdefault(k,len(pat))))
            tr.sort();st=[x[2][i] for i in idx];use|=set(st)
            L.append([r,''.join(sorted(dn)),' '.join(st),list(pat),' '.join(f'{a}'+(f':{p}' if p else '') for a,p in tr)])
out={'L':L,'S':{c:[d['N'][c],round(G[c][0],5),round(G[c][1],5)] for c in sorted(use,key=int)},'H':H,'od':'2026-12-29'}
s='const BUS='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n'
open('/home/claude/malta-2027/rozklad.js','w',encoding='utf8').write(s);print(len(s),len(L),len(use),sorted({x[0]+' '+x[1] for x in L}))
