# Conector de IA

Servidor MCP (Cloudflare Worker) que junta a app ao Claude ou ao ChatGPT: https://forma-clima.ncorticos.workers.dev/ligar

Pergunta o que faltar, propõe hipóteses e devolve a ligação `#ia=…` que abre o estudo na app. Não calcula nem guarda nada.

`npm install`, `npm test`, `npm run publicar`. Depois de mudar `ARQ27` ou `mundo.js`, publicar outra vez (atualiza `dados.json`).
