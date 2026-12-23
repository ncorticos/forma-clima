# Registo normativo preliminar · 16 dezembro 2026

Âmbito internacional para estudos de forma, energia e ambiente interior. Referências de catálogo identificadas, sem certificação do motor. A data indica a consulta. As edições abaixo são as publicações de base encontradas. Não foi verificada a totalidade das emendas, corrigendas, transições e adoções. Nenhuma está declarada como implementada integralmente.

## ISO · referências de método

| Referência | Aplicação a desenvolver e validar |
|---|---|
| [ISO 52000-1:2017](https://www.iso.org/standard/65601.html) | Fronteira de avaliação, usos, energia entregue e exportada |
| [ISO 52003-1:2017](https://www.iso.org/standard/65662.html) | Indicadores e comparabilidade de resultados |
| [ISO 52018-1:2017](https://www.iso.org/standard/65701.html) | Indicadores parciais da envolvente e balanço térmico |
| [ISO 15927-1:2003](https://www.iso.org/standard/29559.html) | Vento no local pela rugosidade do terreno |
| [ISO 15927-4:2005](https://www.iso.org/standard/41371.html) | Construção e qualidade do ano climático horário. Um EPW não garante este método |
| [ISO 52010-1:2017](https://www.iso.org/standard/65703.html) | Transformação de dados climáticos e radiação em superfícies inclinadas |
| [ISO 52016-1:2017](https://www.iso.org/standard/65696.html) | Necessidades, temperatura interior e cargas sensíveis e latentes |
| [ISO 52016-3:2023](https://www.iso.org/standard/75395.html) | Elementos adaptativos da envolvente |
| [ISO 52017-1:2017](https://www.iso.org/standard/65698.html) | Procedimentos gerais para cargas e temperaturas |
| [ISO 52022-1:2017](https://www.iso.org/standard/65785.html) e [52022-3:2017](https://www.iso.org/standard/66488.html) | Combinação entre vidro e proteção solar |
| [ISO 6946:2017](https://www.iso.org/standard/65708.html) | Resistência térmica e transmitância dos elementos |
| [ISO 10211:2017](https://www.iso.org/standard/65710.html) | Fluxos nas pontes térmicas |
| [ISO 13789:2017](https://www.iso.org/standard/65713.html) | Coeficientes de transferência por transmissão e ventilação |
| [ISO 9972:2015](https://www.iso.org/standard/55718.html) | Ensaio de permeabilidade ao ar. Requer medição |
| [ISO 17772-1:2017](https://www.iso.org/standard/60498.html) | Parâmetros de ambiente interior por utilização |
| [ISO 7730:2025](https://www.iso.org/standard/85803.html) | PMV, PPD e desconforto local dentro do domínio aplicável |

## CEN · onde não se encontrou ISO equivalente

| Referência | Aplicação |
|---|---|
| [EN 16798-7:2017](https://epb.center/document/en-16798-7/) | Caudais de ar, ventilação natural incluída. É o módulo M5-5, que fornece o caudal à ISO 52016-1 |

## Referências técnicas de utilização internacional

A ASHRAE publica normas de origem norte-americana. Só aplicar os perfis escolhidos, explicitando âmbito, hipóteses e diferenças relativamente à ISO.

- [ASHRAE 169-2021](https://www.ashrae.org/technical-resources/bookstore/weather-data-center) para dados climáticos de projeto. Verificar [adenda a](https://www.ashrae.org/File%20Library/Technical%20Resources/Standards%20and%20Guidelines/Standards%20Addenda/169_2021_a_20251231.pdf). Zonas ASHRAE e Köppen–Geiger têm critérios próprios.
- [ASHRAE 55-2023](https://www.ashrae.org/technical-resources/bookstore/standard-55-thermal-environmental-conditions-for-human-occupancy) para conforto e aplicabilidade do método adaptativo.
- [ASHRAE 62.1 e 62.2, edições 2025](https://www.ashrae.org/technical-resources/bookstore/standards-62-1-62-2) para ventilação e qualidade do ar segundo ocupação. A velocidade exterior não demonstra renovação de ar.
- [ASHRAE 90.1-2025](https://ashrae.org/technical-resources/bookstore/standard-90-1) e [90.2-2024](https://www.ashrae.org/technical-resources/standards-and-guidelines/titles-purposes-and-scopes) como perfis energéticos opcionais, verificando o âmbito residencial.
- [ASHRAE 140-2023 e adendas](https://www.ashrae.org/technical-resources/standards-and-guidelines/standards-addenda) para ensaios de software. Registar versão e resultados para cada caso. Testar também a interface que gera a geometria.

## Códigos-modelo ICC

[IECC 2024](https://codes.iccsafe.org/content/IECC2024V1.2/index) e [IgCC 2024](https://www.iccsafe.org/products-and-services/i-codes/igcc/) são referências opcionais. A adoção legal depende da jurisdição. Preservar as edições incorporadas por referência em cada código.

## Critério de publicação profissional

Por indicador guardar norma, edição, adenda, cláusula, método escolhido, entradas, origem, unidades, tolerância, caso de teste, versão do motor e responsável de revisão. Estados propostos — identificado, implementado, ensaiado e verificado. Só declarar seguimento de um método após revisão do texto completo e testes de referência. Nunca deduzir aprovação regulamentar local a partir deste registo.

## Implementação · 22 dezembro 2026 (versão 2.30.0)
Cálculo internacional e regras nacionais em ficheiros separados, para outros territórios.

| Módulo | Conteúdo | Estado |
|---|---|---|
| `iso6946.js` | U de camadas homogéneas (ISO 6946); Rsi 0,13 / 0,10 / 0,17 e Rse 0,04 | implementado; ensaiado com um caso calculado à mão; texto integral da norma não revisto |
| `regras-pt.js` | Portugal: zonas e altitude (Manual SCE, Eq. 2, tabelas 7–10, anexo II), limites (Portaria 138-I/2021) | implementado; parâmetros conferidos automaticamente contra o PDF |
| `normas.js` | painel; sem perfil nacional mostra só o cálculo ISO | implementado |

Novo território: ficheiro com `cobre`, `divisoes`, `usos`, `avalia` e `fontes`, registado em `FormaRegras`.

## Radiação · versão 2.31.0
`iso52010.js`: céu anisotrópico de Perez 1990 (o da ISO 52010-1), nas vistas de radiação exterior e interior. Coeficientes conferidos com pvlib; texto da norma não revisto.
Lisboa, ano, fachada sem obstáculos, kWh/m² (antes → agora): Sul 1252 → 1362 · Este 963 → 1038 · Norte 460 → 434.
Ainda com céu isotrópico: temperaturas de superfície, índice de exposição dos arquétipos, estudo por fachada dos ensaios e vista de quarteirão.


## Energia · versão 2.32.0
`iso52016.js`: método horário da ISO 52016-1 (6.5), a partir da estrutura das equações na folha de demonstração v3.00 do EPB Center (guia: CC BY-NC-ND 4.0; nenhum ficheiro deles está no repositório).
Verificação local, 9504 horas cada: casos BESTEST 600 (aquecimento 5,385 MWh, arrefecimento 8,041) e 940 (1,318 e 3,510), sem diferença hora a hora face à folha. Não é a verificação da cláusula 7.2 da norma.
`energia.js`: bloco retangular de uma zona; sem vegetação nem humidade.
Versão 2.33.0: proteção solar móvel e ventilação noturna, com regras de controlo que são hipóteses de utilização.
Versão 2.34.0: `sombras.js`, sombra da própria implantação e da envolvente sobre a radiação direta e o céu visível.
Versão 2.35.0: `iso13370.js`, laje sobre o terreno ligada à zona horária (nós do pavimento térreo da ISO 52016-1). Fórmulas como na folha do EPB Center; não há caso de referência numérico para o solo (BESTEST não o usa), só ensaios próprios.

Versão 2.36.0: `pontes.js`, pontes térmicas lineares (Htb = Σ ψ·l) no método horário. ψ por perfil nacional (Portugal: Manual SCE, tabelas 33 e 34, iguais nas versões de 2021 e consolidada de 2023) ou introduzidos pelo utilizador (ISO 10211, ISO 14683). Os valores por defeito da ISO 14683 não estão incluídos: o texto não foi consultado.

Versão 2.37.0: varandas nas pontes térmicas (metros por piso e número de pisos, introduzidos pelo utilizador). A sombra das varandas não entra.

Versão 2.38.0: as varandas passam a fazer sombra ao piso de baixo (pala comprida: direta pela altura solar no plano perpendicular à fachada, difusa pelo céu visível). Geometria própria, não revista contra o anexo da ISO 52016-1.

Versão 2.39.0: `en16798.js`, ventilação natural por janelas abertas (EN 16798-7:2017, norma europeia; não se encontrou ISO equivalente). Método das pressões com balanço de massa em cada piso, ou no edifício inteiro com escada aberta; expressão simplificada para fogos com janelas de um só lado. Vento corrigido pela ISO 15927-1; coeficientes de pressão do quadro B.7, com 0 nas fachadas entre 60° e 120° do vento e nas viradas para um pátio fechado (interpretação).
Conferido com os valores numéricos dos ensaios públicos do Home Energy Model (diferença de pressão, caudal numa janela, rugosidade) e com casos de solução fechada; o texto da norma não foi revisto.
Conferido também com a folha de demonstração do EPB Center (Demo_EN_16798-7, 2021-07-13; nenhum ficheiro deles está no repositório): constantes e quadro B.7 iguais; nas 118 horas da série em que manda a temperatura e nas quatro metades de janela guardadas, sem diferença. A folha não resolve o método das pressões em série, por isso esse só ficou conferido abertura a abertura. Entre os dois métodos da norma (Lisboa e Porto, todo o ano), o das pressões dá 0,9 vezes o simplificado na cidade, 1,2 no subúrbio e 1,4 em campo aberto.
Acima de 3 m/s no local o vento não conta mais (valor por defeito da norma no método simplificado, usado também no das pressões, no lugar de quem fecha as janelas com vento forte).
Hipóteses: as janelas abrem com a operativa acima de um limite e o exterior mais fresco (estudo de caso do EPB Center), com o estado da hora anterior; abertura de 15 % do vão; sem portas interiores fechadas, redes, chuva, ruído ou segurança. As fugas da envolvente continuam na renovação de ar de base, um valor fixo.
A massa volúmica do ar passa a depender da altitude da estação (também na renovação de base): em Lisboa muda os resultados em 0,1 kWh/m²·ano.

## Gráficos do clima · versão 2.40.0
`resposta.js`, em «Ver resposta ao clima»: clima da estação cruzado com a planta e as fachadas. Séries, posição do sol, humidade e zonas de Givoni (forma de Manzano-Agugliaro et al., 2015) calculadas pelo Climate Advisor 1.7.0 (EUPL-1.2).
- Classes de temperatura: frio abaixo de 18 °C, ameno até 26 °C, calor a partir de 26 °C; sombra a partir de 20 °C (zona 8). São as do Climate Advisor, não limites normativos de conforto.
- Sol por orientação: ISO 52010-1 em paredes verticais sem obstáculos, albedo 0,2, nos três meses seguidos mais frios e mais quentes.
- Palas: profundidade entre 0,1 e 1 vezes a altura do vão que maximiza a parte do sol direto cortada a 20 °C ou mais somada à que entra abaixo de 18 °C; pala comprida, sem folga. Dispensa-se com menos de 60 h por ano acima de 200 W/m². Critério próprio, para estudo prévio.
- Luz: fator de luz do dia para 300 lx = 300 a dividir pela iluminância difusa horizontal; o valor de referência usa a mediana das 4380 horas com mais luz, como na EN 17037 (método lido em trabalhos que a citam; texto da norma não revisto). Os valores saem da série da estação e podem diferir dos do quadro da norma. Sem iluminância na série, 120 lm/W sobre a radiação difusa.
- Vento: 12 setores de 30°, porque as direções vêm em dezenas de grau e 8 ou 16 setores favorecem alguns rumos. Vento da estação a 10 m, sem correção ao local.
- Cada hora pede uma só medida, pela ordem do Climate Advisor; «medidas passivas» junta ganhos solares e internos, ventilação, inércia e evaporação. Refere-se ao ar exterior, não ao interior do edifício.
