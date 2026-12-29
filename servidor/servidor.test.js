import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Client, StreamableHTTPClientTransport } from '@modelcontextprotocol/client'
import { criarServidor, estudar } from './servidor.js'
const dados = JSON.parse(readFileSync(new URL('./dados.json', import.meta.url)))
const lisboa = { nome: 'Lisboa', lat: 38.7111, lon: -9.1383 }
assert.equal(estudar(dados, {}).estudo, undefined)
assert.equal(estudar(dados, { local: lisboa }).faltas.length, 4)
assert.ok(estudar(dados, { aceitar_hipoteses: true }).faltas)
const a = estudar(dados, { local: lisboa, aceitar_hipoteses: true }).estudo
assert.ok(a.modelo.startsWith('pt-') && a.pisos > 0 && a.hipoteses.length > 3)
assert.ok(estudar(dados, { local: lisboa, modelo: 'nada' }).erro)
assert.ok(estudar(dados, { local: lisboa, modelo: 'pt-pombalino', pisos: 4, largura: 3, profundidade: 30, fachada: 180 }).erro)
assert.equal(estudar(dados, { local: lisboa, modelo: 'bloco', pisos: 3, area_total: 300, fachada: 180 }).estudo.areaTotal, 300)
const s = criarServidor(dados)
const c = new Client({ name: 'teste', version: '1' })
await c.connect(new StreamableHTTPClientTransport(new URL('https://x.test/ligar'), { fetch: (u, i) => s.fetch(new Request(u, i)) }))
assert.deepEqual((await c.listTools()).tools.map(t => t.name).sort(), ['criar_estudo', 'modelos_tradicionais'])
const r = await c.callTool({ name: 'criar_estudo', arguments: { local: lisboa, modelo: 'pt-pombalino', pisos: 4, largura: 12, profundidade: 16, fachada: 90 } })
assert.match(r.content[0].text, /#ia=/)
await c.close()
console.log('conector: certo')
