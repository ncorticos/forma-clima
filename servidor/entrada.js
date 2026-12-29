// Entrada do Cloudflare Worker.
import dados from './dados.json'
import { criarServidor } from './servidor.js'
export default criarServidor(dados)
