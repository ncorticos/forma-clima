import re,glob,json,csv,math
from expand import terms
d={}
for fn in glob.glob('work/*.kml'):
 for block in open(fn,errors='ignore').read().split('<Placemark>'):
  m=re.search(r'URL https://climate.onebuilding.org/([^<]+?\.zip)',block)
  c=re.search(r'<coordinates>([^<]+)',block)
  if not m or not c:continue
  url=m[1];lon,lat,h=map(float,c[1].strip().split(',')[:3])
  k=url.split('_TMYx')[0]
  if k not in d or url.endswith('2011-2025.zip'):d[k]=[lat,lon,h,url]
print(len(d));json.dump(list(d.values()),open('outputs/pro/stations.json','w'))
print(min(d.values(),key=lambda x:math.hypot(x[0]-38.72,x[1]+9.14)))
b={}
for i,t in enumerate(terms):
 for x in json.load(open(f'work/vern/{i}.json'))['results']:
  key=x['doi'] or x['id']
  if key not in b:b[key]=[x['title'],x['publication_year'],' | '.join(v['author']['display_name'] or '?' for v in x['authorships']),x['cited_by_count'],key,x['open_access']['oa_url'],'']
  b[key][-1]+=t+' / '
print(len(b))
with open('outputs/pro/vernacular.csv','w',encoding='utf-8-sig') as f:
 w=csv.writer(f,delimiter=';');w.writerow(['Título','Ano','Autores','Citações','URL','Acesso aberto','Pesquisa']);w.writerows(sorted(b.values(),key=lambda x:-x[3]))
