# Forma e clima 2.0

[Abrir a aplicação no GitHub Pages](https://ncorticos.github.io/forma-clima/)

[Abrir o estudo integrado](formas.html) · [Ler o método](metodo15.md). As novas referências comparam 20 famílias, incluindo oito hipóteses inspiradas na arquitetura vernacular, em 30 locais. A aplicação utiliza as simulações já calculadas e identifica aproximações climáticas. Os estudos das versões 1.3 e 1.4 permanecem acessíveis em separado.

## Ensaio histórico 1.4

[Atlas de pátios](patios.html) e [método](metodo14.md). A recomendação de pátios passa a exigir vantagem nas oito condições comparáveis do ensaio 1.4. Nenhum caso a demonstrou. A referência anterior do Altiplano fica suspensa.

## Ensaio histórico 1.3

Consultar [Método e limitações](metodo13.md) e o [atlas](validacao.html). Os ensaios EnergyPlus são pré-calculados. O cálculo de exposição descrito a seguir serve para triagem, pisos e variantes. A referência usa a regra da versão 1.3 quando aplicável.

## Referência e variante

A área total, altura entre pisos, coordenadas, máscara de horizonte e série meteorológica definem o estudo. A referência fica à esquerda. O pedido inicial pode fixar o número de pisos. Quando não é fixado, avaliam-se de um a oito. A variante à direita permite alterar pisos, forma, orientação e rácio. Repor referência volta aos parâmetros recomendados. A orientação é o azimute do eixo comprido módulo 180°. O CSV exporta a referência e a variante. A pesquisa antiga por três rácios foi retirada.

Para cada hora do EPW, a posição do Sol é calculada a partir da latitude e longitude do projeto no centro do intervalo em hora padrão. I é a irradiação horária sobre a fachada vertical em Wh/m², com céu isotrópico, albedo 0,20 e máscara direta. A contribuição de uma parede por m² e por hora é a soma de max(0, 0,80 × (T − 24) + 0,10 × I) e max(0, 0,80 × (18 − T) − 0,10 × I). O coeficiente solar corresponde a 20 % de vidro com fator solar 0,50. A cobertura e o piso de base usam em conjunto 0,70 × max(0, T − 24, 18 − T) por m² de implantação. Soma-se o ano, divide-se por 1000 e pela área total de pavimento. Este índice em kWh equivalentes/m² serve apenas para ordenação. Não simula o consumo, trocas internas entre zonas, uso, ventilação, luz natural, ganhos internos ou inércia.

A pesquisa avalia 180 eixos com passo de 1°. Para cada família modular, a área de implantação fixa o produto L × W do retângulo exterior. O índice nessa orientação é aL + bW + c. O mínimo interior verifica L/W = b/a. Aplicam-se L ≥ W e uma largura mínima de 3 m para o bloco ou módulo de ala. Não há rácio máximo por país nem por classe climática. A faixa de 1 % é uma análise de sensibilidade a pisos e eixo constantes. Sem dados horários apresenta-se um resultado geométrico provisório por A/V.

A triagem usa custos de parede não negativos e todas as paredes reentrantes. Por construção favorece o bloco, que tem menos perímetro para a mesma área. A vantagem climática de um pátio não pode ser demonstrada por esta função isolada. A interface não sugere um pátio em caso de empate ou ausência de evidência. Um pedido explícito permite estudar essa variante. A verificação de obstáculos é feita na vista Radiação, separada do índice de seleção. A planta profunda exige verificação de programa, luz e ventilação. Os parâmetros térmicos e a tolerância são hipóteses do protótipo. Não são valores prescritos por Olgyay.

O ficheiro ensaio-racios.csv contém um teste reprodutível por local com 600 m², um piso, 3 m de altura, máscara 0°, EPW típico 2011–2025. A coluna warning assinala o aviso do balanço horário do EPW. As diferenças entre cidades incluem diferenças meteorológicas e geográficas. Não constituem recomendações nacionais.

## Design Lab

As cartas psicrométrica, solar e de vento usam o Climate Advisor 1.7.0 de Carlos C. Duarte. Módulo independente em iframe, EUPL-1.2, com ponte de dados EPW, tradução portuguesa selecionada e ajuste à página. A ligação Código-fonte adaptado fornece o HTML legível do módulo. A licença está em Climate-Advisor-LICENSE.txt. Nos ficheiros horários compactos, as colunas em falta são assinaladas como indisponíveis e a pressão é estimada pela altitude. As zonas bioclimáticas podem sobrepor-se. A distribuição das necessidades prioritárias classifica cada hora uma só vez.

O botão «Ver resposta ao clima» abre seis gráficos (`resposta.js`, desenho próprio) com os dados horários e as zonas calculados pelo mesmo módulo, num iframe escondido, e com a planta e as fachadas do edifício escolhido: o ano hora a hora, a radiação por orientação, a carta solar com a pala de cada fachada, a luz do céu, a rosa dos ventos e a carta psicrométrica. Descrevem o clima e a geometria; não simulam o edifício. Os critérios estão em normas.md. Se o módulo não responder, a janela mostra os desenhos e as médias mensais. Teste: `node teste-resposta.cjs`.

As fichas vernaculares reinterpretam dados do [Architecture Advisor PT](https://ncorticos.github.io/architecture-advisor-2-pt/) e do [Architecture Advisor PL](https://ncorticos.github.io/architecture-advisor-2-pl/). Os desenhos são esquemáticos e os parâmetros dos arquétipos não representam necessariamente medições. A ação de comparação usa rácio e número de pisos à área do projeto com cobertura plana.

## Sombra, radiação e vento

OpenFreeMap e MapLibre fornecem volumes cartográficos de altura indicativa. A análise prioriza o atributo height dos contornos fechados do OpenStreetMap na consulta de 250 m. A associação espacial com os volumes do mapa é aproximada. Na ausência desta informação usa render_height ou 6 m. As alturas declaradas podem conter erros e não foram verificadas por levantamento. O raio inclui contornos que intersetam o círculo, desde que não se sobreponham ao projeto. A contagem pode incluir partes de edifícios. A implantação permite deslocar o centro do estudo sem mudar de estação. Estudar este ponto atualiza a consulta. As sombras animadas são projetadas no solo plano a partir da hora solar aparente aproximada. O relevo, a vegetação e os vãos dos vizinhos não são resolvidos.

Na vista Radiação, a autossombra direta é calculada por interseção com os prismas do projeto em cinco segmentos por face modular e piso. A obstrução dos vizinhos usa um mapa de alturas de 1 m, 180 direções, passo de 0,75 m no raio e quatro amostras de cobertura por módulo. A comparação relativa conserva as condições do projeto isolado. O efeito de obstrução sobre as parcelas refletida e difusa não está incluído. A consulta regional de densidade usa um serviço distinto e pode falhar mesmo quando os mosaicos estão disponíveis.

O ensaio CFD corre num Web Worker local. Os volumes são discretizados por centros de células em planta e arredondados por excesso em altura. A malha varia de 48 a 80 células por lado num domínio de 2,8 vezes o raio. Camadas de 3 m, mínimo de 12, com espaço acima das coberturas. Limite de 150 m para obstáculos resolvidos. A vista Vento pode restringir a envolvente às alturas explícitas. Confirmar a cobertura no painel, sobretudo depois de deslocar a implantação. Use «Estudar este ponto» para renovar a consulta OSM.

O modelo experimental usa velocidades nas faces e pressão nos centros, transporte explícito a montante, difusão efetiva constante de 0,045 vezes o menor passo espacial com velocidade de referência unitária, correção de pressão por 12 varrimentos SOR por passo e 64 passos. Perfil inicial e lateral de potência 0,22 referido a 10 m com compensação da difusão do perfil de entrada. Sem fluxo normal no solo, nos sólidos e no topo. A leitura inclui a variação máxima no último passo e a divergência residual. Não existe teste de independência de malha, modelo atmosférico de turbulência validado ou garantia de convergência.

Para a estimativa anual, agrupar as horas por oito setores, aplicar a razão de velocidade horizontal simulada a 1,5 m à velocidade meteorológica de cada hora e contar as horas acima de 5 m/s. Incluem-se calmarias. Exigem-se 95% de horas válidas, opção do estudo. A transposição assume vento horário de referência a 10 m, sem correção regional de rugosidade. A fração de área contabiliza todas as células livres no círculo, incluindo logradouros e áreas sem acesso público. As bandas A–E seguem os intervalos de conforto apresentados por [Blocken et al. (2016), quadro 1](https://pure.tue.nl/ws/portalfiles/portal/16601170/BlockenPedestrian2016.pdf#page=4). Uso exploratório, sem certificação NEN 8100 ou avaliação de perigo, rajadas ou conforto térmico.

## Referências

Victor Olgyay, Design with Climate (1963), p. 89. [Depecker et al.](https://doi.org/10.1016/S0360-1323(00)00044-5) sobre envolvente e clima. [Muhaisen](https://www.sciencedirect.com/science/article/pii/S0360132305002830) sobre pátios e sombra. [Climate Advisor](https://cfcduarte363.github.io/climate-advisor/). [OpenMapTiles](https://openmaptiles.org/docs/schema/). MapLibre GL JS 5.6.1 incluído no HTML, licença em MapLibre-LICENSE.txt.

## Área de estudo

A conversa acompanha as maquetas em ecrãs largos. O cabeçalho mostra a localização e a altura geométrica do Sol em hora solar local, das 4 às 20 horas, para declinações de ±23,44°. A legenda indica a altura ao meio-dia solar. As curvas representam o Sol acima do horizonte ideal, sem refração nem obstruções. Este gráfico é independente da avaliação da radiação por EPW.

## Ditado

O microfone da conversa usa SpeechRecognition ou webkitSpeechRecognition em HTTPS ou localhost. A ativação pede autorização ao utilizador. Premir novamente para terminar, rever e enviar. Esc ou Cancelar ditado restaura o rascunho. A captação termina ao ocultar a página ou ao fim de dois minutos. A aplicação não guarda gravações. O serviço de voz do navegador pode enviar áudio para reconhecimento remoto e exigir Internet, independentemente do modelo local de IA. A preferência de língua fica guardada neste navegador.

O seletor oferece 69 variantes de ditado, sujeitas ao suporte do dispositivo. A interpretação dos comandos de projeto é em português, com apoio parcial para instruções básicas em inglês. Não há tradução automática geral. O reconhecimento de quantidades cobre, por exemplo, «três mil e quinhentos metros quadrados». Rever sempre o texto antes do envio.

[Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)

## Versão 0.7

## Dados horários automáticos no GitHub Pages

A publicação estática inclui 112 entradas (108 EPW completos comprimidos e quatro séries compactas). Inclui as 45 entradas portuguesas do catálogo de trabalho. Esta distribuição é uma amostra internacional. A cobertura expandida é construída pelo fluxo de publicação antes de colocar o site online.

O GitHub Pages publica os ficheiros da versão em cada atualização de main através de GitHub Actions. Para preparar também o catálogo mundial, executar manualmente o fluxo Forma e clima com a opção de catálogo mundial.

O fluxo prepara os 17 329 caminhos de stations.json, reutiliza os ficheiros em cache, retenta falhas de transferência e exclui séries que não consegue validar. A primeira preparação transfere vários GB e pode demorar horas. Está limitada a dois inícios de pedido por segundo e cinco tarefas simultâneas. Falhas e limites do fornecedor podem reduzir a cobertura. Se a cobertura for inferior a 95% ou o site ultrapassar o limite de tamanho, a publicação é interrompida. Uma nova execução recupera a cache disponível. O processo mundial ainda não foi executado no GitHub. Estimativa com base nos 88 exemplos completos, cerca de 0,8 GB incluindo os dados de arranque. Ver [limites do Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) e [fluxos de publicação](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages).

No navegador, a versão estática solicita tmyx.json e depois o ficheiro da estação mais próxima até 50 km. Tenta até três estações se necessário. Só apresenta resultados horários quando a série foi validada. Mantém até quatro estações em memória no separador. A mudança de local cancela a transferência anterior. Sem estação utilizável, consulta a reanálise ERA5 de 2023 em UTC. Se esta falhar conserva os dados regionais disponíveis. A importação de ficheiro pessoal continua opcional.

Os .epw.gz preservam os originais. Os .bin.gz são derivados compactos com o cabeçalho de localização, calendário, temperatura, humidade relativa, radiação global, direta normal e difusa, rumo e velocidade do vento. Não contêm os restantes campos de um EPW exportável. As sete colunas meteorológicas são guardadas como inteiros com escala própria. Teste de ida e volta nos 88 originais com o descodificador JavaScript, 9 250 560 valores idênticos incluindo data e hora. O navegador tem de suportar DecompressionStream gzip. A opção Guardar EPW surge apenas para um original disponível.

Fonte dos dados — Lawrie, L.K., Crawley, D.B. (2022). [Development of Global Typical Meteorological Years (TMYx)](https://climate.onebuilding.org/). [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Informação de atribuição](https://weather-service.cscale.io/docs/attribution). Alterações — compressão, seleção de campos e indexação espacial.

## Versão com serviço local

No Mac, executar Abrir.command ou iniciar python3 server.py nesta pasta e visitar http://127.0.0.1:8766/. Requer Python 3 e curl. Fechar o processo com Ctrl+C. O serviço escuta apenas na máquina local. A versão estática tem um catálogo próprio e funciona sem Python no navegador.

Uma pesquisa por nome abre a localidade quando há um único resultado. Confirmar homónimos. Coordenadas em graus decimais também funcionam por ligação com ?ll=-33.87,151.21. O exemplo de Lisboa conserva a série regional offline. A aquisição EPW e o contexto urbano requerem Internet. A pesquisa transmite termos e coordenadas à Open-Meteo e coordenadas ao Overpass. O serviço local pede o ficheiro ao OneBuilding. Em Pages o navegador lê os dados publicados no próprio site.

O catálogo de 16-12-2026 reúne 17 329 caminhos de estação nos KML TMYx das sete regiões WMO do Climate.OneBuilding.org. Preferência pelo período 2011–2025 quando disponível. Procura até três alternativas num raio de 50 km, por distância, com cache em memória. A altitude é indicativa, sem ponderação na escolha. Conferir litoral, exposição, rugosidade e altitude. A localização do projeto é mantida. O EPW pode ser substituído. Aceita 8760 horas em ordem de calendário. A classe climática estimada provém de ERA5, separada do ano típico. A estimativa urbana usa contornos OSM sem descontar todos os pátios e sem recorte na fronteira. Sem ajuste térmico por densidade.


vernacular.csv recolhe até 100 resultados por cada uma de 30 consultas title.search da OpenAlex, por citações, deduplicados por DOI ou identificador. Inclui resultados irrelevantes. Antes de associar um artigo a um sítio, verificar o texto, a localização real do caso, época, amostra, configuração, comportamento medido e condições de transferência. Não usar a afiliação dos autores como localização do edifício. Ver normas.md para os métodos a validar.

## Radiação na fachada

Para cada normal exterior, em graus horários a partir do norte geográfico, somam-se DNI × máximo(0, produto escalar entre direção solar e normal), DHI/2 e GHI × 0,20/2. São energias horárias. A hipótese isotrópica em fachada vertical torna a parcela difusa e a refletida independentes do azimute. A grelha anual de 1° é refinada em 0,1° junto dos picos. O intervalo a 1% usa passos de 1°. O desvio é relativo ao sul no hemisfério norte e ao norte no sul. A referência equatorial a latitude zero é convencional. O método pode falhar com céu anisotrópico, obstruções direcionais ou dados horários inconsistentes.

## Histórico da versão 1.2 antes do ajuste horário

O registo de hora 1 representa o intervalo 00h00–01h00 em hora local padrão. Usa-se 00h30, com a data original de cada linha TMY, desvio UTC fixo do cabeçalho e sem mudança de hora sazonal. Aceitam-se 8760 registos horários consecutivos por mês, dia e hora, com minutos constantes de 0, 30 ou 60. O erro de fecho na estação compara GHI com DHI + DNI × máximo(0, seno da altura solar). Se o erro médio dos extremos do intervalo melhorar mais de 2 Wh/m² em relação ao centro, surge um aviso. Na versão 1.2 não se aplicava desvio. A versão 1.3 usa o ajuste mensal descrito no método. A transposição faz-se nas coordenadas do projeto. Esta escolha é consistente com a aproximação ao centro do intervalo. Não prova a sincronização dos dados de origem.

Ensaio em 16-12-2026 com pvlib 0.16.1, NREL SPA, zénite geométrico, inclinação 90°, albedo 0,20 e céu isotrópico. Pesquisa independente de 3600 azimutes. Desvio máximo de energia comparado nos 360 graus inteiros. A mesma entrada e hipótese de transposição são essenciais para comparar os motores.

| Local | Aplicação | pvlib | Energia anual da aplicação | Energia anual pvlib | Maior diferença |
|---|---:|---:|---:|---:|---:|
| Lisboa | 151,1° | 151,1° | 1279,896 | 1279,908 | 0,044 |
| Sydney | 332,3° | 332,3° | 1228,337 | 1228,364 | 0,035 |

Energias em kWh/m². As séries TMYx 2011–2025 apresentam resíduos de fecho de 14,31 e 14,57 Wh/m², respetivamente. A validação refere-se ao algoritmo e às duas entradas, sem verificação independente dos valores meteorológicos. Para implantação definitiva, repetir com série local de proveniência independente e obstáculos reais.

Para repetir, guardar os EPW originais de Lisboa-Geof 085350 e Sydney Observatory Hill 947680 como lis.epw e syd.epw. Com Node e Python com pvlib 0.16.1 instalados, executar na pasta do projeto.

```
python3 validar.py index.html lis.epw 38.72 -9.14
python3 validar.py index.html syd.epw -33.87 151.21
```

[EPW](https://bigladdersoftware.com/epx/docs/9-0/auxiliary-programs/energyplus-weather-file-epw-data-dictionary.html) · [Centro do intervalo](https://pvlib-python.readthedocs.io/en/latest/gallery/irradiance-transposition/plot_interval_transposition_error.html) · [Dados TMYx](https://climate.onebuilding.org/sources/)

## Maquetas

O eixo azul é paralelo à fachada laranja. A seta laranja aponta para o exterior. Um eixo de 75° é equivalente a 255° e tem normais de 165° e 345°. No quadrado, o eixo escolhe um dos lados equivalentes. O ângulo da planta é mensurável. A axonometria representa a projeção da mesma geometria, com encurtamento dos eixos.


Referências — https://www.gml.noaa.gov/grad/solcalc/solareqns.PDF e https://pvpmc.sandia.gov/modeling-guide/1-weather-design-inputs/plane-of-array-poa-irradiance/ . Mapa Natural Earth 1:110m. Se o Overpass falhar, a aplicação envia a extensão da área à API OpenStreetMap. Antes de disponibilizar publicamente, prever um serviço geográfico adequado ao volume de utilização.

Para reproduzir os dados auxiliares, usar uma cópia com as pastas work/vern e outputs/pro. Guardar a página inicial https://climate.onebuilding.org/ em work/one. Executar catalog.py, expand.py e data.py nesse diretório de trabalho. As consultas externas e os catálogos podem mudar.

## 0.4.2 · comparação independente e pesquisa

Em Lisboa, o gráfico fixo usa o ponto 38,72 N, 9,14 O, SARAH3 2011–2023. Usam-se as horas UTC indicadas (minuto 10), sem deslocamento. A componente direta no plano de seguimento a dois eixos fornece DNI. A série horizontal fornece difusa e global. A comparação usa o mesmo céu isotrópico e albedo 0,20 do EPW. As três simulações verticais do próprio PVGIS usam o modelo do fornecedor. O máximo de 206,4° refere-se à primeira análise. A comparação dos dez meses coincidentes exclui abril e outubro de 2025. Não foi demonstrada uma correção horária universal. Em locais com alerta, a maqueta solar inicia-se voltada ao equador. A comparação SARAH3 está disponível apenas para o exemplo de Lisboa. Para reproduzir, executar lisboa.py com o ficheiro original em work/lis.epw.

[Manual PVGIS](https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/pvgis-5-user-manual_en)

A pesquisa reconhece frases portuguesas simples e países por nome. Rabat e Rabá sem qualificador abrem a capital marroquina. Um país indicado explicitamente tem precedência. Uma ligação com ?q=Rabat inicia a pesquisa automática.

## 0.5 · interpretação de frases e referências métricas

O índice local foi adaptado de [GeoNames cities15000](https://download.geonames.org/export/dump/), CC BY 4.0, consulta de 16-12-2026. A pesquisa normaliza grafias, reconhece expressões em português e usa países e topónimos para resolver o lugar. Se falhar, tenta a geocodificação externa. Sem modelo de linguagem. Exemplos de pedidos sucessivos — «Túnis», «Mostra a arquitetura vernacular», «Agora dois pisos e 300 m²». Selecionar um único lugar por pesquisa. Os centros de cidade não representam um lote.

Na vista vernacular, a ficha de Tunes usa a média da tipologia da medina central, quadro 1 da [tese de Iman Batita](https://orbi.umons.ac.be/bitstream/20.500.12907/48753/1/Th%C3%A8se%20de%20doctorat%20-%20Iman%20BATITA%20%28vf%29.pdf#page=152). Rabat usa o perímetro retangular de referência da Dar Lamrini no [dossiê patrimonial](https://whc.unesco.org/document/169121#page=91). Planta e corte são adaptações paramétricas e as cotas simuladas são separadas dos dados publicados. As outras fichas locais são Lisboa, Sydney e Fez.

## 0.6 · conversa e GitHub Pages

Para servir a versão estática, o conteúdo do pacote Pages deve ficar na pasta publicada, com index.html na raiz. Não há compilação ou chave de API. O serviço local Python continua opcional para a transferência de EPW. No GitHub Pages os dados horários são lidos automaticamente da pasta epw do site. A consulta regional e a envolvente dependem de serviços externos.

O botão Ativar IA carrega [Qwen2.5 0.5B Instruct](https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct) na revisão 22942cb7d7ba4cc81bb4673549ca4d4614469b5e, Q8, com Transformers.js 3.8.1 e ONNX Runtime via WebAssembly num Web Worker. A primeira transferência requer aproximadamente 520 MB e memória de execução adicional. A reutilização da cache depende do navegador e da origem. O histórico é transitório e não é enviado para um serviço de conversação. A biblioteca e o modelo são obtidos de jsDelivr e Hugging Face. Clima, geocodificação externa opcional e cartografia usam serviços próprios.

O modelo classifica intenções. Os pedidos de ajuste explícitos têm prioridade, com validação local de intervalos. As explicações combinam regras, tema e dados atuais. As sugestões da IA precisam de ser selecionadas para mudar a geometria. Pode haver classificações erradas e perguntas sem resposta. A IA não substitui simulação, validação de normas ou projeto. A conversa e a lista de alterações da caixa de texto duram enquanto a página estiver aberta. Desfazer não recupera um EPW importado se voltar a uma localização anterior.

Teste de regressão — pedir «Gostaria de estudar a cidade de Beja no Alentejo, Portugal. Edifício de um só piso compatível.» Confirmar um piso em ambos os modelos antes e depois do clima. Testar «mais um piso», «desfaz» e «casa térrea». Verificar que uma sugestão nunca altera o número de pisos sem seleção explícita.

## Atlas e polos

Abrir validacao.html para consultar a grelha comum do EnergyPlus. Os cálculos no navegador continuam a ser estimativas de exposição. Lisboa é o exemplo inicial. Sydney sem país aponta para a Austrália. Antártida sem estação aponta para Amundsen–Scott. No polo o meridiano é convencional. O mapa 3D fica limitado a ±85°.

A série north.json contém [ERA5 via Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api), CC BY 4.0, ponto 90 N 0 E, 2023 e 1 de janeiro de 2024. Radiação média da hora precedente, vento e temperatura no fim do intervalo. Os pedidos de outras células dependem de rede e quotas. Verificar os [termos de utilização](https://open-meteo.com/en/terms) antes de exploração comercial. Um ano de reanálise não constitui um TMY.

## Vistas do lugar · 1.7

Radiação apresenta as médias de cobertura e a malha de fachadas por piso no mapa. A escala depende do período. Clima mostra as trajetórias solares, os indicadores horários do projeto e, quando disponíveis, as normais ERA5 de 1991–2020. A contagem de horas com DNI médio superior a 120 W/m² é um indicador aproximado de insolação. A neve em cm é a soma das quedas de neve, sem descontar fusão ou compactação. As setas indicam o sentido do vento e as letras a sua origem.

A versão 1.8 substitui o ensaio bidimensional pela análise tridimensional descrita acima.

O comando `node teste-cfd.cjs` verifica o perfil livre, a resposta a obstáculos de 6 e 36 m e a contagem de excedências numa série sintética.

## Maquetas regionais · versão 2.0

A pasta modelos contém quatro vistas SVG para cada um dos 161 arquétipos gerados a partir de [Architecture Advisor PT](https://github.com/ncorticos/architecture-advisor-2-pt) e [Architecture Advisor PL](https://github.com/ncorticos/architecture-advisor-2-pl). São 131 habitações e 30 estruturas de apoio. As plantas e os cortes usam a compartimentação predefinida dos modelos. Os textos de localização polacos podem aparecer em inglês. Os desenhos são exemplos interpretativos e não levantamentos verificados.

O índice local contém 604 entradas de referência. Integra as regras de seleção das duas aplicações, as respetivas listas urbanas, os locais documentados e as coordenadas do índice da Forma e Clima. Algumas regiões são aproximadas pelo ponto de referência regional mais próximo. A pesquisa por proximidade está limitada a 24 km e pode falhar junto a fronteiras. Os desenhos são pedidos individualmente ao servidor. A opção de comparação usa um bloco retangular de cobertura plana, sem transferir os resultados de simulação para o edifício histórico.

A leitura em corte de lotes estreitos segue o método narrow_house_section_design facultado pelo autor, inspirado em @mettle.spaces. A sequência é um ensaio independente de luz zenital, continuidade do vazio, ventilação por efeito de chaminé, proteção de fachada, vista longitudinal e ligação entre pisos. Para uma frase com largura, assume profundidade de 14 m e dois pisos se não especificados. Não calcula caudais ou iluminâncias.
