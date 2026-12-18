# Forma e Clima 2.5 — vãos e cobertura por azimute

O estudo compara alternativas num bloco retangular. É uma validação numérica e uma análise de sensibilidade. Não há medições de edifícios construídos. Uma estação por classe não representa toda a diversidade da classe.

[Seleção por clima e eixo](../selecao25.csv) · [Matriz de ensaios](../envolvente.csv)

## Geometria e orientação

600 m², um piso livre de 3 m, rácio 1 ∶ 1,6. Eixos longitudinais a 0°, 45°, 90° e 135° no sentido horário desde o norte geográfico. Os quatro dígitos de wwr são décimos de área de vidro sobre fachada bruta. Correspondem às normais eixo − 90°, eixo, eixo + 90° e eixo + 180°, módulo 360°. Para evitar a perda do significado na folha de cálculo, as colunas az0…3 e wwr0…3 explicitam graus e percentagens. Janela centrada de 1,50 m de altura, vidro U 2 W/(m² K), fator solar 0,50 e transmissão luminosa nominal 0,65.

## Experiência em duas etapas

1. Com cobertura plana, combinam-se 10% e 30% independentemente nas quatro faces e acrescenta-se o controlo de 20% uniforme. Para cada classe e eixo, a primeira prioridade é minimizar a soma dos desvios positivos abaixo de 0,50 de sDA e acima de 0,20 de exposição a mais de 2 000 lx. Dentro do mesmo desvio escolhe-se a menor carga térmica, com desempate por maior UDI. São critérios experimentais, não requisitos regulamentares. O excesso de iluminância não mede encandeamento.
2. Mantendo o perfil selecionado, comparam-se a plana, uma água a 10° e 20° em ambos os sentidos transversais e duas águas a 15° e 30° com cumeeira longitudinal. A direção downslope é o azimute da descida, não o eixo. Seleciona-se a menor carga. Não se ensaiaram todos os cruzamentos nem um contínuo de ângulos. O mínimo está muitas vezes no limite da grelha. A cobertura inclinada acrescenta um desvão não climatizado, com altura mínima de 0,30 m e uma renovação por hora, sobre o mesmo teto isolado. O efeito inclui a nova camada e o volume de ar. A inclinação não é a única variável. Não se verificaram limites de cércea, estrutura, neve, chuva ou custo.

O [EnergyPlus](https://energyplus.readthedocs.io/en/stable/guides/engineering-reference/17.6-ideal-loads-air-system.html) 26.2 calcula a soma do aquecimento e arrefecimento sensíveis ideais (H e C, kWh/m²·ano), sem consumo dos sistemas, com 18–24 °C, equipamento de 5 W/m², infiltração de 0,4 h⁻¹ e solo à média anual. A ventilação controlada usa uma abertura equivalente fixa, independente da área de vidro. Não há modelo urbano. A cobertura opaca não tem claraboias nem beirais. O teto e os vãos vistos do interior não mudam com a inclinação, pelo que se reutiliza o resultado luminoso do mesmo WWR.

O Radiance usa gendaymtx e rfluxmtx, 145 setores de céu e solo, 3 reflexões, 240 pontos a 0,80 m, 3 650 horas das 08h às 18h em hora local padrão. sDA é a fração de pontos com pelo menos 300 lx em metade das horas ou mais. UDI e high são frações de pontos-hora entre 100 e 2 000 lx e acima de 2 000 lx. Coeficientes partilhados entre céus. Sem ocupantes, estores ou mobiliário.

## Verificações e incerteza

- 30 classes × 4 eixos × 17 perfis = 2 040 casos anuais de fachada. Mais 720 coberturas inclinadas no EnergyPlus. Os 2 760 casos concluíram sem horas de incumprimento nos indicadores extraídos. A área de janela calculada pelo motor foi conferida contra a geometria.
- Os 60 controlos cardeais reproduziram as cargas da campanha anterior com diferença inferior a 0,000001 kWh/m²·ano. A diferença máxima de sDA foi de 3,75 pontos percentuais. É uma verificação de regressão com o mesmo motor.
- A repetição dos 2 040 resultados de luz com 1 024 em vez de 512 amostras manteve 104 de 120 escolhas de WWR. Diferença absoluta média de sDA de 1,85 pontos percentuais. A coluna stable indica concordância. ET e EF falharam os critérios de luz nos quatro eixos. Os seus mínimos de penalização são apenas diagnósticos.
- Em 42 comparações de cobertura a vantagem sobre a segunda alternativa ficou abaixo de 0,1 kWh/m²·ano. Não se deve interpretar a ordenação como robusta nesses casos.
- 2 392 casos com avisos EnergyPlus, incluindo temperatura do solo, meridiano e cálculos psicrométricos. O gerador de céu registou 460 avisos em 14 séries. As colunas warn e skyWarnings permitem localizar os casos para revisão. Não são resultados certificados.

## Utilização no navegador

A app procura uma série análoga segundo os atributos climáticos do estudo de forma. A classe apresentada identifica o ensaio. A transferência utiliza o eixo ensaiado mais próximo, com reflexão norte–sul entre hemisférios. A irradiação de cada superfície usa a série horária do local e a normal real, feixe direto projetado, difusa isotrópica e albedo 0,20. As cargas e os indicadores de iluminação permanecem os do ensaio. Outros rácios, áreas, pisos e locais exigem nova simulação para confirmação. As análises anteriores de implantação e exposição mantêm a geometria inicial com 20% e cobertura plana.

## Reprodução

Usar uma pasta limpa, Python 3.12, numpy 2.5.5 e pyradiance 1.3.1. Colocar as séries horárias utilizadas em weather/CÓDIGO.epw.gz. Os ficheiros meteorológicos não estão incluídos. O manifesto sites.json identifica estações e SHA-256 do EPW descomprimido. O código verifica os hashes e seleciona as 30 referências. Executar `sh run.sh /caminho/energyplus`. O script escreve os CSV, data.json e os avisos nas pastas rad e results. aztest.js é o teste de correspondência angular para a página já carregada.
