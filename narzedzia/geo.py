import json,re,unicodedata,math,collections
d=json.load(open('raw.json'));S=json.load(open('/tmp/mm/melamur/app/src/main/assets/stops.json'))
def nz(s):
    s=s.replace('ħ','h').replace('Ħ','h').lower();s=unicodedata.normalize('NFD',s);s=''.join(c for c in s if c.isalnum() or c==' ');return s.strip()
ix=collections.defaultdict(list)
for s in S:
    n=nz(s['name'].split(' - ')[-1]);ix[n].append((s['lat'],s['lon'],s['name']));
    m=re.sub(r' (bay )?[0-9a-z]?\d*$','',n)
    if m!=n: ix[m].append((s['lat'],s['lon'],s['name']))
km=lambda a,b:math.hypot(a[0]-b[0],(a[1]-b[1])*.81)*111.2
def cand(c):
    n=nz(d['N'][c]);r=ix.get(n)
    if not r: r=ix.get(re.sub(r' (bay )?[0-9a-z]?\d*$','',n))
    return r or []
votes=collections.defaultdict(collections.Counter)
for r,v in d['R'].items():
    for x in v:
        seq=[(c,cand(c)) for c in x[2]];seq=[(c,k) for c,k in seq if k]
        best=[(0,None)]*len(seq[0][1]);bt=[]
        for i in range(1,len(seq)):
            nb=[]
            for q in seq[i][1]:
                nb.append(min((best[j][0]+km(p,q)**1.5,j) for j,p in enumerate(seq[i-1][1])))
            bt.append(nb);best=nb
        j=min(range(len(best)),key=lambda j:best[j][0])
        for i in range(len(seq)-1,-1,-1):
            votes[seq[i][0]][seq[i][1][j]]+=1
            if i: j=bt[i-1][j][1]
G={c:v.most_common(1)[0][0] for c,v in votes.items()}
print(len(d['N']),len(G),'brak:',[(c,d['N'][c]) for c in d['N'] if c not in G][:60])
# skoki
for r,v in d['R'].items():
    x=v[0];p=None
    for c in x[2]:
        if c in G:
            if p and km(G[p],G[c])>4: print('skok',r,d['N'][p],d['N'][c],round(km(G[p],G[c]),1))
            p=c
json.dump(G,open('geo.json','w'))
