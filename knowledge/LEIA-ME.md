# Base científica — Forma e Clima

Os números do modelo científico vêm dos livros que o Nuno reuniu. Os PDF **não** estão neste repositório (é público): ficam no OneDrive. Aqui guardam-se só os números, com fonte e página, em `base-cientifica.json` (embebido em `index.html` como `SCIDB27`).

## Livros lidos
| Livro | Estado | O que dá |
|---|---|---|
| Hyde 2008, *Bioclimatic Housing* | cap. 3, 4, 7, 8 lidos | proporção, orientação e vidro/opaco por tipologia e clima |
| Olgyay 1963, *Design with Climate* | OCR, pp. 55–58 e 88–91 | proporção ótima 1:1,6 (NY), orientação 17,5° a este do sul |
| Lechner 2015 | Tab. 7.7a, orientação | vidro a sul % do pavimento por região; ±20° do sul |
| Brophy e Lewis 2011, *Green Vitruvius* | secção 3 | janela/parede 30 %, ganhos a ±15° do sul, 1/10 em clima quente |
| DeKay e Brown, Galloway, SBIC, Vilnius, Conceitos Bioclimáticos, Ching, Phillips, Steane, Egan, Fernández-Galiano | por ler | — |

## Como a app usa
1. Clima do local → grupo Köppen do ensaio EnergyPlus mais próximo (`match25.kg`) → zona (`zone27()`).
2. Zona + tipologia do arquétipo (isolada, banda, apartamentos) → intervalo de proporção, desvio de orientação e vidro por fachada (`hyFor27()`).
3. O ideal é a melhor combinação dentro desses intervalos (índice de exposição); o utilizador ajusta e vê o desvio.

## Limites conhecidos
- Zonas sem tabela do Hyde (árido, frio, temperado) usam só a proporção do Olgyay e os vãos do clima mediterrânico, assinalado na app.
- Hemisfério sul: a orientação deve ser lida em relação ao equador; por fazer (a app está limitada a Portugal).
- O índice de exposição não inclui vãos; não é kWh.
