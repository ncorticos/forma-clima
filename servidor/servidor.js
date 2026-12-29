// Servidor MCP da app Forma e Clima: pergunta o que falta, propõe hipóteses e devolve a ligação que abre o estudo. Não calcula nem guarda nada.
import { createMcpHandler, McpServer } from '@modelcontextprotocol/server'
import * as z from 'zod/v4'

export const APP = 'https://ncorticos.github.io/forma-clima/'
const MAX_CORPO = 20_000
const INSTRUCOES = 'App portuguesa «Forma e Clima», estudos bioclimáticos de arquitetura. Usa este servidor quando a pessoa quiser estudar um edifício ou uma casa num local, ou falar em «Forma e Clima». Junta na conversa: local (com latitude e longitude), tipo de modelo tradicional, número de pisos, planta (largura e profundidade, ou área) e orientação da fachada principal. Chama "criar_estudo" com o que a pessoa disse; o que ela não disse não se inventa: a ferramenta devolve as perguntas e uma hipótese para cada dado em falta. Pergunta-as todas de uma vez. Só ponhas "aceitar_hipoteses" depois de ela aceitar. Os resultados vêem-se na app, pela ligação: não inventes valores. Fala em português de Portugal, salvo se te falarem noutra língua.'
const soLe = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
const texto = (text, mau) => ({ content: [{ type: 'text', text }], ...(mau ? { isError: true } : {}) })
const num = v => String(Math.round(v * 10) / 10).replace('.', ',')
const km = (lat, lon, m) => Math.min(...m.locais.map(([, a, b]) => Math.hypot((a - lat) * 111, (b - lon) * 111 * Math.cos(lat * Math.PI / 180))))
const perto = (dados, lat, lon) => Object.entries(dados).map(([id, m]) => ({ id, m, d: km(lat, lon, m) })).sort((a, b) => a.d - b.d)
const linha = (id, m, d) => `${id} · ${m.nome} · ${num(m.frente)} × ${num(m.profundidade)} m · ${m.pisos} piso(s) · ${m.locais[0][0]}${d == null ? '' : ` · ${Math.round(d)} km`}`
const BLOCO = { nome: 'Edifício novo, sem modelo tradicional', pisos: 2, alturaPiso: 3, areaPiso: 100 }

export const escreverLigacao = estudo => APP + '#ia=' + btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(estudo)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')

export function estudar(dados, p) {
  const temLocal = p.local != null
  const vizinhos = temLocal ? perto(dados, p.local.lat, p.local.lon) : []
  if (p.modelo && p.modelo !== 'bloco' && !Object.hasOwn(dados, p.modelo)) return { erro: `O modelo «${p.modelo}» não existe. Chama "modelos_tradicionais" para ver os identificadores.` }
  let id = p.modelo
  const faltas = [], hipoteses = []
  if (!temLocal) faltas.push('Local: onde fica o edifício? (localidade; não há hipótese possível). Depois envia nome, latitude e longitude.')
  if (!id && temLocal) {
    const prox = vizinhos.filter(v => v.d <= 150).slice(0, 4)
    faltas.push(`Modelo: que tipo? Hipótese: ${prox.length ? prox[0].m.nome + ' («' + prox[0].id + '»)' : BLOCO.nome + ' («bloco»)'}. Opções: ${[...prox.map(v => `«${v.id}» ${v.m.nome}`), '«bloco» ' + BLOCO.nome].join('; ')}.`)
    id = prox.length ? prox[0].id : 'bloco'
    hipoteses.push('tipo de modelo')
  } else if (!id) faltas.push('Modelo: que tipo de casa ou edifício tradicional, ou um edifício novo?')
  const m = !id || id === 'bloco' ? null : dados[id], fixo = !!m?.fixo
  let pisos = p.pisos, largura = p.largura, profundidade = p.profundidade, area = p.area_total, fachada = p.fachada
  if (fixo) {
    // os modelos do mundo têm medidas próprias na app
    if (pisos || largura || profundidade || area || fachada != null) hipoteses.push('este modelo tem medidas fixas na app: as que foram dadas não se aplicam')
    pisos = m.pisos; largura = m.frente; profundidade = m.profundidade; area = fachada = undefined
  } else if (id) {
    if (!pisos) { pisos = (m ?? BLOCO).pisos; faltas.push(`Pisos: quantos? Hipótese: ${pisos}${m ? ', como no modelo' : ''}.`); hipoteses.push('número de pisos') }
    if (!(largura && profundidade)) {
      if (area) {
        const r = m ? m.frente / m.profundidade : 1, piso = area / pisos
        if (m) { largura = Math.sqrt(piso * r); profundidade = piso / largura; hipoteses.push('proporção da planta (a do modelo)') }
      } else {
        const l = largura ?? (m ? m.frente : Math.sqrt(BLOCO.areaPiso)), f = profundidade ?? (m ? m.profundidade : Math.sqrt(BLOCO.areaPiso))
        faltas.push(`Planta: que largura de frente e profundidade, ou que área total? Hipótese: ${num(l)} × ${num(f)} m por piso${m ? ', como no modelo' : ''}.`)
        largura = l; profundidade = f; hipoteses.push('medidas da planta')
      }
    }
    if (fachada == null) {
      fachada = m?.fachada
      faltas.push(`Orientação: para onde está virada a fachada principal? Hipótese: ${fachada == null ? 'a que a app calcular como melhor' : num(fachada) + '° a partir do norte, como no modelo'}.`)
      hipoteses.push('orientação')
    }
  } else faltas.push('Pisos, planta (largura × profundidade ou área) e orientação da fachada principal.')
  if (faltas.length && (!p.aceitar_hipoteses || !temLocal)) return { faltas }
  const alturaPiso = p.altura_piso ?? (m ?? BLOCO).alturaPiso
  if (!p.altura_piso) hipoteses.push(`altura entre pisos de ${num(alturaPiso)} m`)
  const areaTotal = fixo ? m.area : largura && profundidade ? largura * profundidade * pisos * (m?.emL ? 0.75 : 1) : area
  if (!fixo) {
    if (pisos > (m ? 14 : 8)) return { erro: `A app aceita no máximo ${m ? 14 : 8} pisos para este caso.` }
    if (largura && profundidade) {
      const lim = /pombalino|gaioleiro/.test(id) ? 3 : /^pt-porto-esguia/.test(id) ? 6 : 12
      if (Math.max(largura, profundidade) / Math.min(largura, profundidade) > lim + 1e-9) return { erro: `Neste modelo o lado maior da planta não pode passar ${lim} vezes o menor.` }
    }
  }
  const estudo = { v: 1, modelo: id, lat: p.local.lat, lon: p.local.lon, local: p.local.nome, pisos, alturaPiso, areaTotal: Math.round(areaTotal * 10) / 10, hipoteses }
  if (largura && profundidade && !fixo) Object.assign(estudo, { largura: Math.round(largura * 100) / 100, profundidade: Math.round(profundidade * 100) / 100 })
  if (fachada != null) estudo.fachada = fachada
  if (p.forma && id === 'bloco') estudo.forma = p.forma
  return { estudo, nome: m?.nome ?? BLOCO.nome }
}

export function responder(dados, p) {
  const r = estudar(dados, p)
  if (r.erro) return texto(r.erro, true)
  if (r.faltas) return texto(`Ainda não criei o estudo. Pergunta à pessoa, de uma vez, propondo cada hipótese:\n- ${r.faltas.join('\n- ')}\nQuando ela responder, chama "criar_estudo" outra vez com tudo. Se aceitar as hipóteses, junta "aceitar_hipoteses": true.`)
  const e = r.estudo
  return texto(`Estudo pronto: ${r.nome} em ${e.local} · ${e.pisos} piso(s) · ${num(e.areaTotal)} m²${e.largura ? ` · ${num(e.largura)} × ${num(e.profundidade)} m` : ''}${e.fachada != null ? ` · fachada a ${num(e.fachada)}°` : ''}.\n${e.hipoteses.length ? 'Hipóteses (diz quais são à pessoa): ' + e.hipoteses.join('; ') + '.\n' : ''}Ligação que abre o estudo, com os resultados, na app (escreve-a inteira):\n${escreverLigacao(e)}`)
}

function criarMcp(dados) {
  const s = new McpServer({ name: 'forma-clima', title: 'Forma e Clima', version: '1.0.0' }, { instructions: INSTRUCOES })
  const local = z.object({ nome: z.string().max(80).describe('Localidade'), lat: z.number().min(-90).max(90), lon: z.number().min(-180).max(180) })
  s.registerTool('modelos_tradicionais', {
    title: 'Modelos tradicionais', description: 'Lista os modelos de arquitetura tradicional da app, com identificador e medidas de referência. Com latitude e longitude, mostra os mais próximos primeiro.', annotations: soLe,
    inputSchema: z.object({ lat: z.number().min(-90).max(90).optional(), lon: z.number().min(-180).max(180).optional() }),
  }, ({ lat, lon }) => texto((lat != null && lon != null ? perto(dados, lat, lon).slice(0, 12).map(v => linha(v.id, v.m, v.d)) : Object.entries(dados).map(([id, m]) => linha(id, m))).join('\n') + '\nbloco · ' + BLOCO.nome))
  s.registerTool('criar_estudo', {
    title: 'Criar o estudo na app', description: 'Cria o estudo e dá a ligação que o abre na app Forma e Clima. Envia só o que a pessoa disse: para o que faltar, devolve as perguntas e uma hipótese para cada dado.', annotations: soLe,
    inputSchema: z.object({
      local: local.optional().describe('Onde fica o edifício'),
      modelo: z.string().max(60).optional().describe('Identificador de "modelos_tradicionais", ou "bloco" para um edifício novo'),
      pisos: z.number().int().min(1).max(14).optional(),
      largura: z.number().min(2).max(200).optional().describe('Largura da fachada principal, em m'),
      profundidade: z.number().min(2).max(200).optional().describe('Em m'),
      area_total: z.number().min(5).max(20000).optional().describe('Área de todos os pisos, em m²'),
      altura_piso: z.number().min(2).max(6).optional().describe('Altura entre pisos, em m'),
      fachada: z.number().min(0).max(360).optional().describe('Azimute da fachada principal: 0 norte, 90 nascente, 180 sul, 270 poente'),
      forma: z.enum(['bloco', 'patio', 'L', 'U', 'H', 'T']).optional().describe('Forma da planta, só no edifício novo'),
      aceitar_hipoteses: z.boolean().optional().describe('Só depois de a pessoa aceitar as hipóteses propostas'),
    }),
  }, p => responder(dados, p))
  return s
}

const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS', 'Access-Control-Allow-Headers': '*', 'Access-Control-Expose-Headers': '*' }
export function criarServidor(dados) {
  const mcp = createMcpHandler(() => criarMcp(dados))
  return {
    async fetch(pedido) {
      const { pathname } = new URL(pedido.url)
      if (pathname !== '/ligar') return pathname === '/' ? Response.redirect(APP, 302) : new Response(null, { status: 404 })
      if (pedido.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS })
      if (Number(pedido.headers.get('content-length') ?? 0) > MAX_CORPO) return new Response(null, { status: 413, headers: CORS })
      const r = await mcp.fetch(pedido), h = new Headers(r.headers)
      for (const [k, v] of Object.entries(CORS)) h.set(k, v)
      return new Response(r.body, { status: r.status, headers: h })
    },
  }
}
