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

## Ponto de partida (2.47.2, 24-12-2026)
84 frases em `teste.json`, sem rede e **sem o modelo de IA ligado**: **48 certas (57 %)**; 25 ficam à espera do modelo.

| Bem | Falha |
|---|---|
| local, área, altura, rotação, pisos com número | separadores (0/7), modo (1/5), arquétipos do mundo (1/5), explicações (1/7), modelos (6/12) |

Falhas que são das regras, não do modelo: «acrescenta um andar», «tira um andar», «não gostei, volta atrás», «mostra a casa de Banguecoque», «modo solar».

Medir outra vez: servir a pasta do projeto, abrir a app e correr `medir.js` na consola.
As frases de teste nunca entram nos dados de treino.
