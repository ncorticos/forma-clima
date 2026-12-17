const assert=require('node:assert/strict')
const source=require('fs').readFileSync(__dirname+'/index.html','utf8')
const solver=Function(source.slice(source.indexOf('function solver18(){'),source.indexOf('let osm18=[]'))+';return solver18')()
const N=48,dx=4,H=new Float32Array(N*N)
global.self={}
solver()
const sample=[]
global.postMessage=d=>{
 assert(d.residual<.05)
 assert(d.speed.every(Number.isFinite))
 sample.push(d.speed[30*N+24])
 assert.equal(d.hits[22*N+21],sample.length===1?1:0)
 console.log('U/U10',sample.at(-1),'max |w|',Math.max(...d.vertical.map(Math.abs)),'div',d.residual)
}
for(const height of [0,6,36]){
 for(let y=22;y<=25;y++)for(let x=20;x<=27;x++)H[y*N+x]=height
 self.onmessage({data:{N,dx,H,angles:[0],bins:[[0,2,20]]}})
}
assert(Math.abs(sample[0]-Math.pow(.15,.22))<.01)
assert(sample[2]<sample[1]&&sample[1]<sample[0])
