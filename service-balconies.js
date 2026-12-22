/* Open service balconies, an explicit reconstruction hypothesis. Dimensions
 * in local (u,v,z) metres. Pombaline stone consoles and Gaioleiro iron galleries
 * have one shared geometry for rendering, solar obstruction and air-flow plates. */
(function(root){
 'use strict';
 const FACES=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]];
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function doorIndices(n,type){if(!n)return [];if(type==='gaveto'||n<4)return [Math.floor((n-1)/2)];return [Math.floor(n/4),Math.floor(3*n/4)];}
 function build({family,type,L,W,Z,rows,start=-L/2,end=L/2,levels,clearance=Infinity}){
  const balconies=[],parts=[],gaio=family==='gaioleiro',span=end-start;
  if(span<.7||rows.length<2)return {balconies,parts};
  const depth=Math.min(gaio?1.35:type==='gaveto'?.45:.60,span*.38,clearance*.42);
  if(depth<.12)return {balconies,parts};
  const rear=W/2,material=gaio?'service-tile':'service-stone',metal='service-iron';
  function box(a,b,d0,d1,z0,z1,kind,mat,shade=false,deck=false){
   if(Math.min(b-a,d1-d0,z1-z0)<=1e-5)return;
   const v0=rear+d0,v1=rear+d1,vertices=[[a,v0,z0],[b,v0,z0],[b,v1,z0],[a,v1,z0],[a,v0,z1],[b,v0,z1],[b,v1,z1],[a,v1,z1]];
   parts.push({id:'service-'+parts.length,kind,material:mat,shade,deck,bounds:[a,v0,z0,b,v1,z1],vertices,faces:FACES});
  }
  for(let m=1;m<rows.length;m++){
   const doors=rows[m].filter(w=>w.serviceDoor);if(!doors.length)continue;
   const z=levels[m],ranges=gaio?[[start+.13,end-.13]]:doors.map(w=>[clamp(w.center-w.width/2-.28,start+.08,end-.08),clamp(w.center+w.width/2+.28,start+.08,end-.08)]);
   for(const [a,b] of ranges){if(b-a<.35)continue;
    const slab=gaio?.16:.13,top=z+.01;
    const rec={floor:m+1,start:a,end:b,depth,z:top,slab,face:2,material};balconies.push(rec);
    box(a,b,0,depth,top-slab,top,'varandim · laje',material,true,true);
    if(gaio){
     box(a,b,depth-.08,depth,top-.24,top-.02,'varandim · viga de ferro',metal);
     for(let u=a+.10;u<b;u+=.65)box(u,Math.min(b,u+.045),0,depth,top-.205,top-.14,'varandim · vigota de ferro',metal);
    }else{
     // Stone corbels taper towards the free edge.
     for(const u of [a+(b-a)*.22,a+(b-a)*.78]){
      const half=Math.min(.09,(b-a)*.08),v0=rear,v1=rear+depth*.75,lo=top-.49,hi=top-slab;
      const vertices=[[u-half,v0,lo],[u+half,v0,lo],[u+half,v0,hi],[u-half,v0,hi],[u-half,v1,hi],[u+half,v1,hi]];
      parts.push({id:'service-'+parts.length,kind:'varandim · cachorro de cantaria',material:'service-stone',shade:true,deck:false,bounds:[u-half,v0,lo,u+half,v1,hi],vertices,faces:[[0,1,2,3],[3,2,5,4],[0,4,5,1],[0,3,4],[1,5,2]]});
     }
    }
    const guard=.94,width=.026,edge=depth-.035,postCount=Math.max(2,Math.ceil((b-a)/.145));
    box(a,b,edge-width,edge+width,top+guard-.035,top+guard,'varandim · corrimão',metal);
    box(a,b,edge-.012,edge+.012,top+.08,top+.105,'varandim · travessa',metal);
    for(let i=0;i<=postCount;i++){const u=a+(b-a)*i/postCount;box(u-width/2,u+width/2,edge-width/2,edge+width/2,top,top+guard,'varandim · ferro',metal);}
    for(const u of [a,b]){box(u-width,u+width,.012,edge,top+guard-.035,top+guard,'varandim · guarda lateral',metal);for(let d=.10;d<edge;d+=.14)box(u-.013,u+.013,d-.013,d+.013,top,top+guard,'varandim · ferro',metal);}
   }
  }
  if(gaio&&balconies.length){const b=balconies[0],top=balconies.at(-1).z,n=Math.max(1,Math.ceil((b.end-b.start)/3));for(let i=0;i<=n;i++){const u=b.start+(b.end-b.start)*i/n;box(u-.043,u+.043,depth-.10,depth-.014,0,top,'varandim · prumo de ferro',metal);}}
  return {balconies,parts};
 }
 function bounds(parts){return parts.filter(p=>p.shade).map(p=>p.bounds);}
 // Intersect finite solid boxes with the vertical ray plane. Slabs have gaps
 // above and below, unlike extruded building masses. Azimuth must be unit length.
 function intervals(boxes,o,dx,dy,min=.00001){const hits=[];for(const b of boxes){let lo=min,hi=Infinity;for(let i=0;i<2;i++){const d=i?dy:dx;if(Math.abs(d)<1e-9){if(o[i]<b[i]||o[i]>b[i+3]){lo=Infinity;break;}}else{const a=(b[i]-o[i])/d,c=(b[i+3]-o[i])/d;lo=Math.max(lo,Math.min(a,c));hi=Math.min(hi,Math.max(a,c));}}if(hi<=lo||!Number.isFinite(hi))continue;const z0=b[2]-o[2],z1=b[5]-o[2],low=Math.min(z0/lo,z0/hi),high=Math.max(z1/lo,z1/hi);if(high>low)hits.push([low,high]);}hits.sort((a,b)=>a[0]-b[0]);const merged=[];for(const h of hits){const last=merged.at(-1);if(last&&last[1]>=h[0])last[1]=Math.max(last[1],h[1]);else merged.push(h);}return merged;}
 const blocked=(intervals,slope)=>intervals.some(([lo,hi])=>slope>lo&&slope<hi);
 function subtract(ranges,blocks){const out=[];for(const [a,b] of ranges){let lo=a;for(const [u,v] of blocks){if(v<=lo||u>=b)continue;if(u>lo)out.push([lo,Math.min(u,b)]);lo=Math.max(lo,v);if(lo>=b)break;}if(lo<b)out.push([lo,b]);}return out;}
 function rotateBox(box,transform){const points=[];for(const u of [box[0],box[3]])for(const v of [box[1],box[4]])points.push(transform([u,v,0]));return [Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),box[2],Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1])),box[5]];}
 const api={doorIndices,build,bounds,intervals,blocked,subtract,rotateBox};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ServiceBalconies=api;
})(globalThis);
