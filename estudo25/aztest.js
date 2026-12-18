()=>{let m=match25,l=latitude,count=0
try{
for(const kg in envelope25)for(const h of [-1,1]){
 latitude=h*40;match25={kg,d:0,series}
 for(const angle of [0,22.5,35,45,67.5,90,112.5,135,157.5,179]){
 const x=score11(0,1,angle,1.6),env=study25(x)
 if(new Set(env.faces.map(t=>t.j)).size!==4||model({...x,env}).includes('NaN'))throw Error(kg+' '+angle)
 if(env.r.slope&&env.down%2)throw Error('slope '+angle)
 for(const v of env.faces){
 const raw=env.r.axis-90+90*v.j
 const diff=(v.az-(env.mirror?180-raw:raw)+900)%360-180
 if(Math.abs(diff)>22.501)throw Error('azimuth '+diff)
 }
 count++
 }
}
return count
}finally{latitude=l;match25=m}}
