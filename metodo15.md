# Forma e clima 1.6 · Transferência de estratégias vernaculares

## O que se testa

Uma hipótese geométrica pode melhorar o desempenho de uma forma de referência quando muda o clima? Para cada uma das 30 classes Köppen-Geiger escolheu-se uma série meteorológica do estudo anterior. O ensaio cruzou todas as oito estratégias com todos os locais, incluindo os polares. A origem identifica o precedente. Não se atribui uma tradição construtiva a uma classe climática nem se infere a sua presença no lugar da obra.

Cada ensaio conserva 600 m² de área de pavimento e 1 800 m³, de um a três pisos. Os precedentes motivam a estratégia. **Todas as dimensões, frações envidraçadas e proporções são escolhas experimentais.** Não foram reproduzidos materiais tradicionais, divisões, coberturas inclinadas, ocupação histórica ou hábitos de abertura dos vãos. Em particular, a ventilação por zona mantém uma área de abertura nominal independente do vidro. Assim, os resultados não demonstram o desempenho da ventilação real dos precedentes.

| Código | Precedente e fonte | Tradução geométrica | Controlo |
|---|---|---|---|
| A · Casa elevada com beirais | [Rumah Melayu · Malásia](https://livrepository.liverpool.ac.uk/3174402/1/491107.pdf#page=31) | Pavimento a 2,40 m e palas de 1,20 m nos quatro lados de cada piso. | E · Pilotis |
| D · Varanda longitudinal | [Engawa e hisashi · Japão](https://www.japan.go.jp/tomodachi/2020/summer2020/traditional_wisdom_and_technology.html) | Apenas o efeito da pala de 1,80 m numa fachada longa por piso. | B · Barra |
| H · Poço de luz | [Skywell · Fujian, China](https://www.sciencedirect.com/science/article/pii/S2352710223002073) | Vazio aberto de ¼ do lado da planta quadrada, 6,25% da implantação. | C · Pátio compacto |
| I · Pátio introvertido | [Riad · Fez, Marrocos](https://www.sciencedirect.com/science/article/pii/S2590123025049321) | Vazio de 25%. Vidro em 8% da fachada exterior e 32% da interior. | P · Pátio |
| J · Frente escavada | [Yaodong · planalto de Loess, China](https://www.sciencedirect.com/science/article/pii/S2352484724002543) | Cobertura e três faces contra terra. Só a frente longa recebe luz. | B · Barra |
| K · Abrigo de duas empenas | [Casas de turfa · Islândia](https://whc.unesco.org/en/tentativelists/5589/) | Apenas as faces curtas abertas. Cobertura plana e lados longos contra terra. Sem turfa modelada. | B · Barra |
| N · Abrigo semienterrado | [Habitação de inverno inuit · Ártico canadiano](https://www.collectionscanada.gc.ca/obj/thesescanada/vol2/002/MR80767.PDF?is_thesis=1&oclc_number=880842296#page=50) | Enterramento de 1,20 m e vidro em 12% do alçado bruto. | M · Semienterrado |
| R · Casa de vãos pequenos | [Alentejo · Portugal](https://doi.org/10.3390/buildings5041242) | Área envidraçada reduzida a 10% de cada fachada. | B · Barra |

As plantas são barras 1∶1,6, exceto H, quadrada. O eixo é medido a partir do norte geográfico no sentido horário. As barras simétricas usam 0° e 90°. D e J testam os quatro quadrantes, com a normal da fachada especial a 90° do eixo. H tem um eixo convencional. A rotação de 180° é equivalente na geometria do controlo. Alterar a fração do vazio em H também altera a dimensão exterior para manter a área de pavimento. Em J e K avalia-se em conjunto o contacto com o terreno e a supressão de janelas.

São 57 novas alternativas por local e 84 anteriores. Os 1 710 novos pares comparam a solução com o respetivo controlo para os mesmos pisos e eixo. Cada caso novo inclui um cálculo anual EnergyPlus 26.2.0 com climatização ideal e um em regime livre, além do Radiance anual. Os resultados das 2 520 alternativas anteriores foram reutilizados. Os pesos de equilíbrio são 40% para a carga sensível, 30% para conforto adaptativo e 30% para luz natural, com redução proporcional do conforto conforme a cobertura e renormalização. Consultar a versão 1.5 abaixo para todos os pressupostos. Os resultados são comparações numéricas exploratórias sem validação por medições nos edifícios de origem.

## Efeito mediano por par

Diferenças face ao controlo. Valores negativos de carga indicam poupança térmica. Conforto e autonomia são diferenças em pontos percentuais, excluindo os casos sem horas adaptativas. As medianas agregam variantes correlacionadas.

| Hipótese | Carga kWh/m²·ano | Conforto | sDA | Pontos |
|---|---:|---:|---:|---:|
| Casa elevada com beirais | -0,60 | 2,64 | -2,60 | 0,62 |
| Varanda longitudinal | -0,07 | 0,11 | -0,83 | 0,27 |
| Poço de luz | -13,10 | 2,23 | 5,09 | 4,98 |
| Pátio introvertido | -0,92 | 0,68 | -22,92 | -3,59 |
| Frente escavada | -9,15 | -2,27 | -69,36 | -15,09 |
| Abrigo de duas empenas | -9,06 | 0,00 | -61,81 | -11,19 |
| Abrigo semienterrado | -2,20 | 0,00 | -19,62 | -3,66 |
| Casa de vãos pequenos | -2,66 | 0,00 | -31,72 | -5,97 |

## Melhor resultado de cada conjunto

O número de candidatos difere entre conjuntos. A diferença entre máximos inclui a escolha de pisos e orientação e não isola a estratégia.

| Classe | Local | Base | Vernacular | Diferença em pontos |
|---|---|---|---|---:|
| Af | Singapura | Galeria de sombra · 47,53 | Casa elevada com beirais · 47,59 | 0,06 |
| Am | Mumbai | Galeria de sombra · 49,67 | Casa elevada com beirais · 49,34 | -0,33 |
| Aw | Banguecoque | Galeria de sombra · 47,82 | Casa elevada com beirais · 47,52 | -0,29 |
| BSh | Marraquexe | Galeria de sombra · 72,13 | Abrigo de duas empenas · 72,87 | 0,74 |
| BSk | Madrid | Semienterrado · 73,17 | Abrigo de duas empenas · 75,33 | 2,17 |
| BWh | Dubai | Galeria de sombra · 61,85 | Casa elevada com beirais · 61,73 | -0,12 |
| BWk | Dunhuang | Semienterrado · 72,12 | Abrigo de duas empenas · 72,17 | 0,05 |
| Cfa | Tóquio | Semienterrado · 70,42 | Abrigo de duas empenas · 70,94 | 0,52 |
| Cfb | Londres | Encosta · 74,52 | Varanda longitudinal · 73,03 | -1,48 |
| Cfc | Reiquiavique | Semienterrado · 68,64 | Varanda longitudinal · 68,49 | -0,16 |
| Csa | Lisboa | Galeria de sombra · 78,07 | Abrigo de duas empenas · 77,77 | -0,30 |
| Csb | Porto | Galeria de sombra · 77,88 | Abrigo de duas empenas · 81,81 | 3,93 |
| Csc | Andes austrais | Encosta · 75,42 | Varanda longitudinal · 74,00 | -1,42 |
| Cwa | Guangzhou | Enterrado com pátio · 63,61 | Abrigo de duas empenas · 63,18 | -0,43 |
| Cwb | Kunming | Semienterrado · 77,11 | Abrigo de duas empenas · 85,71 | 8,60 |
| Cwc | Altiplano | Encosta · 90,80 | Abrigo semienterrado · 89,38 | -1,42 |
| Dfa | Toronto | Encosta · 73,41 | Varanda longitudinal · 71,49 | -1,91 |
| Dfb | Oslo | Semienterrado · 69,60 | Varanda longitudinal · 69,15 | -0,45 |
| Dfc | Yellowknife | Semienterrado · 69,21 | Varanda longitudinal · 68,98 | -0,23 |
| Dfd | Verkhoyansk | Bloco compacto · 65,75 | Varanda longitudinal · 65,32 | -0,43 |
| Dsa | Tunceli | Semienterrado · 72,49 | Abrigo de duas empenas · 71,49 | -1,00 |
| Dsb | Navacerrada | Encosta · 79,11 | Varanda longitudinal · 75,73 | -3,38 |
| Dsc | Akureyri | Pilotis · 66,30 | Varanda longitudinal · 65,86 | -0,44 |
| Dsd | Sibéria oriental | Semienterrado · 64,38 | Varanda longitudinal · 64,13 | -0,25 |
| Dwa | Harbin | Encosta · 72,32 | Varanda longitudinal · 69,96 | -2,36 |
| Dwb | Mohe | Encosta · 71,58 | Varanda longitudinal · 70,63 | -0,95 |
| Dwc | Bayanbulak | Barra · 72,30 | Varanda longitudinal · 72,53 | 0,23 |
| Dwd | Nera | Bloco compacto · 67,00 | Varanda longitudinal · 66,81 | -0,19 |
| EF | Polo Sul | Encosta · 39,89 | Casa de vãos pequenos · 39,81 | -0,08 |
| ET | Svalbard | Semienterrado · 55,45 | Varanda longitudinal · 53,56 | -1,89 |

## Sensibilidade e limites da versão 1.6

Em 180 pares J e K com eixo E–O e seis controlos adicionais dos líderes K com eixo N–S, trocar a temperatura constante do solo por uma curva sazonal alterou a carga em 1,03 kWh/m²·ano na mediana absoluta e até 17,83. Não se modelaram condução tridimensional no terreno, humidade do solo ou permafrost. Confirmar sempre a viabilidade geotécnica.

Os seis primeiros classificados K têm autonomia sDA inferior a 50%. No controlo adicional, a sua pontuação caiu em todos os seis. Em BSh, BSk, BWk e Cfa caiu abaixo do máximo anterior mantido com solo constante. Esta é uma análise unilateral de sensibilidade. Reordenar todas as alternativas exigiria simular todas com o mesmo novo solo.

Nos 480 controlos de malha e amostragem de luz, para um e três pisos com eixo E–O, o desvio absoluto da sDA foi em média 1,40 pp e atingiu 5,36 pp. Excluir as horas assinaladas por gendaymtx alterou a sDA até 2,08 pp. Diferenças pequenas de classificação devem ser lidas com cautela.

Das 3 792 novas execuções térmicas, 3336 emitiram avisos. Estes incluem temperaturas do solo fora do intervalo habitual. Os registos encontram-se em alerts.zip no pacote de estudo. O texto abaixo refere-se exclusivamente à amostra anterior, incluindo as suas contagens e classificações.

---

# Forma e clima 1.5 · Implantação, conforto e luz

## Âmbito

Comparação exploratória de 30 locais e 12 famílias. Em cada local há 28 variantes de planta e orientação em cada um de três números de pisos. São 2 520 alternativas. O EnergyPlus 26.2.0 simulou cada alternativa durante um ano com climatização ideal e em regime livre. Outras 900 execuções testaram a sensibilidade do solo. O Radiance avaliou os mesmos volumes nas horas 08h–18h, todos os dias, em hora padrão. A amostra intencional de um local por classe não representa a distribuição de desempenho dentro de cada classe.

Os EPW do estudo 1.3 mantêm as correções horárias de radiação documentadas em [metodo13.md](metodo13.md). Classificação do ponto da estação no [mapa de Beck et al.](https://www.nature.com/articles/s41597-023-02549-6). Fontes [Climate.OneBuilding](https://climate.onebuilding.org/) e [Open-Meteo / ERA5](https://open-meteo.com/en/docs/historical-weather-api), CC BY 4.0 para os dados de reanálise. Csc, Cwc e Dsd correspondem a células de grelha de 2023. Os demais casos são anos típicos. Em EF, o Polo Sul serve de ensaio extremo, com meridiano convencional. O contacto com gelo ou permafrost exige outro modelo.

## Hipóteses arquitetónicas e literatura

A hipótese de [Olgyay](https://www.jstor.org/stable/j.ctvc77kqb) de que a forma e a exposição solar dependem do clima motiva a variação do eixo. [Depecker et al.](https://doi.org/10.1016/S0360-1323(00)00044-5) motivam a comparação entre compacidade e clima. A [análise paramétrica de formas da IBPSA](https://publications.ibpsa.org/proceedings/esim/2020/papers/esim2020_1254.pdf) fundamenta o interesse em testar recortes de planta. Os valores geométricos são hipóteses deste estudo.

| Código | Ensaio e razão de inclusão |
|---|---|
| Q, B, F | Quadrado, barra 1∶1,6 e barra 1∶3. Comparam profundidade, perímetro, luz e exposição. |
| L, U | Dois ou três braços, com subtração de 25% do retângulo exterior. Ensaio de quatro rotações e autossombra. O U é classificado como aberto para distinguir o pátio fechado. |
| C, P | Pátio quadrado ou retangular 1∶1,6 com 25% de vazio central. A [investigação de Muhaisen](https://www.sciencedirect.com/science/article/pii/S0360132305002830) distingue o efeito da proporção nas sombras. |
| G | Barra com palas de 1,50 m nos quatro lados de cada piso, como aproximação a uma galeria. A [investigação sobre sombreamento fixo e adaptativo](https://www.mdpi.com/2075-5309/12/1/25) justifica testar luz e calor em conjunto. |
| E | Barra elevada 2,40 m, pavimento exposto ao ar. A [investigação sobre pisos elevados em clima tropical](https://mjs.um.edu.my/index.php/JSCP/article/view/4668) motiva o ensaio. A grelha térmica representa a exposição inferior e a altura, sem prever aceleração do vento entre pilares. |
| S | Barra contra encosta com uma fachada longa cega, em contacto com a terra em todos os pisos. Quatro orientações. O modelo exclui o relevo remoto. |
| M | Barra semienterrada a 1,20 m no perímetro. Janelas do piso inferior sobem 0,60 m, mantendo área envidraçada. |
| T | Anel 1∶1,6 enterrado com cobertura e perímetro exterior em contacto com o solo. Aberturas só para o pátio central descoberto. |

Para S, M e T, consultar a [revisão de edifícios protegidos pela terra](https://www.sciencedirect.com/science/article/pii/S0959652624029317), que considera a interação entre energia, luz e ruído, e o [estudo de parede encostada a terra em clima tropical](https://www.mdpi.com/2076-3417/11/1/420). O ensaio não mede ruído. Outras hipóteses elegíveis para investigação incluem dois corpos desligados, átrio com cobertura regulável, cobertura ventilada, vegetação e sistemas de arrefecimento evaporativo. Exigiriam modelos próprios de circulação, humidade ou controlo.

## Geometria e energia

600 m² totais climatizados. Um, dois ou três pisos de 3 m com uma zona livre de compartimentação em cada piso. Mesmas áreas, materiais e controlos. A área efetiva de vidro varia com a superfície de fachada exposta. Cada pano exposto tem uma janela central de largura igual a 40% do comprimento e 1,50 m de altura, 20% de vidro por parede completa. Vidro com U de 2 W/(m² K), fator solar 0,50 e transmissão luminosa nominal de 0,65. Os cortes são esquemáticos. A planta de luz representa a geometria rodada em relação ao norte. Os eixos são amostras discretas, sem procura contínua de um azimute ótimo. As rotações de plantas assimétricas estão registadas em axis, onde 90° identifica o modelo original, eixo x para este e y para norte.

Cargas ideais sensíveis de aquecimento a 18 °C e arrefecimento a 24 °C, 24 horas por dia, por m² de área total. Equipamento de 5 W/m² permanente, infiltração de 0,4 renovações/h. Abertura automática disponível nos dois regimes, 3 m² repartidos pelos pisos, efetividade 0,35, desnível de 1,2 m e coeficiente 0,6. Interior de 22 a 40 °C, exterior de 16 a 24 °C, diferença mínima de 2 °C e vento até 10 m/s. Estes limites fixos podem subestimar o arrefecimento por ventilação em regiões quentes. Os balanços excluem energia final, consumo elétrico de iluminação, cargas latentes e conforto por movimento de ar. Para isolar a forma, todos os casos usam o ar meteorológico, sem impor o arrefecimento do pátio do estudo 1.4. Não equivale a uma simulação de CFD.

O solo principal é uma fronteira à média anual do ar. O controlo usa uma harmónica anual ajustada ao ar da estação, com atenuação e atraso a 2 m de profundidade e difusividade assumida de 0,7 × 10⁻⁶ m²/s, inspirada no [modelo de Kusuda e Achenbach](https://energyplus.readthedocs.io/en/stable/guides/engineering-reference/3.16-undisturbed-ground-temperature-model-kusuda-achenbach.html). Aplicam-se valores mensais a todas as superfícies enterradas nos controlos B, M, S, T e P de eixo 90°, para os três números de pisos. A comparação não resolve condução multidimensional, água subterrânea ou variações por profundidade da parede. A seleção de encosta, pilotis ou enterramento depende de viabilidade topográfica, geotécnica, hidráulica, estrutural, económica e de utilização. As opções de terreno no atlas restringem a procura.

## Conforto adaptativo

No regime livre, os limites de climatização foram afastados e confirmou-se ausência de energia sensível de aquecimento ou arrefecimento. A temperatura operativa foi obtida hora a hora por piso. O indicador segue a [banda adaptativa de 80% documentada no EnergyPlus](https://energyplus.net/assets/nrel_custom/pdfs/pdfs_v24.1.0/EngineeringReference.pdf#page=1560) e o enquadramento do [CBE Thermal Comfort Tool](https://comfort.cbe.berkeley.edu/). Centro = 17,8 + 0,31 × Tprev. Tolerância de ±3,5 °C. Tprev é a média das sete temperaturas médias diárias anteriores, com continuidade anual. Apenas dias com 10 < Tprev < 33,5 °C. O valor apresentado é a fração de horas-piso ocupadas aplicáveis dentro da banda, com pisos de igual área. Não corresponde à percentagem de pessoas satisfeitas. As horas abaixo de 18 °C e acima de 28 °C usam todas as horas ocupadas e são diagnósticos separados. Não se demonstraram todas as condições de aplicabilidade relativas a ocupantes, vestuário e controlo pessoal.

## Iluminação natural

Método de coeficientes de luz, [Radiance](https://www.radiance-online.org/learning/tutorials/matrix-based-methods), via pyradiance 1.3.1. Céu gendaymtx com 145 setores e solo de albedo 0,20. rfluxmtx com 3 reflexões difusas e 512 amostras. Vidro neutro com transmissividade Radiance 0,708. Refletâncias de pavimento, parede, teto e pala de 0,20, 0,50, 0,80 e 0,35. Malha horizontal a 0,80 m com passo-alvo 1,60 m, arredondada a múltiplos de quatro células para representar recortes. Confirmaram-se 600 m² de área total representada. A amostragem abrange as 3 650 horas ocupadas, incluindo horas escuras. Sem estores, mobiliário ou obstruções urbanas. A representação do sol por setores não é adequada para certificar exposição solar direta ou encandeamento.

A sDA indicativa mede a fração da área que atinge 300 lx durante pelo menos metade do horário. A luz útil UDI é a fração de pontos-hora entre 100 e 2 000 lx. O excesso acima de 2 000 lx é descritivo. Referência metodológica [ANSI/IES LM-83-23](https://www.ies.org/wp-content/uploads/2023/04/LM-83-23.pdf). O estudo não constitui certificação LM-83 ou EN 17037. A malha refinada de controlo usa passo-alvo 1 m e 1 024 amostras. Foram verificados 360 casos, Q, P, T, G, E e U com um e três pisos e eixo 90°. A variação média absoluta da sDA foi 1,11 pontos percentuais, máximo 6,51. Houve 460 avisos de céu anormalmente luminoso. Excluir as horas sinalizadas alterou a sDA no máximo em 2,09 pontos percentuais. A série completa foi conservada.

## Decisão

E = carga da barra de um piso orientada E–O dividida pela soma dessa carga com a da alternativa. C = conforto nas horas aplicáveis. D = média de sDA e UDI. Frações de 0 a 1. Com cobertura adaptativa f, a pontuação é 100 × (4E + 3fC + 3D) / (7 + 3f). Com f nulo, elimina-se o termo de conforto, sem o estimar. O método evita que uma única hora aplicável domine a comparação. Os pesos são uma escolha explícita do estudo. Testam-se ainda pesos 60/20/20, 20/60/20 e 20/20/60. A fronteira de Pareto compara as três utilidades e omite o conforto onde não é aplicável. O limiar visual de proximidade de dois pontos é editorial, sem interpretação estatística.

A aplicação principal compara a série horária com os perfis das 30 referências, pelas seis variáveis climáticas do estudo 1.3. A distância superior a 1 impede a analogia. Um local análogo mostra os resultados da estação de referência, sem recalcular a parcela. O programa de simulação é sempre 600 m² e três metros por piso. O estudo térmico anterior e as suas maquetas permanecem separados.

## Resultados e leitura crítica

Entre os 30 locais, a menor carga térmica isolada corresponde à encosta em 16 casos, ao anel enterrado em 13 e ao bloco compacto num caso. Com os pesos de equilíbrio, as primeiras posições mudam para 10 semienterrados, 8 soluções de encosta, 7 galerias, 2 blocos compactos, 1 barra, 1 pilotis e 1 anel enterrado. A frequência não mede a prevalência mundial nem o mérito universal de cada tipologia. Ao restringir a seleção às soluções à superfície sem pilotis, as galerias lideram em 19 locais, a barra em 6, o quadrado em 3, a barra estreita e o L num local cada.

Em 27 locais a segunda família está a menos de dois pontos. Só em 7 locais a família líder se mantém em todas as ponderações. Ao variar a temperatura do solo, a família de maior pontuação muda em 6 dos 30 locais no subconjunto de controlo. Diferença absoluta mediana de carga de 1,31 kWh/m² por ano, máximo 19,23. A proximidade de pontuações recomenda estudar mais de uma implantação. O contacto com o solo e o controlo solar devem ser verificados com dados do lote antes de tomar decisões.

Lisboa · A galeria com um piso e eixo E–O obtém 78,07 pontos. O anel enterrado fica a 0,63 pontos. A carga sensível do anel é cerca de 0,57 contra 5,63 kWh/m² por ano, mas a autonomia luminosa baixa de cerca de 79% para 25%. Em Guangzhou, o anel enterrado vence a galeria por 0,57 pontos e a sDA fica em cerca de 24%. Nenhum anel à superfície lidera a classificação conjunta. Uma planta em U conta como abertura exterior e está no grupo sem pátio fechado.

Em Singapura, Banguecoque, Dubai e Mumbai a referência apresenta menos de 50% de conforto nas horas aplicáveis. A melhor classificação relativa não assegura conforto passivo. ET e EF ficam sem horas aplicáveis. Para climas quentes e húmidos é prioritário avaliar exposição à humidade, velocidades locais do ar e controlo adaptativo das aberturas. Em climas polares, validar o solo, a neve, a ventilação com recuperação de calor e o desempenho da envolvente.

Das 5 940 execuções térmicas, 5 268 continham avisos do EnergyPlus, incluindo temperaturas do solo fora da faixa habitual, discrepância de meridiano e cálculos psicrométricos. A lista consta de alerts.zip. Nenhuma hora de incumprimento dos limites de climatização foi reportada no ensaio principal. Os dados não constituem validação experimental das recomendações nem comprovação de conformidade regulamentar.
