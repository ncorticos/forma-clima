# Pátios · Forma e clima 1.4

## O que se pode concluir

Este é um ensaio numérico comparativo com uma verificação observacional parcial da temperatura do ar. Há um local por classe climática. Nenhum ensaio mede diretamente caudais reais, consumo de um edifício ocupado ou conforto pedonal. Uma classe Köppen–Geiger por si só é insuficiente para recomendar um pátio.

Em 3 120 pares, o pátio reduziu a carga sensível em 135. As combinações não são observações independentes. Em 13 dos 780 pares de base o pátio venceu. Com abrigo, ajuste térmico e vidro igual ao bloco venceu em 102 de 780. Quando se compara o melhor pátio com o melhor bloco, permitindo outro rácio no mesmo local e número de pisos, houve vantagem em 38 de 720 combinações. Nenhuma das 390 geometrias por local e pisos teve vantagem nas oito condições. O critério conservador de recomendação exige redução superior a 1% nas oito, comparando o mesmo rácio. Na aplicação isto suspende a anterior recomendação de pátio no Altiplano. Não se pode concluir que um bloco seja sempre preferível. A escolha arquitetónica envolve também luz natural, privacidade, espaços exteriores e o programa.

## Geometria e cargas

3 540 simulações anuais no [EnergyPlus 26.2.0](https://github.com/NatLabRockies/EnergyPlus/releases/tag/v26.2.0). 420 blocos reutilizados como controlos e 3 120 pátios. Área climatizada de 600 m² no total, N de 1 a 3 pisos de 3 m, uma zona por piso com divisórias horizontais acopladas. Eixo maior a 90° desde norte. No Polo Sul é convencional. No retângulo exterior, largura W = √[600 / (N r (1 − c²))], comprimento r W, pátio c W × c r W. A variável court é a fração linear c. A fração de vazio é c². H/W no atlas refere-se à largura livre do pátio.

Para r = 1 usam-se c = 0,25, 0,50 e 0,65. Para r = 1,6 usa-se c = 0,50. Para r = 3 e c = 0,50 apenas um piso preserva a ala mínima de 3 m. O aumento de pisos altera a implantação e a altura simultaneamente. A cobertura e o piso do anel têm quatro painéis cada. A sombra solar direta usa FullExterior e PolygonClipping atualizado a cada sete dias, quatro passos por hora. Conferiram-se área bruta de paredes, relação vidro/parede e igualdade do vidro na variante controlada.

O indicador é a soma anual do calor e frio sensíveis ideais por área climatizada. Temperaturas de referência 18 e 24 °C, equipamento contínuo de 5 W/m², infiltração permanente de 0,4 h⁻¹, solo à média anual do ar exterior. Paredes com isolamento R 1,8, cobertura 3,08 e pavimento 2,24 m² K/W mais camada maciça de 15 cm. Vidro U 2 W/(m² K) e fator solar 0,50. Sem energia latente ou rendimento do equipamento. As hipóteses comuns não representam códigos locais.

## Envolvente e ventilação

Cada pátio tem quatro condições com janelas fechadas ou abertura automática.

1. base usa o EPW e 20% de vidro nas fachadas interiores e exteriores.
2. wind usa um nó local para as paredes e janelas do pátio e para o ar exterior da zona. Velocidade igual a 0,20 do vento meteorológico a 10 m. É uma hipótese de abrigo, não uma redução de 80% face ao vento calculado pelo motor à altura da janela. A altura de referência e o perfil local também mudam.
3. micro acrescenta +1 °C abaixo de 5 Wh/m² de radiação global horária. Nos outros intervalos aplica −3 × min(1,GHI/600) × limitar((T−20)/10,0,1) °C. Mantém o ponto de orvalho limitado à temperatura local e aproxima o bolbo húmido por bisseção. O perfil imposto é comum aos pátios, sem retroação da geometria no ar. A geometria afeta a exposição e o balanço das superfícies. A convecção e o ar admitido podem mudar em conjunto. Não é CFD.
4. equalGlass conserva micro e ajusta o rácio de vidro para 0,2 √(1−c²)/(1+c). A área total de vidro coincide com a do bloco correspondente. As janelas são redistribuídas por todo o perímetro.

[ZoneVentilation:WindandStackOpenArea](https://energyplus.readthedocs.io/en/v24.2.0/schema.html#zoneventilation-windandstackopenarea) combina vento e flutuabilidade em quadratura. Abertura total de 3 m² repartida pelos pisos, efetividade 0,35, coeficiente de descarga 0,6 e desnível efetivo de 1,2 m em cada zona. Abertura permitida entre 22 e 40 °C no interior, 16 e 24 °C no exterior, diferença mínima de 2 °C favorável e vento até 10 m/s. Disponibilidade diurna e noturna. A taxa ach é a média anual de renovações à densidade corrente, sem infiltração. Não modela redes de pressão, comunicação vertical entre pisos, acionamento por ocupantes, ruído, chuva ou bloqueio por humidade. Inatividade nos extremos climáticos pode resultar apenas dos limites de abertura.

## Dados e verificação externa

As séries corrigidas provêm do estudo 1.3, com hash SHA-256 em sites.json. [Climate.OneBuilding](https://climate.onebuilding.org/), classes do [mapa de Beck 1991–2020](https://www.nature.com/articles/s41597-023-02549-6). Csc, Cwc e Dsd correspondem a [ERA5 via Open-Meteo](https://open-meteo.com/en/docs/historical-weather-api), 2023, CC BY 4.0. Os anos individuais não são normais climatológicas. O delineamento distingue o efeito do sombreamento estudado por [Muhaisen](https://www.sciencedirect.com/science/article/pii/S0360132305002830) e o amortecimento térmico observado em [campanhas mediterrânicas](https://www.mdpi.com/2071-1050/9/8/1401). A amplitude imposta aqui é exploratória.

O teste externo usa [Wallenberg, Lindberg, Holmer e Lönn, SOLWEIG v2025](https://doi.org/10.5281/zenodo.15355718), CC BY 4.0. A temperatura e a humidade foram medidas num pátio abrigado vizinho das paredes radiométricas, em Gotemburgo. A radiação de cobertura permite verificar a hora. Em maio, a correlação entre GHI medido e ERA5 foi maior com UTC+1 entre três hipóteses, r = 0,981. Usaram-se médias de seis observações por hora de dez minutos cada. Junho a agosto ficaram reservados para teste, 2 166 horas completas. ERA5 fornece a temperatura instantânea e a radiação média da hora anterior. A comparação é entre ar medido e uma aproximação em grelha. A estação de referência não é um sensor simultâneo na rua. Diferenças espaciais e de amostragem podem explicar parte do erro.

Erro absoluto médio de 1,715 °C para ERA5 e 1,432 °C após ajuste. O ganho médio foi 0,284 °C com intervalo percentil de 95% de 0,262 a 0,304 °C, 10 000 reamostragens emparelhadas de dias inteiros, sem modelar dependência entre dias. De dia o ganho foi −0,018 °C (−0,041 a +0,004) e à noite +0,947 °C (+0,903 a +0,982). O viés médio após ajuste ainda é −1,30 °C. Este teste parcial não valida a amplitude diurna, o vento, as cargas ou a generalização mundial.

## Qualidade e reprodução

3 068 execuções tiveram avisos do motor, incluindo temperaturas do solo, desvio de meridiano e psicrometria. Em particular existem avisos de humidade em EF, Cwc e Dsd e de convergência do bolbo húmido em Cwc. Interpretar estes casos com reserva. Todas as execuções completaram sem horas de incumprimento dos setpoints reportadas. Os ficheiros .err estão em avisos.zip, identificados pelo código da série e hash do modelo, perfil local e série meteorológica. Nenhum resultado é certificação de desempenho.

Usar Python 3.12 com numpy e pandas e o executável EnergyPlus 26.2.0. Executar na pasta do estudo com cache nova.

    sh executar.sh /caminho/energyplus cache

resultados.csv guarda as simulações. pares.csv compara geometrias, com delta positivo quando o pátio requer mais energia e vent_gain positivo quando abrir poupa energia. minimos.csv permite variar o rácio do bloco. resumo.csv seleciona o pátio de menor desvantagem máxima em cada combinação de local e pisos. observado.csv e incerteza.csv documentam a verificação de temperatura. Os modelos de Lisboa em modelos usam o ficheiro env.csv incluído e o EPW 085350 descomprimido. O atlas patios.html abre diretamente no navegador.
