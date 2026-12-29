// Tira da app os modelos tradicionais, para o conector nunca ter números próprios.
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..')
process.argv[2] = raiz
const X = require(path.join(raiz, 'exportar_tipos_extrair.cjs'))
const arq = JSON.parse(X.run('JSON.stringify(ARQ27)'))
const mundo = new Function(fs.readFileSync(path.join(raiz, 'mundo.js'), 'utf8') + ';return FormaMundo')()
const modelos = {}
for (const [k, r] of Object.entries(arq)) modelos[k] = { nome: r[0], frente: r[1], profundidade: r[2], pisos: r[3], alturaPiso: r[4], emL: r[5] === 'L', fachada: r[6], fixo: false, locais: r[12].map(s => [s[0], s[2], s[3]]) }
for (const [k, m] of Object.entries(mundo)) modelos[k] = { nome: m.nome, frente: m.L, profundidade: m.D, pisos: m.n, alturaPiso: m.h, area: m.A, fixo: true, nota: m.nota, locais: [[m.local.split(' · ')[0], m.lat, m.lon]] }
fs.writeFileSync(path.join(__dirname, 'dados.json'), JSON.stringify(modelos))
console.log(Object.keys(modelos).length, 'modelos')
