importScripts('block-ventilation.js?v=2.23.1');
self.onmessage=({data})=>{
 try{const results=BlockVentilation.compute(data);self.postMessage({results},results.flatMap(r=>[r.fine.velocity.buffer,r.fine.mask.buffer]));}
 catch(error){self.postMessage({error:String(error.message||error)});}
};
