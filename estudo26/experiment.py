from envelope import *
import json
old=json.load(open('data.json'))
axes=[90,0,45,135]
def awnings(a,lat):
 # screen by solar aspect, equator-facing and western exposures
 normal=[(a-90+i*90)%360 for i in range(4)]
 equator=180 if lat>=0 else 0
 def sector(az):return ''.join('1' if abs((v-az+180)%360-180)<=45 else '0' for v in normal)
 return sorted(set(('0000',sector(equator),sector(270),'1111')))
