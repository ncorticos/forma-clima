from lisbon import *
jobs=[(r['kg'],r['code'],int(r['axis']),u) for r in csv.DictReader(open('matriz26.csv')) for u in uses]
assert len(set(jobs))==8118
batch(jobs[:1] if 'test' in sys.argv else jobs)
