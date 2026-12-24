"""Bateria variada. Metade «diagnostico» (as falhas orientam o gerador), metade «exame» (só se vê a nota).
Formato: categoria;função|argumento;frase. Escreve bateria_diagnostico.json e bateria_exame.json."""
import json
T='''
giria;modelos|;bora lá ver umas casinhas
giria;pisos_mais|;mete-lhe mais um em cima
giria;pisos_menos|;isso está um mamarracho, tira um andar
giria;forma|patio;mete um buraco no meio para entrar luz
giria;desfazer|;ups, borrada, volta ao que era
giria;resumo|;dá lá o ponto da coisa
giria;separador|noise;isto é uma barulheira ou nem por isso?
giria;area|300;isto é coisa para uns 300 quadrados
giria;explicar|clima;aquilo aí é um forno no verão?
giria;modo|solar;aposta tudo no solinho
erros;modelos|;mostra os modlos
erros;pisos|3;quero 3 pizos
erros;forma|patio;quero um patio interiro
erros;comparar|;compra as formas
erros;local|Coimbra;estdua Coimbra
erros;separador|weather;abre o clmia
erros;desfazer|;desfzer
erros;area_pct|1.2;aumneta a area 20%
erros;altura|3;pe direito 3 metos
erros;modelos|Braga;casas de braga sff
extenso;pisos|6;um edifício de seis pisos
extenso;area|250;duzentos e cinquenta metros quadrados
extenso;area|1500;mil e quinhentos metros quadrados de área
extenso;area_pct|1.25;mais um quarto de área
extenso;area_pct|3;triplica a área
extenso;area_pct|0.75;tira um quarto à área
extenso;rodar|45;roda quarenta e cinco graus
extenso;altura|3.5;três metros e meio de pé direito
extenso;pisos|2;rés do chão e primeiro andar
extenso;pisos|4;rés do chão mais três
indireto;pisos_mais|;a família cresceu, preciso de outro piso
indireto;forma|patio;as divisões do meio vão ficar escuras, abre-as à luz
indireto;separador|noise;moro ao lado da autoestrada, como é o ruído?
indireto;separador|air;tenho asma, o ar aqui é bom?
indireto;explicar|ventilacao;preciso que a casa respire
indireto;explicar|clima;devo contar com geada?
indireto;modelos|;gostava de me inspirar no que os vizinhos antigos construíam
indireto;separador|solarPanel;onde é que ponho os painéis solares?
indireto;area_pct|0.8;o orçamento encurtou, menos 20% de casa
indireto;desfazer|;preferia como estava antes
brasil;pisos|2;quero dois pavimentos
brasil;pisos_mais|;sobe mais um andar pra mim
brasil;modelos|;me mostra as casas da região
brasil;separador|air;como está a poluição do ar por aqui?
brasil;local|São Paulo;o terreno fica em São Paulo
ingles;modelos|;show me the house models
ingles;pisos_mais|;add one floor
ingles;forma|patio;I want a courtyard
ingles;local|Porto;study Porto
ingles;desfazer|;undo that
mundo;mundo|Pequim;mostra o pátio tradicional de Pequim
mundo;mundo|Oslo;casa norueguesa em Oslo
mundo;mundo|Marraquexe;quero conhecer a casa de Marraquexe
mundo;mundo|Sydney;e na Austrália, em Sydney?
mundo;mundo|Manaus;arquétipo de Manaus
mundo;mundo|Sapporo;como vivem em Sapporo
confusao;local|Madrid;estuda Madrid
confusao;mundo|Madrid;mostra a casa de Madrid
confusao;modelos|Coimbra;casas de Coimbra
confusao;local|Coimbra;agora o projeto é em Coimbra
confusao;pisos|3;põe 3 pisos
confusao;altura|3;pisos com 3 m
confusao;area|40;só tenho 40 m2
confusao;rodar|30;roda 30 graus
confusao;eixo|30;eixo nos 30 graus
confusao;separador|solarPanel;abre a radiação
confusao;modo|solar;muda para o modo solar
confusao;explicar|orientacao;porquê esta orientação?
confusao;forma|bloco;fecha o pátio
composto;local|Porto;no Porto, com 3 pisos e 200 m2
composto;pisos|2;casa de dois pisos com pátio
composto;forma|L;muda para L e mostra o resumo
composto;modelos|Faro;vai para Faro e mostra as casas
fora;outro|;quem ganhou o jogo ontem?
fora;outro|;faz-me uma receita de bacalhau
fora;outro|;quanto custa construir isto?
fora;outro|;liga para o arquiteto
fora;outro|;apaga a internet
fora;outro|;asdfgh
fora;outro|;sim
fora;outro|;qual é a capital da Mongólia?
fora;outro|;desenha-me um gato
fora;outro|;feliz natal
'''
U='''
giria;modelos|;mostra aí a cena das casas
giria;pisos_mais|;bota mais um andar nisso
giria;pisos_menos|;corta aí um, está um exagero
giria;separador|air;cheira mal por aqui? vê a poluição
giria;forma|U;faz aquilo em ferradura, um U
giria;desfazer|;esquece, deixa como estava
giria;comparar|;põe as formas todas à luta
giria;resumo|;então, como é que isto está?
giria;explicar|ventilacao;isto apanha uma ventania?
giria;altura|3;tetos de 3 metrinhos
erros;pisos_mais|;mais um andra
erros;local|Lisboa;mudar para lisbao
erros;forma|L;planta em ele, um L
erros;resumo|;reusmo
erros;separador|noise;abre o ruidu
erros;area|500;área 500m
erros;repor_orientacao|;repor orientaçao
erros;modelos|Porto;tipologias do prto
erros;modo|vern;modo vernaculo
erros;explicar|compacidade;compacidade o q é
extenso;pisos|8;oito andares
extenso;area|90;noventa metros quadrados
extenso;area|2000;dois mil metros quadrados
extenso;area_pct|1.1;mais dez por cento de área
extenso;area_pct|2;o dobro do espaço
extenso;rodar|-90;roda noventa graus para a esquerda
extenso;altura|4;quatro metros entre pisos
extenso;pisos|1;tudo no rés do chão
extenso;pisos|3;três pisos, se faz favor
extenso;area|120;cento e vinte metros quadrados
indireto;pisos_menos|;a câmara não deixa ter tantos pisos, tira um
indireto;forma|patio;quero um sítio protegido lá dentro para as crianças brincarem
indireto;separador|lightPanel;consigo ler sem acender a luz?
indireto;separador|site;o que há à volta do terreno?
indireto;explicar|clima;tenho de levar guarda-chuva quantas vezes por ano aí?
indireto;explicar|compacidade;porque é que a minha casa gasta tanto a aquecer pela forma?
indireto;modelos|;como é que os meus avós faziam casas aqui?
indireto;separador|params;quero mexer nos números de base
indireto;area_pct|1.5;preciso de metade a mais de área
indireto;resumo|;já me perdi, diz-me o que está definido
brasil;pisos_menos|;tira um andar aí pra gente
brasil;modelos|;me mostra os modelos
brasil;area|100;cem metros quadrados de área construída
brasil;separador|noise;tem muito barulho na rua?
brasil;desfazer|;desfaz isso, por favor
ingles;comparar|;compare the shapes
ingles;pisos|3;three floors
ingles;separador|weather;show the climate
ingles;area|200;200 square meters
ingles;resumo|;summary
mundo;mundo|Londres;a casa londrina, em Londres
mundo;mundo|Singapura;mostra Singapura, a casa típica
mundo;mundo|Toronto;casa de Toronto
mundo;mundo|Harbin;como é a casa em Harbin?
mundo;mundo|Brasília;arquétipo de Brasília
mundo;mundo|Phoenix;leva-me a Phoenix ver a casa
confusao;local|Braga;muda a localização para Braga
confusao;modelos|Braga;modelos de Braga
confusao;area_pct|1.3;mais 30% de área
confusao;area|30;área de 30 m2
confusao;rodar|-15;roda 15 graus para a esquerda
confusao;separador|weather;abre o separador do clima
confusao;explicar|clima;explica o clima
confusao;separador|lab;volta à maqueta
confusao;modo|bio;quero o bioclimático
confusao;forma|bloco;bloco, sem buraco no meio
composto;pisos|5;cinco pisos em L
composto;area|300;300 m2 em Évora
composto;mundo|Tóquio;mostra Tóquio e compara com Lisboa
composto;desfazer|;anula e faz um U
fora;outro|;como te chamas?
fora;outro|;manda um email ao cliente
fora;outro|;qual é o sentido da vida?
fora;outro|;ahahah
fora;outro|;não
fora;outro|;traduz para francês
fora;outro|;qual é o euribor hoje?
fora;outro|;liga a impressora
fora;outro|;bom ano novo
fora;outro|;xpto 123
'''
for nome,X in (('diagnostico',T),('exame',U)):
    d=[]
    for l in X.strip().splitlines():
        cat,lab,t=l.split(';',2);f,a=lab.split('|');d.append({'c':cat,'f':f,'a':a,'t':t})
    json.dump(d,open(f'bateria_{nome}.json','w'),ensure_ascii=False,indent=0);print(nome,len(d))
