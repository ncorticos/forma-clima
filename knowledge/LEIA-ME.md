# Base científica — Forma e Clima

Os números do modelo científico vêm dos livros que o Nuno reuniu. Os PDF **não** estão neste repositório (é público): ficam no OneDrive. Aqui guardam-se só os números, com fonte e página, em `base-cientifica.json` (embebido em `index.html` como `SCIDB27`).

## Livros lidos
| Livro | Estado | O que dá |
|---|---|---|
| Hyde 2008, *Bioclimatic Housing* | cap. 3, 4, 7, 8 lidos | proporção, orientação e vidro/opaco por tipologia e clima |
| Olgyay 1963, *Design with Climate* | OCR, pp. 55–58 e 88–91 | proporção ótima 1:1,6 (NY), orientação 17,5° a este do sul |
| Lechner 2015 | Tab. 7.7a, orientação | vidro a sul % do pavimento por região; ±20° do sul |
| Brophy e Lewis 2011, *Green Vitruvius* | secção 3 | janela/parede 30 %, ganhos a ±15° do sul, 1/10 em clima quente |
| Conceitos Bioclimáticos para os Edifícios em Portugal | §1.3 lido | sul melhor no inverno; este/oeste críticos no verão, oeste o pior; pala pequena protege o sul (qualitativo, Lisboa) |
| Vilnius 2014 | lido | janela/parede global ≤ 40 %; janela/pavimento 20–30 % |
| SBIC 2007, Galloway 2004, Ching 2014, Phillips 2004 | pesquisados | desenho alongado E–O; vidro a sul > 7 % do pavimento pede massa térmica; sem números novos para o modelo |
| Steane, Egan, Fernández-Galiano | pesquisados | iluminação, acústica e história: nada aplicável ao modelo de forma |
| DeKay e Brown 2014 | PDF com tabela de referências danificada | por recuperar (precisa de reparar o PDF) |

| **Livro do Nuno, caps. 3–5** (Google Drive, BSTS Lab) | lidos; caps. 6–10 lidos (só o 8 traz números de forma: profundidade iluminada 1,5–2× a verga) | Tab. 5: vão por orientação e clima; 15–30° do sul perde <10 %; planta fina ≤6 m; vidro/pavimento 20–30 %; referências usadas em segunda mão |

| Referências do Cap. 5 | Fernandez-Antolin 2019 e Matos 2022 lidos (acesso aberto); Harkouss 2018, Harrouni 2022, Ozarisoy 2021 por ler (pagos ou por pedir) | fator de forma 0,26 melhor que 0,48; WWR 20 % ótimo em Espanha (uniforme); eixo E–O, fachada longa a sul |

Nota: no rascunho do livro há frases marcadas «CLAUDE» sem fonte; não entram na base. A Tab. 5 do livro não cita fonte linha a linha; os valores foram usados como estão e devem ser confirmados. O livro dá abertura operável 10–15 % citando Lechner, mas o Lechner original diz ≥20 %: a rever.

Verificação (2026-12-18): a Tab. 5 não se confirma linha a linha nas fontes lidas (Vilnius, Fernandez-Antolin, Matos); Harkouss 2018 e Ozarisoy 2021 são pagos, Harrouni 2022 inacessível. Falta uma cópia dessas fontes.

Aviso: a divisão da Tab. 5 por orientação não vem de Fernandez-Antolin 2019 (WWR uniforme); confirmar em Harkouss 2018 / Harrouni 2022.

## Como a app usa
1. Clima do local → grupo Köppen do ensaio EnergyPlus mais próximo (`match25.kg`) → zona (`zone27()`).
2. Zona + tipologia do arquétipo (isolada, banda, apartamentos) → intervalo de proporção, desvio de orientação e vidro por fachada (`hyFor27()`).
3. Vãos por fachada: Tab. 5 do livro do Nuno, por Köppen (Csa quente: N 17,5 / E 10 / S 22,5 / O 10 %; Csb ameno: N 17,5 / E 15 / S 35 / O 15 %). Proporção e orientação: Hyde.
4. O ideal é a melhor combinação dentro desses intervalos (índice de exposição); o utilizador ajusta e vê o desvio.

## Limites conhecidos
- Zonas sem tabela do Hyde (árido, frio, temperado) usam só a proporção do Olgyay e os vãos do clima mediterrânico, assinalado na app.
- Hemisfério sul: a orientação deve ser lida em relação ao equador; por fazer (a app está limitada a Portugal).
- O índice de exposição não inclui vãos; não é kWh.
