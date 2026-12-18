from lisbon import *
import envelope
original=envelope.model
def refined(*args):
 return original(*args,step=10)
envelope.model=refined
cases=[(r['kg'],r['code'],90,u) for r in csv.DictReader(open('selecao26.csv')) if r['axis']=='90' and r['kg']!='INETI' for u in uses]
assert len(cases)==90
with cf.ThreadPoolExecutor(3) as pool:
 list(pool.map(run,cases))
