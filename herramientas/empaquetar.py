#!/usr/bin/env python3
"""Kalean · aligera lo que se descarga al abrir la web.
   Ejecutar desde la raíz del repositorio SIEMPRE que cambien pamplona.json, zonas/*.json o tex/*.jpg:
       python3 herramientas/empaquetar.py
   Crea mapa/*.json (mismos datos, escritos de forma más corta) y tex/*.webp. Comprueba que no se pierde nada."""
import json,glob,os,sys,hashlib
def d10(a):
    o=[];px=pz=0
    for i in range(0,len(a),2):
        x=round(a[i]*10);z=round(a[i+1]*10);o+=[x-px,z-pz];px,pz=x,z
    return o
def u10(a):
    o=[];x=z=0
    for i in range(0,len(a),2):
        x+=a[i];z+=a[i+1];o+=[x/10,z/10]
    return o
def rn(n):
    o=[];i=0;p=0
    while i<len(n):
        j=i
        while j+1<len(n) and n[j+1]==n[j]+1:j+=1
        o+=[n[i]-p,j-i];p=n[j];i=j+1
    return o
def unrn(a):
    o=[];p=0
    for i in range(0,len(a),2):
        s=p+a[i];o+=list(range(s,s+a[i+1]+1));p=s+a[i+1]
    return o
def pares(v):return isinstance(v,list) and len(v)%2==0 and all(isinstance(x,(int,float)) for x in v) and all(abs(x*10-round(x*10))<1e-6 for x in v)
def pack(D):
    Z=dict(D);Z['_z']=1
    for k in('RN','T','L'):
        assert pares(D[k]),k;Z[k]=d10(D[k])
    cols={}
    Z['B']=[];ox=oz=0
    for b in D['B']:
        assert pares(b['o']);o=d10(b['o']);x,z=o[0],o[1];o[0]-=ox;o[1]-=oz;ox,oz=x,z
        e=[o,b.get('h'),b.get('k')];r={k:v for k,v in b.items() if k not in('o','h','k')}
        if r:e.append(r)
        Z['B'].append(e)
    Z['A']={k:[d10(f) if pares(f) else {'r':f} for f in L] for k,L in D['A'].items()}
    Z['R']=[[rn(r['n']),{k:v for k,v in r.items() if k!='n'}] for r in D['R']]
    return Z
def unpack(Z):
    D={k:v for k,v in Z.items() if k!='_z'}
    for k in('RN','T','L'):D[k]=u10(Z[k])
    D['B']=[];ox=oz=0
    for e in Z['B']:
        o=list(e[0]);o[0]+=ox;o[1]+=oz;ox,oz=o[0],o[1];b={'h':e[1],'k':e[2],'o':u10(o)}
        for k in('h','k'):
            if b[k] is None:del b[k]
        if len(e)>3:b.update(e[3])
        D['B'].append(b)
    D['A']={k:[f['r'] if isinstance(f,dict) else u10(f) for f in L] for k,L in Z['A'].items()}
    D['R']=[dict(r[1],n=unrn(r[0])) for r in Z['R']]
    return D
def main():
    os.makedirs('mapa',exist_ok=True)
    for f in['pamplona.json']+sorted(glob.glob('zonas/*.json')):
        D=json.load(open(f,encoding='utf-8'));Z=pack(D);assert unpack(json.loads(json.dumps(Z)))==D,'no coincide '+f
        n='mapa/'+('centro' if f=='pamplona.json' else os.path.basename(f)[:-5])+'.json'
        json.dump(Z,open(n,'w',encoding='utf-8'),separators=(',',':'),ensure_ascii=False);print(f,os.path.getsize(f)//1024,'->',n,os.path.getsize(n)//1024,'K')
    from PIL import Image
    for f in sorted(glob.glob('tex/*.jpg')):
        im=Image.open(f).convert('RGB');g=f[:-4]+'.webp';b=os.path.basename(f)
        if b.startswith('orto_') and not b.endswith('_s.jpg'):continue
        im.save(g,'WEBP',quality=80 if b.startswith('orto') else 90 if '_n' in b else 84,method=6)
        if os.path.getsize(g)>os.path.getsize(f)*.97:im.save(g,'WEBP',quality=70,method=6)
if __name__=='__main__':main()
