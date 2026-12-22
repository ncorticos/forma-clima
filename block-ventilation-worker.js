importScripts('block-ventilation.js?v=2.25.2');
self.onmessage=({data})=>{
 try{const results=BlockVentilation.compute(data),reference=data.reference?BlockVentilation.compute({...data,...data.reference}).map(({id,building,openings,net,area})=>({id,building,openings,net,area})):null;self.postMessage({results,reference},results.flatMap(r=>[r.fine.velocity.buffer,r.fine.mask.buffer]));}
 catch(error){self.postMessage({error:String(error.message||error)});}
};
