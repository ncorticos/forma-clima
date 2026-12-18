# Forma e Clima 2.7 — efeito do terreno nas recomendações

[Comparação dos 120 pares e quatro controlos](../comparacao27.csv) · [Avisos](../avisos27.csv) · [Matriz completa](../matriz27.csv) · [Lisboa](../lisboa27.csv) · [Seleção](../selecao27.csv)

## Pergunta e controlo

O que muda quando se substitui a temperatura constante imposta sob a laje por uma fundação acoplada ao solo? Repetiram-se os 8 250 casos da [versão 2.6](../estudo26/README.md), incluindo os que não tinham avisos. Fixaram-se os ficheiros EPW, a lista de alternativas, os controlos térmicos, o passo de 15 minutos, o critério de compromisso e o filtro de luz natural. Reutilizaram-se os resultados Radiance da matriz principal porque a geometria ótica se manteve. Os ensaios específicos de Lisboa 1∶3 usam as mesmas duas amostragens de luz. A comparação mede o efeito nas opções estudadas. Um novo processo de procura poderia encontrar alternativas adicionais.

## Laje e terreno

Em 6 021 casos o EnergyPlus sinalizou temperaturas de fronteira fora de 15–25 °C. O aviso questiona a temperatura prescrita no contacto da laje com o terreno. Não constitui um limite físico universal. Aplicar esses limites à temperatura anual do ar eliminaria o diagnóstico sem resolver a condição de fronteira.

O EnergyPlus 26.2.0 passou a usar [Foundation:Kiva](https://bigladdersoftware.com/epx/docs/23-1/input-output-reference/group-advanced-surface-concepts.html), com o perímetro integralmente exposto e temperatura interior inicial de 21 °C. A laje de 150 mm mantém a camada isolante com resistência de 2,24 m²·K/W. A representação anterior sem massa foi substituída por 89,6 mm de isolante com condutividade de 0,04 W/(m·K), densidade de 30 kg/m³ e calor específico de 1 400 J/(kg·K). Esta alteração de capacidade térmica também faz parte da comparação.

O solo de referência tem condutividade de 1,5 W/(m·K), densidade de 1 800 kg/m³, calor específico de 900 J/(kg·K), absortâncias solar e térmica de 0,8 e 0,9 e rugosidade de 0,03 m. O domínio lateral é de 40 m. São hipóteses comuns de comparação. Antes de usar o resultado num projeto, confirmar a estratigrafia, a água subterrânea e as zonas de contacto. Este ensaio aplica-se a blocos isolados sobre laje térrea. Não representa fundações elevadas, caves ou solo com gelo permanente.

A seleção automática da fronteira profunda originou avisos em Banguecoque (Aw), Londres (Cfb) e Akureyri (Dsc). O Kiva ajustou as profundidades para 1,04 m. Nestes três EPW, os 786 casos finais usam a opção GroundWater a 2 m, hipótese de sensibilidade sem medição local. A [verificação de profundidade](../profundidade27.csv) compara as duas hipóteses no mesmo conjunto de opções elegíveis.

## Diagnósticos independentes

- [Posição solar](../sol27.csv). Para Marraquexe, Dunhuang e Bayanbulak compararam-se as médias horárias de altura solar do EnergyPlus com a elevação geométrica do pvlib 0.16.1, truncando valores negativos a zero em ambos. O ficheiro inclui o meio da hora, o centro dos quatro instantes de fim de passo (37 min 30 s) e desvios de uma hora em relação a este último. As métricas incluem a noite. A verificação avalia a geometria solar e o fuso declarado. Não verifica o instante da medição da radiação em cada estação.
- [Psicrometria exterior](../humidade27.csv). O PsychroLib 2.5.0 recalculou o bolbo húmido a partir da temperatura seca, razão de humidade e pressão reportadas pelo EnergyPlus em cada passo do bloco de controlo. Cada série contém 35 040 passos. O ficheiro apresenta também os extremos horários do EPW. Os avisos de saturação incluem temperaturas de iterações internas. No Cwc, para 13,55 °C, 0,0004464926 kg/kg e 64 930 Pa, o EnergyPlus reportou uma iteração sem convergência a −0,0111 °C e o PsychroLib estimou −0,772 °C. No EF há avisos de humidade calculada acima de 100 % a temperaturas muito baixas. Estes casos continuam identificados.
- [Passo de cálculo](../sensibilidade27.csv). Repetiram-se 90 casos a cada seis minutos, com a alternativa de referência da matriz 2.6 no eixo 90° e os três perfis por classe. Nos climas polares esta alternativa é apenas um controlo. A comparação não valida todo o ranking a seis minutos.

## Leitura dos dados

Cada linha de comparacao27 identifica a classe e o eixo. Os códigos seguem a [convenção da matriz anterior](../estudo26/README.md). As colunas wwr, shade e roof indicam se mudou a respetiva componente. Por utilização, before corresponde à carga anterior, fixed à mesma solução recalculada com o Kiva e after ao novo compromisso. Todas são cargas térmicas sensíveis em kWh/m²·ano. regret_reduction mede a redução da maior penalização ao reotimizar dentro do modelo Kiva. Os pares sem solução elegível ficam sem código. A série INETI é um controlo adicional.

O ficheiro avisos27 conta simulações com pelo menos um aviso por categoria, incluindo INETI 1∶1,6. Os 132 ensaios 1∶3 estão em lisboa27. As categorias podem sobrepor-se. Nos novos CSV, os campos warn contam os diagnósticos iniciais do EnergyPlus, excluindo repetições no resumo. A comparação entre versões usa apenas a presença de um aviso por simulação.

## Reprodução

Na raiz de uma cópia limpa do repositório, entrar em estudo27. Usar Python 3.12 com as dependências da [campanha 2.6](../estudo26/README.md), pvlib 0.16.1 e psychrolib 2.5.0. Colocar os EPW em weather/ como indicado nessa campanha e executar `sh run.sh /caminho/energyplus`. O script recupera módulos comuns de estudo26. Os ficheiros light, light1024, ineti, mid e refinement fixam o conjunto original. Usar diretórios de resultados vazios. As séries são verificadas por SHA-256. A verificação adicional de profundidade pode ser executada com `python3 depth.py` depois de produzir os dois conjuntos de controlo.

## Resultados

O número de simulações com avisos desceu de 6 804 para 3 333. Não ficaram avisos referentes ao solo. Restam 2 337 casos com avisos de pressão de saturação, incluindo 264 com avisos de convergência do bolbo húmido, 792 de meridiano e 204 de humidade relativa. Em 48 dos 112 compromissos elegíveis houve pelo menos um aviso. Não se alteraram as séries meteorológicas para eliminar diagnósticos. O erro absoluto médio da altura solar ficou entre 0,09° e 0,11° nos instantes de referência dos passos. A deslocação de uma hora elevou-o a pelo menos 3,92°. A maior diferença de bolbo húmido exterior foi 0,8443 °C por arredondamento para cima. Na amostra de 90 casos, reduzir o passo para seis minutos alterou a carga sensível anual em 0,0331 kWh/m² na mediana das diferenças absolutas e 0,1730 kWh/m² no máximo.

A decisão mudou em 19 dos 112 pares elegíveis, nas classes BWk, Cfa, Csa, Csb, Cwb, Cwc, Dsa, Dsb e Dwb. Houve 11 mudanças de cobertura, nove de palas e uma de WWR (Dwb, eixo 90°). As contagens sobrepõem-se. Em sete das 19 alterações a vantagem de reotimizar ficou abaixo de 0,10 kWh/m²·ano. As duas profundidades comparadas para Aw, Cfb e Dsc produziram os mesmos 12 compromissos, com diferenças de carga até 5,68 kWh/m²·ano. Permaneceram oito pares sem seleção por insuficiência de luz em ET e EF.

Ambas as séries de Lisboa no bloco 1∶3, eixo 90°, mantiveram 11310020m20. Na série Geof, as cargas passaram para 8,6885, 6,6804 e 5,1041 kWh/m²·ano, respetivamente. A casa de 10 × 8 m na interface é uma ilustração da estratégia. A planta cotada, o corte e a implantação cartográfica referem-se ao projeto. A divisão gráfica dos vãos é indicativa.
