# Forma e Clima 2.6 — vãos, palas e cobertura

A decisão refere-se a um eixo de implantação. Em cada eixo a aplicação compara conjuntos completos de fachadas e cobertura. O compromisso minimiza a maior carga anual adicional face à melhor solução de cada utilização, entre os conjuntos que cumprem os critérios de luz. Os botões de utilização permitem ver a alternativa específica e o que aconteceria nos outros dois usos.

[Seleção por clima e eixo](../selecao26.csv) · [Matriz completa](../matriz26.csv) · [Lisboa 1∶3](../lisboa26.csv)

## Campo de validade

O modelo principal tem 600 m², um piso livre de 3 m, planta retangular 1∶1,6, sem obstáculos exteriores. As séries são as do [estudo 2.5](../estudo25/README.md), uma por classe e uma série INETI adicional para Lisboa. O ficheiro INETI é uma verificação de sensibilidade, não uma 31.ª classe. Cada clima representa um local de ensaio. Há ainda um controlo para Lisboa, 600 m² e rácio 1∶3, eixo 90°, nas duas séries. O navegador seleciona esse ensaio quando a estação, os atributos climáticos e a geometria correspondem.

A aplicação calcula a implantação primeiro. O bloco é associado ao ensaio climático mais próximo dentro do limite da versão 2.5. Aplicam-se os resultados do eixo mais próximo (0°, 45°, 90°, 135°), com reflexão norte–sul quando muda o hemisfério. Os ângulos apresentados nas fachadas são as normais reais da proposta. As cargas e indicadores de luz são os do ensaio identificado. Variar piso, proporção ou azimute na aplicação não executa uma nova simulação. Formas irregulares e pátios ficam fora desta transferência. A irradiação indicada é incidente antes das palas, ao passo que os dois motores representam as palas no modelo.

## Comparação de utilizações

| Perfil | Ganhos sensíveis de equipamento | Aquecimento / arrefecimento |
|---|---|---|
| Constante | 5 W/m² em permanência | 18 / 24 °C |
| Diurno | 10 W/m² das 08 às 18 nos dias úteis e 0,5 no restante tempo | 20 / 26 °C |
| Residencial | 1,25 W/m² das 23 às 06, 4 das 06 às 09, 0,75 das 09 às 17 e 5 das 17 às 23 | 20 / 26 °C |

Estes perfis experimentais mudam horários e regulação, sem pretender reproduzir a ocupação de um edifício concreto. O ano começa numa segunda-feira. As temperaturas de referência mantêm-se ao longo do dia. Usam-se cargas ideais sensíveis de aquecimento e arrefecimento em kWh/m²·ano, sem COP, auxiliares, desumidificação ou consumo de iluminação. Infiltração de 0,4 renovações/h e abertura equivalente de ventilação de 3 m² com os controlos de envelope.py. O equipamento é uma fonte de calor, não um termo adicionado à função objetivo. A comparação não verifica conforto adaptativo, vento pedonal, incêndio, estrutura, neve ou produção fotovoltaica.

## Pesquisa conjunta com seleção prévia

1. Para cada clima e eixo, o Radiance avalia os 16 padrões com 10 ou 30% por fachada e o controlo de 20% uniforme. Cada padrão tem quatro opções de pala horizontal contínua a 2,40 m, sem pala ou com projeção de 1,20 m no setor do equador, no setor poente ou em todas as fachadas. Cada setor inclui as normais até 45° do centro. São 68 combinações por clima e eixo. A geometria contém uma janela central de 1,50 m de altura por face. A largura é calculada a partir do WWR. Os vértices das palas são partilhados pelos dois motores.
2. Mantém-se o perfil de vidro da versão 2.5 e escolhe-se outro entre os que admitem proteção setorial. Ordena-se pelo desvio aos critérios de luz, soma das quatro percentagens de vidro, diversidade face ao perfil anterior, UDI e excesso de iluminância. Para cada um dos dois perfis seleciona-se uma proteção com prioridade ao cumprimento dos critérios, depois à UDI e a menor excesso. A soma de percentagens usada no filtro não é a área ponderada apresentada na interface.
3. No EnergyPlus cruzam-se esses dois padrões, com e sem a proteção selecionada, com cobertura plana, uma água de 20° em ambos os sentidos transversais e duas águas de 15°. Incluem-se os controlos de 20% uniforme e da seleção 2.5, eliminando duplicados. Todos passam pelos três perfis de utilização.
4. No compromisso preliminar, comparam-se também 10° em ambos os sentidos, duas águas de 30° e a pala intermédia de 0,60 m no mesmo conjunto de faces da opção protegida, mantendo a cobertura preliminar e testando uma orientação alternativa de uma água. Quando a cobertura inicial não é de uma água a 20°, a alternativa é a água positiva de 20°. O Radiance repete o cálculo para a pala curta. O conjunto final depende desta pesquisa por etapas. Não se demonstrou um ótimo contínuo ou exaustivo.
5. O controlo INETI usa a mesma lista de candidatos de Lisboa. O bloco de Lisboa 1∶3 volta a simular a lista do bloco 1∶1,6 para comparar geometrias sem variar os candidatos.

A cobertura inclinada introduz um desvão não climatizado, com altura mínima de 0,30 m e uma renovação por hora, sobre o mesmo teto isolado. O efeito de mudar da plana para a inclinada inclui a adição desse espaço. A iluminação interior não muda com a inclinação, dado o teto opaco sem claraboias e sem beirais. Essa equivalência permite reutilizar o mesmo cálculo de luz nas coberturas e usos. Proteções móveis e lâminas verticais não foram ensaiadas.

## Critérios e validação

Radiance via pyradiance 1.3.1, 145 setores de céu e solo, 3 reflexões, pontos a 0,80 m (240 no rácio 1∶1,6 e 224 no 1∶3). Das 08 às 18 em todos os dias para comparabilidade, 3 650 horas. Exige-se sDA 300/50 de pelo menos 50% da área e iluminância acima de 2 000 lx em até 20% dos pontos-hora. A UDI usa 100 a 2 000 lx. São critérios próprios para este estudo. O limite de iluminância não mede encandeamento. A segunda execução duplica a amostragem de 512 para 1 024. Só são elegíveis candidatos que cumpram os dois limites nas duas execuções. A verificação secundária INETI no bloco 1∶1,6 usa apenas 512, identificada por campos vazios na segunda amostragem.

Para cada conjunto elegível calcula-se, em cada utilização, a diferença para a menor carga do mesmo grupo. Minimiza-se a maior dessas três diferenças, em kWh/m²·ano, depois a soma das diferenças e por fim privilegia-se maior UDI. Não há pesos de mercado nem preferência a priori por norte ou sul. Quando nenhum candidato é elegível, o CSV de seleção guarda o caso de menor desvio luminoso apenas para diagnóstico, com selected=0. A interface indica a falta de solução. Resultados próximos, instáveis ou com avisos exigem nova verificação.

A validação é numérica. EnergyPlus 26.2.0 e Radiance avaliam grandezas distintas. Não se fizeram medições em edifícios. Verificam-se hash dos ficheiros climáticos, área e volume da zona, vidro por fachada, conclusão dos cálculos, indicadores de incumprimento térmico, repetibilidade das cargas anteriores e sensibilidade da seleção à amostragem luminosa. Os campos warn e skyWarnings registam avisos dos motores, incluindo solo, fuso, psicrometria e brilho invulgar. A coluna skyWarnings conta ocorrências por série, repetidas nas linhas da mesma estação.

## Leitura dos CSV

- az0 a az3 são as normais exteriores em graus horários a partir do norte. As colunas wwr e overhang correspondentes dão percentagem e profundidade em metros. No CSV de Lisboa as fachadas são N, E, S, W.
- O código começa com quatro décimos de WWR, seguidos de quatro indicadores de pala no mesmo sentido (0 sem proteção, 1 para 1,20 m, 2 para 0,60 m). O sufixo p significa descida para az0, m para az2 e g para ambas. Segue-se a inclinação em graus. A ausência de sufixo indica cobertura plana.
- base, day e home são as cargas anuais dos três usos. H indica aquecimento e C arrefecimento. valid marca elegibilidade luminosa, selected marca o compromisso e best indica cada mínimo individual. worst_loss é a maior penalização térmica. sda, udi e over2000 são frações de 0 a 1.
- No ficheiro principal existem ainda quatro grupos INETI de controlo. Para estatísticas das 30 classes excluir kg=INETI. Em Lisboa 1∶3 o campo station distingue Lisboa-Geof de Lisboa INETI.

## Reprodução

Na pasta deste estudo, num ambiente limpo com Python 3.12, numpy 2.5.5 e pyradiance 1.3.1, colocar os EPW comprimidos em weather/CÓDIGO.epw.gz. O manifesto sites.json identifica as fontes e os SHA-256 dos EPW descomprimidos. Os EPW não estão incluídos. data.json fornece as soluções de partida da versão 2.5. Executar `sh run.sh /caminho/energyplus`. Usar diretórios de cache novos ao trocar de versão. audit.py verifica a seleção a partir dos CSV. az26.js testa em navegador o mapeamento de azimutes e proteções.

## Resultados da campanha

O EnergyPlus executou 7 854 casos na matriz principal, 264 no controlo INETI e 132 na comparação de Lisboa 1∶3. Houve avisos em 6 804 casos, sobretudo relativos às temperaturas do solo. Consultar os campos de aviso e confirmar os pressupostos antes de aplicar ao projeto.

Em 112 dos 120 pares de classe e eixo houve pelo menos uma opção elegível. ET e EF ficaram sem seleção nos quatro eixos. Em 72 dos 112 pares os três perfis partilharam o mesmo mínimo. Em 33 a diferença de penalização entre os dois primeiros compromissos ficou abaixo de 0,10 kWh/m²·ano.

Para Lisboa 1∶3, eixo 90°, ambas as séries selecionaram 11310020m20. Na série Geof, a solução com 30 % de vidro a sul, 10 % nas outras faces, pala sul de 0,60 m e cobertura de uma água a descer 20° para sul teve cargas sensíveis anuais de 5,60, 6,00 e 5,30 kWh/m² nos perfis base, diurno e residencial.
