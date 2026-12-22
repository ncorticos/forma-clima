self.FormaBlockThermal=true;
importScripts('service-balconies.js?v=2.29.0','block-environment-core.js?v=2.29.0','thermal.js?v=2.29.0');
let geometry,weather,thermalWeather,referenceGeometry,external,interiorCache=new Map(),thermalCache=new Map(),floorSummaryCache=new Map();
const mean=(samples,values)=>{let energy=0,area=0;for(let i=0;i<samples.length;i++){if(!Number.isFinite(values[i]))continue;energy+=samples[i].area*values[i];area+=samples[i].area;}return area?energy/area:0;};
function interiorSamples(g,floor,building,workHeight,reference=false){const key=[reference,floor,building,workHeight].join('|');if(!interiorCache.has(key)){interiorCache.set(key,BlockEnvironment.makeInterior(g,floor,building,workHeight));if(interiorCache.size>(referenceGeometry?24:3))interiorCache.delete(interiorCache.keys().next().value);}return interiorCache.get(key);}
const thin=s=>({points:s.points,center:s.center,n:s.n,kind:s.kind,building:s.building,floor:s.floor,area:s.area,material:s.material});
function rotateThermal(data,axis){const out=data.slice(),a=(axis-90)*Math.PI/180,c=Math.cos(a),s=Math.sin(a);for(let i=0;i<out.length;i+=FormaThermal296.weatherWidth){const e=out[i+5],south=-out[i+6];out[i+5]=e*c+south*s;out[i+6]=e*s-south*c;}return out;}
function thermalResult(geometry,m,reference=false){
   if(!thermalWeather)throw Error('Série térmica anual EPW indisponível.');
   const config=[reference,m.axis,m.interiorTemp,m.moistureMode,m.soilTexture,m.wall,m.roof,m.ground].join('|');
   if(!thermalCache.has(config)){
    const samples=BlockEnvironment.makeSurface(geometry,true).map(s=>({...s,material:s.kind==='facade'||s.kind==='shaft-wall'?m.wall==='auto'?s.material:m.wall:s.kind==='roof'?m.roof==='auto'?s.material:m.roof:m.ground==='auto'?s.material:m.ground}));
    const N=Math.ceil(Math.max(geometry.L,geometry.W)+18),heights=BlockEnvironment.heightGrid(geometry,N,1),boxes=BlockEnvironment.deckBoxes(geometry),prepared=FormaThermal296.prepare({samples:samples.map(s=>({point:s.point,normal:[s.n[0],-s.n[1],s.n[2]],material:s.material,slabs:boxes.length?Array.from({length:FormaThermal296.bins},(_,i)=>{const a=i*2*Math.PI/FormaThermal296.bins;return ServiceBalconies.intervals(boxes,s.point,Math.sin(a),-Math.cos(a));}):[]})),heights,size:N,half:N/2,weather:rotateThermal(thermalWeather,m.axis),interior:m.interiorTemp,moistureMode:m.moistureMode,soilTexture:m.soilTexture});
    thermalCache.set(config,{samples,prepared,blocks:new Map()});if(thermalCache.size>2)thermalCache.delete(thermalCache.keys().next().value);
   }
   const state=thermalCache.get(config),start=Math.floor(m.index/FormaThermal296.blockHours)*FormaThermal296.blockHours;
   if(!state.blocks.has(start)){state.blocks.set(start,FormaThermal296.solveBlock(state.prepared,start));if(state.blocks.size>3)state.blocks.delete(state.blocks.keys().next().value);}
   const block=state.blocks.get(start),offset=(m.index-start+1)*state.samples.length,values=block.values.slice(offset,offset+state.samples.length),moisture=block.moisture.slice(offset,offset+state.samples.length),evap=block.evap.slice(offset,offset+state.samples.length);
   return {samples:state.samples.map(thin),values,moisture,evap};
}
self.onmessage=({data:m})=>{
 try{
  if(m.type==='init'){geometry=m.geometry;weather=m.weather;thermalWeather=m.thermalWeather;referenceGeometry=m.referenceGeometry;external=null;interiorCache.clear();thermalCache.clear();floorSummaryCache.clear();self.postMessage({type:'ready'});return;}
  if(!geometry)return;
  if(m.type==='solar'){
   const interior=m.view==='interior';let samples;
   if(interior)samples=interiorSamples(geometry,m.floor,m.building,m.workHeight);
   else{external ||= BlockEnvironment.prepareSurface(geometry);samples=external;}
   const rows=m.hourly?[weather[m.index]].filter(Boolean):weather.filter(w=>!m.month||w[13]===m.month),result=BlockEnvironment.calculate(samples,rows,m.metric,interior,m.tau,m.hourly,m.axis,m.target,geometry);
   let floorSummary=null;
   if(m.summary&&interior&&referenceGeometry){
    const key=[m.metric,m.month,m.hourly?m.index:'period',m.axis,m.workHeight,m.target,m.tau].join('|');
    if(!floorSummaryCache.has(key)){const floors=geometry.buildings[0].levels.length-1,summary=[];for(let floor=1;floor<=floors;floor++){
     const active=interiorSamples(geometry,floor,m.building,m.workHeight),baseline=interiorSamples(referenceGeometry,floor,m.building,m.workHeight,true),current=floor===m.floor?result:BlockEnvironment.calculate(active,rows,m.metric,true,m.tau,m.hourly,m.axis,m.target,geometry),ref=BlockEnvironment.calculate(baseline,rows,m.metric,true,m.tau,m.hourly,m.axis,m.target,referenceGeometry);summary.push({floor,value:mean(active,current.values),reference:mean(baseline,ref.values)});
    }floorSummaryCache.set(key,summary);if(floorSummaryCache.size>5)floorSummaryCache.delete(floorSummaryCache.keys().next().value);}
    floorSummary=floorSummaryCache.get(key);
   }
   self.postMessage({type:'solar',token:m.token,samples:samples.map(thin),floorSummary,...result},[result.values.buffer,result.directs.buffer,result.skyValues.buffer,result.adequate.buffer,result.over.buffer,result.zones.buffer]);
  }else if(m.type==='thermal'){
   const current=thermalResult(geometry,m),transfers=[current.values.buffer,current.moisture.buffer,current.evap.buffer];
   let reference=null;if(referenceGeometry){const r=thermalResult(referenceGeometry,m,true);reference={samples:r.samples,values:r.values};transfers.push(r.values.buffer);}
   self.postMessage({type:'thermal',token:m.token,...current,reference},transfers);
  }
 }catch(error){self.postMessage({type:'error',token:m.token,message:String(error.message||error)});}
};
