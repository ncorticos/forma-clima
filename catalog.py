import re,subprocess,concurrent.futures as f
base='https://climate.onebuilding.org/'
def get(p):return subprocess.check_output(['curl','-fsSL','--retry','2',base+p])
def load(p):
 for name in set(re.findall(r'sources/([\w.-]*TMYx[\w.-]*\.kml)',get(p).decode(errors='ignore'))):
  print(name,flush=True);open('work/'+name,'wb').write(get('sources/'+name))
list(f.ThreadPoolExecutor(5).map(load,sorted(set(re.findall('href="(WMO_Region_[^"]+default.html)',open('work/one').read())))))
