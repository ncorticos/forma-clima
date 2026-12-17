"""Gera ficheiros estáticos a partir dos EPW TMYx. Python 3.11+, sem dependências."""
import argparse,calendar,concurrent.futures,gzip,hashlib,io,json,math,os,struct,subprocess,sys,threading,time,zipfile
from pathlib import Path
from urllib.parse import quote
ROOT=Path(__file__).resolve().parent
STATIONS=json.loads((ROOT/'stations.json').read_text())
TARGET=ROOT/'epw'
lock=threading.Lock()
last=0
def uid(s):
 return hashlib.sha256(s[3].encode()).hexdigest()[:16]
def fetch(s):
 global last
 with lock:
  time.sleep(max(0,last+.5-time.monotonic()));last=time.monotonic()
 assert s[3].startswith('WMO_Region_') and '..' not in s[3]
 url='https://climate.onebuilding.org/'+quote(s[3],safe='/%.-_')
 z=subprocess.check_output(['curl','-fsS','--max-time','35','--max-filesize','12000000','--retry','1',url])
 with zipfile.ZipFile(io.BytesIO(z)) as f:
  return f.read(next(v for v in f.infolist() if v.filename.lower().endswith('.epw') and v.file_size<8000000))
def pack(raw):
 lines=raw.strip().splitlines();header=lines[0].decode('utf-8','replace')
 assert header.startswith('LOCATION,') and len(lines)==8768
 rows=[r.split(b',') for r in lines[8:]]
 minute=int(rows[0][4]);assert minute in (0,30,60)
 meta=[header,[],[],minute];payload=bytearray()
 i=0
 for month in range(1,13):
  year=int(rows[i][0])
  assert 1000<=year<=9999
  meta[1].append(year)
  for day in range(1,calendar.monthrange(2001,month)[1]+1):
   for hour in range(1,25):
    r=rows[i]
    if int(r[0])!=year or int(r[1])!=month or int(r[2])!=day or int(r[3])!=hour or int(r[4])!=minute:raise ValueError('calendário')
    i+=1
 for col in (6,8,13,14,15,20,21):
  v=[float(r[col]) for r in rows]
  if col in (13,14,15) and not (min(v)>=0 and max(v)<9999):raise ValueError('radiação')
  if col==6 and not (min(v)>-100 and max(v)<99):raise ValueError('temperatura')
  scale=next(t for t in (1,10,100,1000) if all(abs(t*x-round(t*x))<1e-6 for x in v))
  a=[round(x*scale) for x in v];low=min(a);width=max(1,((max(a)-low).bit_length()+7)//8)
  meta[2].append([scale,low,width])
  for j in range(width):
   payload.extend(((x-low)>>(8*j))&255 for x in a)
 return gzip.compress(json.dumps(meta,separators=(',',':')).encode()+b'\n'+payload,compresslevel=7,mtime=0)
def work(s):
 k=uid(s);dst=TARGET/(k+'.bin.gz')
 if dst.is_file() or (TARGET/(k+'.epw.gz')).is_file():return
 try:
  compressed=pack(fetch(s));tmp=dst.with_suffix('.tmp');tmp.write_bytes(compressed);tmp.replace(dst)
 except Exception as e: print('Indisponível',s[3],str(e),file=sys.stderr,flush=True)
def index():
 files=[];size=0;limit=940_000_000
 for suffix in ('.epw.gz','.bin.gz'):
  for s in STATIONS:
   f=TARGET/(uid(s)+suffix)
   if not f.exists():continue
   n=f.stat().st_size
   if size+n>limit:raise SystemExit('Excedido o orçamento do Pages. Sem publicação parcial.')
   files.append([s[0],s[1],f.name,s[3].split('_TMYx')[0].split('.')[-1],s[3].split('_TMYx')[-1].removesuffix('.zip').strip('.')])
   size+=n
 if not files:raise SystemExit('Sem dados EPW')
 (ROOT/'tmyx.json').write_text(json.dumps(files,separators=(',',':')))
 print(len(files),'estações em',size,'bytes')
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--global-catalog',action='store_true');p.add_argument('--limit',type=int);args=p.parse_args()
 TARGET.mkdir(exist_ok=True)
 if args.global_catalog:
  todo=[s for s in STATIONS if not any((TARGET/(uid(s)+suffix)).exists() for suffix in ('.epw.gz','.bin.gz'))]
  with concurrent.futures.ThreadPoolExecutor(5) as pool:
   for i,_ in enumerate(pool.map(work,todo[:args.limit])):
    if i%250==0:print(i,'/',len(todo),flush=True)
 index()
