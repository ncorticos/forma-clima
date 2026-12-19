from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
import io,zipfile,json,subprocess,pathlib,functools,urllib.parse,sys
root=pathlib.Path(__file__).resolve().parent
stations=json.loads((root/'stations.json').read_text())
@functools.lru_cache(maxsize=12)
def fetch(i):
 path=stations[i][3]
 assert path.startswith('WMO_Region_') and '..' not in path
 url='https://climate.onebuilding.org/'+urllib.parse.quote(path,safe='/.-_%')
 raw=subprocess.check_output(['curl','-fsS','--max-time','35','--max-filesize','12000000',url])
 with zipfile.ZipFile(io.BytesIO(raw)) as z:
  entry=next(v for v in z.infolist() if v.filename.lower().endswith('.epw') and v.file_size<8000000)
  return z.read(entry)
class Handler(BaseHTTPRequestHandler):
 def do_GET(self):
  if self.headers.get('Host') not in ['127.0.0.1:8766','localhost:8766'] or self.headers.get('Sec-Fetch-Site')=='cross-site' and self.path.startswith('/epw/'):return self.send_error(403)
  p=self.path.split('?')[0].lstrip('/') or 'index.html'
  try:
   if p.startswith('modelos/') and p.endswith('.jpg') and p.count('/')==1 and (root/p).is_file():data=(root/p).read_bytes();mime='image/jpeg'
   if p.startswith('modelos/') and p.endswith('.svg') and p.count('/')==1 and (root/p).is_file():data=(root/p).read_bytes();mime='image/svg+xml'
   elif p.startswith('epw/') and p[4:].isdigit() and int(p[4:])<len(stations):data=fetch(int(p[4:]));mime='text/plain'
   elif p in ['inter.woff2','Csc.epw.gz','Cwc.epw.gz','Dsd.epw.gz','index.html','thermal.js','vegetation.js','ambiente.js','ruido/lisboa-2020.json','ruido/lisboa-lden-2020.png','ruido/lisboa-ln-2020.png','context.js','north.json','validacao.html','formas.html','metodo15.md','patios.html','metodo14.md','stations.json','selecao.csv','vernacular.csv','README.md','normas.md','climas.csv']:
    data=(root/p).read_bytes();mime={'woff2':'font/woff2','html':'text/html','json':'application/json','csv':'text/csv','js':'text/javascript'}.get(p.split('.')[-1],'text/plain')
   else:return self.send_error(404)
  except Exception:return self.send_error(502)
  self.send_response(200);self.send_header('Content-Type',mime+'; charset=utf-8');self.send_header('Content-Length',str(len(data)));self.end_headers();self.wfile.write(data)
if __name__=='__main__':ThreadingHTTPServer(('127.0.0.1',8766),Handler).serve_forever()
