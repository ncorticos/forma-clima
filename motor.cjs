const fs=require('fs'),s=fs.readFileSync(process.argv[2],'utf8').split('<script>')[1].split('const sample=')[0]
global.fileEPW=global.search=global.area=global.level=global.goal={};global.mask={value:0};global.solarPanel={}
eval(s+`
latitude=+process.argv[4];longitude=+process.argv[5]
offsets=[0,-.5,.5].map(dt=>({dt,err:0}));mode='EPW';complete=true
let lines=fs.readFileSync(process.argv[3],'utf8').trim().split('\\n'),v=lines[0].split(',')
lines.slice(8).forEach(l=>solarHour(l.split(',').map(Number),v))
poa();console.log(JSON.stringify({...solution,sky,ground,offsets}))`)
