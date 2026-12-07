"""Flag visible same-scale jump cuts (same speaker, same punch-in, no cutaway covering either side).
Reads plan_log.txt (segNN pNN who ... xS.SS lines) + props.json; cutaway types from short.json `cutaway_types`.
usage: scale_jump_scan.py SHORT_DIR   (after plan.py)"""
import json,re,sys
d=sys.argv[1]; pl=json.load(open(f'{d}/props.json',encoding='utf-8'))
segs=[]
for l in open(f'{d}/plan_log.txt',encoding='utf-8'):
    m=re.match(r'\s+seg(\d+) p(\d+) (\w+) \w+\s+([\d.]+)-\s*([\d.]+) src ([\d.]+) x([\d.]+)',l)
    if m: segs.append(dict(seg=int(m[1]),p=int(m[2]),who=m[3],t0=float(m[4]),t1=float(m[5]),sc=float(m[7])))
cut=[(c['from']/30,(c['from']+c['frames'])/30) for c in pl['mgs'] if c['type'] in set(json.load(open(f'{d}/short.json',encoding='utf-8')).get('cutaway_types',[]))]
hid=lambda s: any(x<=s['t0']+.05 and s['t1']-.05<=y for x,y in cut)
print(d,[(a['seg'],b['seg'],f"p{a['p']}->p{b['p']}",a['sc']) for a,b in zip(segs,segs[1:]) if a['sc']==b['sc'] and a['who']==b['who'] and not(hid(a) or hid(b))])
