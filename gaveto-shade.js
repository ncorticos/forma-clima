/* Glazing shadows from the Blender model, urban extrusions and tree crowns.
 * All geometry is in the local metre-based u,v,z reference frame. */
(function(root){
  'use strict';
  const EPS=1e-8;
  function cross(a,b,p){return (b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);}
  function area(ring){return Math.abs(ring.reduce((sum,p,i)=>{const q=ring[(i+1)%ring.length];return sum+p[0]*q[1]-q[0]*p[1];},0))/2;}
  function clip(points,distance){
    const result=[];if(!points.length)return result;
    let a=points.at(-1),da=distance(a);
    for(const b of points){const db=distance(b);if((da>=-EPS)!==(db>=-EPS)){const f=da/(da-db);result.push(a.map((x,k)=>x+f*(b[k]-x)));}if(db>=-EPS)result.push(b);a=b;da=db;}
    return result;
  }
  function hull(points){
    const sorted=points.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
    function half(list){const out=[];for(const p of list){while(out.length>=2&&cross(out.at(-2),out.at(-1),p)<=EPS)out.pop();out.push(p);}return out.slice(0,-1);}
    return half(sorted).concat(half(sorted.reverse()));
  }
  function subtractPolygon(polygon,mask){
    let inside=polygon;const outside=[];
    for(let i=0;i<mask.length&&inside.length>=3;i++){
      const a=mask[i],b=mask[(i+1)%mask.length];
      const piece=clip(inside,p=>-cross(a,b,p));if(piece.length>=3&&area(piece)>EPS)outside.push(piece);
      inside=clip(inside,p=>cross(a,b,p));
    }
    return outside;
  }
  function bounds(points){return [Math.min(...points.map(p=>p[0])),Math.min(...points.map(p=>p[1])),Math.max(...points.map(p=>p[0])),Math.max(...points.map(p=>p[1]))];}
  function overlaps(a,b){return a[0]<b[2]-EPS&&a[2]>b[0]+EPS&&a[1]<b[3]-EPS&&a[3]>b[1]+EPS;}
  function prepare(parts){
    return parts.map(part=>{
      const unique=new Set(),edges=[];
      for(const face of part.faces)for(let i=0;i<face.length;i++){
        const a=face[i],b=face[(i+1)%face.length],key=a<b?`${a},${b}`:`${b},${a}`;
        if(!unique.has(key)){unique.add(key);edges.push([a,b]);}
      }
      return {...part,edges};
    });
  }
  function candidates(parts,edge){
    const n=edge.inward||[-edge.dv/edge.length,edge.du/edge.length];
    return parts.filter(({bounds:b})=>{
      const u=n[0]>0?b[0]:b[3],v=n[1]>0?b[1]:b[4];
      return n[0]*(u-edge.A[0])+n[1]*(v-edge.A[1])<-EPS;
    });
  }
  function merge(intervals){
    intervals.sort((a,b)=>a[0]-b[0]);const result=[];
    for(const interval of intervals){const last=result.at(-1);if(last&&interval[0]<=last[1]+EPS)last[1]=Math.max(last[1],interval[1]);else result.push(interval.slice());}
    return result;
  }
  function subtractIntervals(intervals,blocked){
    if(!blocked.length)return intervals;
    const result=[];
    for(const [lo,hi] of intervals){let left=lo;for(const [a,b] of blocked){if(b<=left+EPS)continue;if(a>=hi-EPS)break;if(a>left+EPS)result.push([left,Math.min(a,hi)]);left=Math.max(left,b);if(left>=hi)break;}if(left<hi-EPS)result.push([left,hi]);}
    return result;
  }
  function rayBox(bounds,origin,sx,sy,minimum){
    let enter=minimum,exit=Infinity;
    for(let k=0;k<2;k++){
      const d=k===0?sx:sy;if(Math.abs(d)<EPS){if(origin[k]<bounds[k]-EPS||origin[k]>bounds[k+3]+EPS)return null;continue;}
      const a=(bounds[k]-origin[k])/d,b=(bounds[k+3]-origin[k])/d;
      enter=Math.max(enter,Math.min(a,b));exit=Math.min(exit,Math.max(a,b));if(exit<enter-EPS)return null;
    }
    return [enter,exit];
  }
  // Intersect each opaque convex mesh with the vertical plane of a ray. The
  // extremal angles of the resulting cross-section describe its whole shadow.
  function blockedIntervals(parts,origin,sx,sy,first=0,lo=-Infinity,hi=Infinity){
    const minimum=Math.max(first+1e-6,1e-6),result=[];
    for(const part of parts){
      const b=part.bounds,span=rayBox(b,origin,sx,sy,minimum);if(!span)continue;
      const [near,far]=span,dz0=b[2]-origin[2],dz1=b[5]-origin[2];
      const boundLo=dz0/(dz0<0?near:far),boundHi=dz1/(dz1>0?near:far);
      if(boundHi<lo-EPS||boundLo>hi+EPS)continue;
      const distances=part.vertices.map(p=>(p[0]-origin[0])*sy-(p[1]-origin[1])*sx),points=[];
      for(const [i,j] of part.edges){
        const a=part.vertices[i],b=part.vertices[j],da=distances[i],db=distances[j];
        if(Math.abs(da)<EPS)points.push([(a[0]-origin[0])*sx+(a[1]-origin[1])*sy,a[2]-origin[2]]);
        if(Math.abs(db)<EPS)points.push([(b[0]-origin[0])*sx+(b[1]-origin[1])*sy,b[2]-origin[2]]);
        if(da*db<-EPS*EPS){const f=da/(da-db),u=a[0]+f*(b[0]-a[0]),v=a[1]+f*(b[1]-a[1]);points.push([(u-origin[0])*sx+(v-origin[1])*sy,a[2]+f*(b[2]-a[2])-origin[2]]);}
      }
      if(!points.length)continue;
      // A section crossing the aperture plane needs clipping there; all other
      // sections can be evaluated directly at their vertices.
      let solid=points;
      if(points.some(p=>p[0]<minimum)){
        const all=hull(points);
        if(all.length>=3)solid=clip(all,p=>p[0]-minimum);
        else{
          const sorted=points.slice().sort((a,b)=>a[0]-b[0]),a=sorted[0],b=sorted.at(-1);
          solid=b[0]<minimum?[]:a[0]>=minimum?[a,b]:[[minimum,a[1]+(b[1]-a[1])*(minimum-a[0])/(b[0]-a[0])],b];
        }
      }
      let low=Infinity,high=-Infinity;
      for(const [t,z] of solid){if(t<minimum-EPS)continue;const slope=z/Math.max(t,minimum);low=Math.min(low,slope);high=Math.max(high,slope);}
      low=Math.max(lo,low);high=Math.min(hi,high);if(high>low+EPS)result.push([low,high]);
    }
    return merge(result);
  }
  // Exact parallel projection of each convex solid onto a pane. Projecting the
  // clipped vertices and taking their convex hull preserves beveled edges and
  // the inclined roof planes while avoiding redundant face projections.
  function shadowPolygons(parts,edge,window,vector){
    const inward=edge.inward||[-edge.dv/edge.length,edge.du/edge.length],den=inward[0]*vector[0]+inward[1]*vector[1];
    if(den>=-EPS)return [];
    const maskBounds=[window.t,window.bottom,window.r,window.top],result=[];
    function distance(p){return inward[0]*(p[0]-edge.A[0])+inward[1]*(p[1]-edge.A[1]);}
    function project(p){const t=distance(p)/den,u=p[0]-t*vector[0],v=p[1]-t*vector[1];return [((u-edge.A[0])*edge.du+(v-edge.A[1])*edge.dv)/(edge.length*edge.length),p[2]-t*vector[2]];}
    for(const part of parts){
      const b=part.bounds,box=[];
      for(const u of [b[0],b[3]])for(const v of [b[1],b[4]])for(const z of [b[2],b[5]])box.push(project([u,v,z]));
      if(!overlaps(bounds(box),maskBounds))continue;
      const d=part.vertices.map(distance),points=[];
      if(d.every(v=>v>=-EPS))continue;
      for(let i=0;i<d.length;i++)if(d[i]<=EPS)points.push(project(part.vertices[i]));
      for(const [i,j] of part.edges)if(d[i]*d[j]<-EPS*EPS){const t=d[i]/(d[i]-d[j]),a=part.vertices[i],b=part.vertices[j];points.push(project(a.map((p,k)=>p+t*(b[k]-p))));}
      const polygon=hull(points);if(polygon.length>=3&&area(polygon)>EPS&&overlaps(bounds(polygon),maskBounds))result.push({polygon,bounds:bounds(polygon)});
    }
    return result;
  }
  function pane(points){const b=bounds(points);return {points,t:b[0],bottom:b[1],r:b[2],top:b[3]};}
  function clipSunlitPanes(window,masks){
    if(!masks.length)return window.panes;
    let pieces=window.panes.map(p=>p.points);
    for(const mask of masks)pieces=pieces.flatMap(points=>overlaps(bounds(points),mask.bounds)?subtractPolygon(points,mask.polygon):[points]);
    return pieces.filter(p=>area(p)>EPS).map(pane);
  }
  function sunlitPanes(parts,edge,window,vector){return clipSunlitPanes(window,shadowPolygons(parts,edge,window,vector));}
  // Polygonal urban extrusions use the same local footprints and heights as
  // the context analysis. Triangulation preserves concavities and courtyards.
  function environment(buildings,trees,triangulate){
    const urban=[],prisms=[];
    for(const building of buildings){
      const rings=building.rings.filter(r=>r.length>=3).map(r=>r.slice());
      if(!rings.length||!(building.h>0))continue;
      const b=bounds(rings[0]);urban.push({rings,h:building.h,bounds:[b[0],b[1],0,b[2],b[3],building.h]});
      const flat=[],holes=[];
      for(const ring of rings){if(flat.length)holes.push(flat.length/2);for(const q of ring)flat.push(...q);}
      const triangles=triangulate(flat,holes,2);
      for(let i=0;i<triangles.length;i+=3){
        const xy=[triangles[i],triangles[i+1],triangles[i+2]].map(j=>[flat[2*j],flat[2*j+1]]),vertices=[...xy.map(p=>[...p,0]),...xy.map(p=>[...p,building.h])];
        const q=bounds(xy);prisms.push({bounds:[q[0],q[1],0,q[2],q[3],building.h],vertices,faces:[[0,1,2],[3,4,5],[0,1,4,3],[1,2,5,4],[2,0,3,5]]});
      }
    }
    const crowns=trees.filter(t=>t.r>0&&t.h>t.tr);
    return {urban,prisms:prepare(prisms),trees:crowns,buildingCount:urban.length,treeCount:crowns.length};
  }
  function pointInRings(x,y,rings){
    let inside=false;
    for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])inside=!inside;}
    return inside;
  }
  function urbanIntervals(buildings,origin,sx,sy,first=0,lo=-Infinity,hi=Infinity){
    const minimum=Math.max(first+1e-6,1e-6),result=[];
    for(const building of buildings){
      const hit=rayBox(building.bounds,origin,sx,sy,minimum);if(!hit)continue;
      const [near,far]=hit,dz0=-origin[2],dz1=building.h-origin[2];
      if(dz1/(dz1>0?near:far)<lo||dz0/(dz0<0?near:far)>hi)continue;
      const cuts=[near,far];
      for(const ring of building.rings)for(let i=0;i<ring.length;i++){
        const a=ring[i],b=ring[(i+1)%ring.length],du=b[0]-a[0],dv=b[1]-a[1],den=sx*dv-sy*du;
        if(Math.abs(den)<EPS)continue;
        const u=a[0]-origin[0],v=a[1]-origin[1],t=(u*dv-v*du)/den,f=(u*sy-v*sx)/den;
        if(t>near&&t<far&&f>=0&&f<=1)cuts.push(t);
      }
      cuts.sort((a,b)=>a-b);
      for(let i=0;i<cuts.length-1;i++){
        const a=cuts[i],b=cuts[i+1],mid=(a+b)/2;if(b-a<=EPS||!pointInRings(origin[0]+sx*mid,origin[1]+sy*mid,building.rings))continue;
        const lower=Math.max(lo,Math.min(dz0/a,dz0/b)),upper=Math.min(hi,Math.max(dz1/a,dz1/b));
        if(upper>lower+EPS)result.push([lower,upper]);
      }
    }
    return merge(result);
  }
  // Cross-section of a crown by the ray's vertical plane. The angular extrema
  // are obtained from the ellipse tangents, clipped to the exterior of the glass.
  function crownInterval(tree,origin,sx,sy,first=0){
    const dx=tree.x-origin[0],dy=tree.y-origin[1],perp=dx*sy-dy*sx,q=1-perp*perp/(tree.r*tree.r);
    if(q<=0)return null;
    const t=dx*sx+dy*sy,z=(tree.h+tree.tr)/2-origin[2],rt=tree.r*Math.sqrt(q),rz=(tree.h-tree.tr)/2*Math.sqrt(q),minimum=Math.max(first+1e-6,1e-6),a=Math.max(minimum,t-rt),b=t+rt;
    if(b<=a)return null;
    const values=[];
    for(const x of [a,b]){const v=rz*Math.sqrt(Math.max(0,1-((x-t)/rt)**2));values.push((z-v)/x,(z+v)/x);}
    const A=t*t-rt*rt,B=-2*t*z,C=z*z-rz*rz,disc=B*B-4*A*C;
    const roots=Math.abs(A)<EPS?(Math.abs(B)>EPS?[-C/B]:[]):disc>=0?[(-B-Math.sqrt(disc))/(2*A),(-B+Math.sqrt(disc))/(2*A)]:[];
    for(const slope of roots){const tangent=t+slope*rt*rt*(z-slope*t)/(rz*rz+slope*slope*rt*rt);if(tangent>=a-EPS&&tangent<=b+EPS)values.push(slope);}
    return [Math.min(...values),Math.max(...values)];
  }
  function treeIntervals(trees,origin,sx,sy,first=0,lo=-Infinity,hi=Infinity){
    const cuts=[];
    for(const tree of trees){const interval=crownInterval(tree,origin,sx,sy,first);if(!interval)continue;const a=Math.max(lo,interval[0]),b=Math.min(hi,interval[1]);if(b>a+EPS)cuts.push([a,b,1-tree.d,1-tree.d*tree.w]);}
    return cuts;
  }
  function weightedIntervals(intervals,crowns){
    if(!crowns.length)return intervals;
    let pieces=intervals.map(p=>[p[0],p[1],p[2]??1,p[3]??1]);
    for(const [a,b,summer,winter] of crowns){
      const next=[];
      for(const [lo,hi,s,w] of pieces){const left=Math.max(lo,a),right=Math.min(hi,b);if(right<=left+EPS){next.push([lo,hi,s,w]);continue;}if(lo<left-EPS)next.push([lo,left,s,w]);next.push([left,right,s*summer,w*winter]);if(right<hi-EPS)next.push([right,hi,s,w]);}
      pieces=next;
    }
    return pieces;
  }
  function transmissionAt(intervals,slope,leaf){
    let value=0;for(const [lo,hi,s=1,w=1] of intervals||[])if(slope>=lo-EPS&&slope<=hi+EPS)value=Math.max(value,leaf*s+(1-leaf)*w);return value;
  }
  // The parallel projection of an ellipsoid is an ellipse. Construct its
  // support polygon in the glazing plane and clip the crown to the exterior
  // half-space, so a crown crossing a wall never shades from behind the glass.
  function crownMask(tree,edge,window,vector){
    const inward=edge.inward,den=inward[0]*vector[0]+inward[1]*vector[1];if(den>=-EPS)return null;
    const center=[tree.x,tree.y,(tree.h+tree.tr)/2],r=[tree.r,tree.r,(tree.h-tree.tr)/2],N=[inward[0],inward[1],0],A=[edge.A[0],edge.A[1],0],s=[edge.du/edge.length,edge.dv/edge.length,0],dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0),distance=dot(N,center.map((v,i)=>v-A[i]));
    const axis=N.map((v,i)=>v*r[i]),norm=Math.hypot(...axis),limit=-distance/norm;if(limit<=-1)return null;
    const n=axis.map(v=>v/norm),rowS=s.map((v,i)=>(v-dot(s,vector)*N[i]/den)/edge.length),rowZ=N.map((v,i)=>(i===2?1:0)-vector[2]*v/den);
    const project=p=>{const t=dot(N,p.map((v,i)=>v-A[i]))/den,q=p.map((v,i)=>v-t*vector[i]);return [dot(s,q.map((v,i)=>v-A[i]))/edge.length,q[2]];};
    const base=project(center),rx=Math.hypot(...rowS.map((v,i)=>v*r[i])),ry=Math.hypot(...rowZ.map((v,i)=>v*r[i])),maskBounds=[window.t,window.bottom,window.r,window.top];
    if(!overlaps([base[0]-rx,base[1]-ry,base[0]+rx,base[1]+ry],maskBounds))return null;
    const points=[];
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24,q=rowS.map((v,k)=>(Math.cos(a)*v+Math.sin(a)*rowZ[k])*r[k]),length=Math.hypot(...q);if(length<EPS)continue;
      let p=q.map(v=>v/length),along=dot(n,p);
      if(along>limit){const tangent=p.map((v,k)=>v-along*n[k]),d=Math.hypot(...tangent),radius=Math.sqrt(Math.max(0,1-limit*limit));p=n.map((v,k)=>v*limit+(d>EPS?tangent[k]/d*radius:0));}
      points.push(project(center.map((v,k)=>v+p[k]*r[k])));
    }
    const polygon=hull(points);return polygon.length>=3&&area(polygon)>EPS?{polygon,bounds:bounds(polygon),tree}:null;
  }
  function weightedPanes(panes,masks,leaf){
    let regions=panes.map(points=>({points,transmission:1}));
    for(const mask of masks){
      const next=[],opacity=mask.tree.d*(leaf+(1-leaf)*mask.tree.w);
      if(opacity<=EPS)continue;
      for(const region of regions){
        if(!overlaps(bounds(region.points),mask.bounds)){next.push(region);continue;}
        let inside=region.points;
        for(let i=0;i<mask.polygon.length&&inside.length>=3;i++){const a=mask.polygon[i],b=mask.polygon[(i+1)%mask.polygon.length];inside=clip(inside,p=>cross(a,b,p));}
        if(inside.length<3||area(inside)<=EPS){next.push(region);continue;}
        for(const points of subtractPolygon(region.points,mask.polygon))next.push({points,transmission:region.transmission});
        next.push({points:inside,transmission:region.transmission*(1-opacity)});
      }
      regions=next;
    }
    return regions;
  }
  // Reuse a single projected mask per physical glass plane. The result is
  // the actual clear-pane outline and the remaining illuminated polygons.
  const visualGroups=new WeakMap();
  function glazingState(source,parts,vector,context=null,leaf=1){
    let groups=visualGroups.get(source);
    if(!groups){
      groups=new Map();
      for(const opening of source.openings){
        const key=opening.face+'/'+opening.plane;
        if(!groups.has(key)){
          const edge=opening.face%2===0?{A:[0,opening.plane],du:1,dv:0,length:1,inward:[0,opening.face===0?1:-1]}:{A:[opening.plane,0],du:0,dv:1,length:1,inward:[opening.face===1?-1:1,0]};
          groups.set(key,{edge,parts:candidates(parts,edge),windows:[],t:Infinity,r:-Infinity,bottom:Infinity,top:-Infinity});
        }
        const group=groups.get(key),window={...opening,...pane(opening.outline),panes:opening.panes.map(pane)};
        group.windows.push(window);group.t=Math.min(group.t,window.t);group.r=Math.max(group.r,window.r);group.bottom=Math.min(group.bottom,window.bottom);group.top=Math.max(group.top,window.top);
      }
      visualGroups.set(source,groups);
    }
    let sunlit=0,total=0,treeArea=0,effective=0;const windows=[];
    for(const group of groups.values()){
      const n=group.edge.inward,facing=vector[2]>0&&(n[0]*vector[0]+n[1]*vector[1])<-EPS;
      const urban=facing&&context?.prisms.length?shadowPolygons(context.prisms,group.edge,group,vector):[],masks=facing?[...shadowPolygons(group.parts,group.edge,group,vector),...urban]:[];
      const crowns=facing&&context?.trees.length?context.trees.map(t=>crownMask(t,group.edge,group,vector)).filter(Boolean):[];
      for(const w of group.windows){
        const opaqueFree=facing?clipSunlitPanes(w,masks).map(p=>p.points):[],regions=crowns.length?weightedPanes(opaqueFree,crowns,leaf):opaqueFree.map(points=>({points,transmission:1}));
        const lit=regions.filter(p=>p.transmission>=1-EPS).map(p=>p.points),filtered=regions.filter(p=>p.transmission<1-EPS),litArea=Math.min(w.clearArea,lit.reduce((sum,p)=>sum+area(p),0)),filteredArea=Math.min(w.clearArea-litArea,filtered.reduce((sum,p)=>sum+area(p.points),0)),effectiveArea=Math.min(w.clearArea,litArea+filtered.reduce((sum,p)=>sum+area(p.points)*p.transmission,0));
        total+=w.clearArea;sunlit+=litArea;treeArea+=filteredArea;effective+=effectiveArea;
        windows.push({id:w.id,floor:w.floor,face:w.face,plane:w.plane,panes:w.panes.map(p=>p.points),lit,filtered,area:w.clearArea,litArea,filteredArea,effectiveArea});
      }
    }
    return {windows,total,sunlit,treeArea,effective,night:vector[2]<=0,buildingCount:context?.buildingCount||0,treeCount:context?.treeCount||0};
  }
  function centroid(points){
    let s=0,x=0,y=0;
    for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],q=a[0]*b[1]-b[0]*a[1];s+=q;x+=(a[0]+b[0])*q;y+=(a[1]+b[1])*q;}
    return Math.abs(s)>EPS?[x/(3*s),y/(3*s)]:points[0];
  }
  // Integrate the exact clear polygon's area in each quadrature cell. This
  // samples the full glazing rather than applying a centre-point shade factor.
  function samples(window,edge,n=4){
    const list=[];
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const t0=window.t+(window.r-window.t)*i/n,t1=window.t+(window.r-window.t)*(i+1)/n,z0=window.bottom+(window.top-window.bottom)*j/n,z1=window.bottom+(window.top-window.bottom)*(j+1)/n;
      let total=0,t=0,z=0;
      for(const p of window.panes){
        if(p.r<=t0||p.t>=t1||p.top<=z0||p.bottom>=z1)continue;
        let polygon=p.points;for(const test of [q=>q[0]-t0,q=>t1-q[0],q=>q[1]-z0,q=>z1-q[1]])polygon=clip(polygon,test);
        if(polygon.length<3)continue;const weight=area(polygon);if(weight<=EPS)continue;const center=centroid(polygon);total+=weight;t+=center[0]*weight;z+=center[1]*weight;
      }
      if(total>EPS)list.push({t:t/total,z:z/total,area:total*edge.length});
    }
    const measured=list.reduce((sum,p)=>sum+p.area,0);if(measured>0)for(const p of list)p.area*=window.clearArea/measured;
    return list;
  }
  // Hourly sun positions, grouped by month and horizontal azimuth. Each
  // prefix retains geometric daylight hours and both independent fluxes.
  function monthlyDirections(rays,count=180){
    const directions=Array.from({length:count},(_,i)=>({sx:Math.sin(2*Math.PI*i/count),sy:-Math.cos(2*Math.PI*i/count),months:Array.from({length:12},()=>({rays:[]}))}));
    for(const ray of rays){
      const angle=(Math.atan2(ray.u,-ray.v)+2*Math.PI)%(2*Math.PI),i=Math.round(angle*count/(2*Math.PI))%count;
      directions[i].months[ray.month-1].rays.push([ray.slope,ray.radiation,ray.light]);
    }
    for(const d of directions)for(const m of d.months){
      m.rays.sort((a,b)=>a[0]-b[0]);m.radiation=new Float64Array(m.rays.length+1);m.light=new Float64Array(m.rays.length+1);
      for(let i=0;i<m.rays.length;i++){m.radiation[i+1]=m.radiation[i]+m.rays[i][1];m.light[i+1]=m.light[i]+m.rays[i][2];}
    }
    return directions;
  }
  function monthlyInterval(month,lo,hi){
    function lower(value){let a=0,b=month.rays.length;while(a<b){const m=(a+b)>>1;if(month.rays[m][0]<value)a=m+1;else b=m;}return a;}
    const a=lower(lo),b=lower(hi);
    return {hours:b-a,radiation:month.radiation[b]-month.radiation[a],light:month.light[b]-month.light[a]};
  }
  const api={prepare,candidates,blockedIntervals,subtractIntervals,sunlitPanes,samples,area,glazingState,environment,urbanIntervals,treeIntervals,weightedIntervals,transmissionAt,monthlyDirections,monthlyInterval};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.GavetoShade=api;
})(typeof window!=='undefined'?window:globalThis);
