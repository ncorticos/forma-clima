from lisbon import *
jobs=[(r['kg'],r['code'],int(r['axis']),u) for r in csv.DictReader(open('matriz26.csv')) for u in uses]
assert len(set(jobs))==8118
with cf.ThreadPoolExecutor(4) as pool:list(pool.map(run,[j for j in jobs if j[0] in ('Aw','Cfb','Dsc')]))
