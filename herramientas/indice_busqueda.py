# Genera buscar.json: nombres de locales de cada zona del mapa, para que el buscador
# pueda decir «está en otra zona» cuando en la tuya no hay resultados. Solo nombres.
import json,glob,re,os
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KIND=('bar','pub','nightclub','restaurant','fast_food','cafe','ice_cream')
out={}
files={'centro':'pamplona.json'}
for f in sorted(glob.glob(os.path.join(D,'zonas','*.json'))):files[os.path.basename(f)[:-5]]=os.path.relpath(f,D)
for z,f in files.items():
    d=json.load(open(os.path.join(D,f),encoding='utf-8'))
    names=set()
    for p in d.get('POI',[]):
        a=p.get('a','');n=(p.get('n') or '').strip()
        if n and (a in KIND or a.startswith('shop:')):names.add(n)
    out[z]=names
# locales escritos a mano en index.html (están en el centro)
s=open(os.path.join(D,'index.html'),encoding='utf-8').read()
i=s.index('const V=[')
for l in s[i:].split('\n')[1:]:
    m=re.match(r""" \[(['"])(.+?)\1,""",l)
    if not m:break
    out['centro'].add(m.group(2).replace("\\'","'"))
json.dump({z:sorted(v) for z,v in out.items()},open(os.path.join(D,'buscar.json'),'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
print({z:len(v) for z,v in out.items()},os.path.getsize(os.path.join(D,'buscar.json')),'bytes')
