()=>{
 const current=match25,lat0=latitude,u=use26
 let tests=0
 try{
 for(const kg in envelope25)for(const h of [-1,1]){
  latitude=40*h;match25={kg,d:0,series}
  for(const angle of [0,22.5,35,45,67.5,90,112.5,135,157.5,179]){
   const x=score11(0,1,angle,1.6)
   for(use26=0;use26<4;use26++){
    const env=study25(x)
    if(!env)throw Error('Missing '+kg+' '+angle)
    const r=env.r
    if(new Set(env.faces.map(t=>t.j)).size!==4||model({...x,env}).includes('NaN'))throw Error(kg+' '+angle)
    if(r.slope&&env.down%2)throw Error('slope '+angle)
    if(env.valid&&use26&&Math.abs(r.minimum[use26-1]-r.loads[use26-1])>.0001)throw Error('load')
    if(env.valid!==!!r.eligible)throw Error('invalid selection')
    for(const v of env.faces){
     const raw=r.axis-90+90*v.j
     const diff=(v.az-(env.mirror?180-raw:raw)+900)%360-180
     if(Math.abs(diff)>22.501||v.depth!==[0,1.2,.6][r.shade[v.j]]||v.wwr!==r.wwr[v.j]*.1&&Math.abs(v.wwr-r.wwr[v.j]/10)>1e-6)throw Error('azimuth '+diff)
    }
    tests++
   }
  }
 }
 return tests
 }finally{latitude=lat0;match25=current;use26=u}
}
