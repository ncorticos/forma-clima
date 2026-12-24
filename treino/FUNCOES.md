# Conversa da app: funções a ensinar ao modelo, e ponto de partida

O modelo não responde: escolhe uma função desta lista e o argumento; a app executa, faz as contas e escreve a resposta.

| Função | Argumento | O que faz |
|---|---|---|
| modelos | local (opcional) | botões com os arquétipos do local |
| mundo | cidade | arquétipo de «Explorar o mundo» |
| local | cidade ou coordenadas | muda o local do estudo |
| pisos / pisos_mais / pisos_menos | número | número de pisos |
| area / area_pct | m² ou fator | área do programa |
| altura | m | altura entre pisos |
| rodar / eixo / repor_orientacao | graus | orientação |
| forma | bloco, pátio, L, U, H, T | tipologia em estudo |
| modo | solar, bioclimático, vernacular | abordagem |
| comparar | | compara as formas |
| desfazer | | anula a última alteração |
| resumo | | estado atual |
| explicar | orientação, compacidade, ventilação, clima | explicação com os valores calculados |
| separador | Forma, Clima, Contexto, Radiação, Luminosidade, Ruído, Poluição, Parâmetros | abre o separador |

Ainda fora da conversa e do teste (a juntar antes do treino): sombras e hora solar, vistas 3D e interior, legenda e fontes, materiais, energia e normas, exportar CSV, ficheiro EPW, envolvente e vento.

## Medições (24-12-2026), sem o modelo de IA ligado

| Versão | `teste.json` (84, usadas para escrever as regras) | `teste_novo.json` (27, escritas depois) |
|---|---|---|
| 2.47.2 | 48 (57 %) | não medido |
| 2.48.0 | 80 (95 %) antes da correção de «um andar» e da fachada | 14 (52 %) antes da correção de «para a direita» |

As regras não generalizam: fora das frases para que foram escritas, a conversa acerta cerca de metade. É o que o treino tem de resolver.

## Treino (24-12-2026)
Qwen2.5-0.5B-Instruct + LoRA em MLX neste Mac (1200 passos, ~7 min). `gerar.py` retira qualquer exemplo que contenha uma frase de teste.

| | `teste.json` (84) | `teste_novo.json` (27) |
|---|---|---|
| Regras da app | 80 antes da última correção (escritas para estas frases) | 14 antes da última correção |
| Modelo treinado (MLX, sem quantizar) | 78 | 24 |


### 2.ª volta e modelo convertido (ONNX q8, 499 MB)

| Conjunto | 1.ª volta | 2.ª volta | convertido (q8) |
|---|---|---|---|
| teste (84) | 78 | 79 | 81 |
| teste_novo (27) | 24 | 25 | 25 |
| bateria_diagnostico (83) | 58 | 75 | 75 |
| bateria_exame (80, falhas nunca lidas) | 57 | 66 | 65 |

Total convertido: 246 em 274 (90 %). Todas as frases foram escritas pelo assistente: falta medir com frases do autor.
Falha mais: gralhas em algumas palavras, pedidos com duas ações (só pode escolher uma), algumas cidades do mundo, iurta/riad.

Passos: `python3 gerar.py`; `mlx_lm.lora -c lora.yaml`; `mlx_lm.fuse`; `optimum-cli export onnx --model fundido --task text-generation-with-past onnx`; `python quant.py`; `python avaliar_onnx.py web …`.
### No navegador
A quantização de 8 bits falha no onnxruntime-web (respostas ao acaso), embora passe no Python. Publicado e usado: 4 bits (`python q4.py`, `dtype:'q4'`), 447 MB: 238 em 274 (87 %) no Python. `ncorticos/forma-clima-conversa`, ligado na 2.49.0.

Dentro da app, no navegador (modelo e regras juntos): `teste.json` 82/84, `teste_novo.json` 25/27, `bateria_diagnostico.json` 74/83; o exame não chegou a correr inteiro.
