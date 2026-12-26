import os
"""Arquétipos dos locais de referência de «Explorar o mundo». Um por local: medidas de trabalho (m), forma para o
Blender e a fonte consultada. São hipóteses: as medidas são estimadas, salvo o que a nota diz vir da fonte.
python3 mundo_dados.py  →  mundo.js ; mundo_blender.py desenha as imagens."""
import json
W='https://en.wikipedia.org/wiki/'
def t(L,D,n,h,**k): return dict(L=L,D=D,n=n,h=h,**k)
M={}
def add(key,local,lat,lon,nome,forma,nota,*fontes): M[key]=dict(local=local,lat=lat,lon=lon,nome=nome,forma=forma,nota=nota,fontes=list(fontes))
add('andes','Andes austrais · Csc',-43.970833,-71.270833,'Casa de madeira e chapa da Patagónia andina',
 t(9,6,1,3.0,roof='gable',pitch=38,wall='a9744a',rc='9aa3a6',lines='h',ext=['chimney','porch']),
 'A fonte confirma a madeira como material da Comarca Andina desde o fim do século XIX; planta e cobertura de chapa são hipótese.',
 ['Lolich, arquitetura vernácula na Patagónia','https://upo.es/area-historia-arte/wp-content/uploads/2019/04/Liliana_Lolich_Patagonia._Nuevas_perspectivas_para_la_preservacion_de_la_arquitectura_vernacula.pdf'])
add('altiplano','Altiplano · Cwc',-17.120833,-68.995833,'Putuku: casa abobadada de torrão',
 t(3.6,3.6,1,2.0,shape='putuku',wall='9c7a52',rc='8a6c48'),
 'A fonte descreve a abóbada em falso de torrão (bacia do Titicaca); as medidas são estimadas.',
 ['Andean Past, casas putuku','https://journals.maine.edu/andean_past/article/download/2773/2766/2768'])
add('sakha-urasa','Sibéria oriental · Dsd',68.820833,136.429167,'Urasa: casa cónica de verão iacuta (casca de bétula)',
 t(7,7,1,5.2,shape='cone',wall='c9a875',rc='c9a875'),
 'A forma cónica e a casca de bétula vêm das fontes; o diâmetro e a altura são estimados.',
 ['American Museum of Natural History, uraha dos Sakha','https://www.amnh.org/research/anthropology/projects/descendant-communities/reconstruction-of-the-mo5ol-uraha-of-the-sakha-people-of-siberia'])
add('akureyri','Akureyri · Dsc',65.6856,-18.1002,'Quinta de relva e empenas de madeira (tipo Laufás)',
 t(16,9,1,2.4,shape='gables',units=5,roof='gable',pitch=42,wall='7d7566',rc='5f7a3a',front='d8d2c4'),
 'Cinco empenas viradas ao terreiro, base de pedra e torrão, segundo o Museu Nacional da Islândia; medidas estimadas.',
 ['Museu Nacional da Islândia, Laufás','https://www.thjodminjasafn.is/english/museum-information/about-the-museum/historic-buildings/laufas-in-eyjafjordur-fjord'])
add('reiquiavique','Reiquiavique · Cfc',64.13,-21.941,'Casa de madeira forrada a chapa ondulada (bárujárnshús)',
 t(7.5,7,2,2.7,roof='gable',pitch=40,wall='b9403a',rc='44484c',lines='v',plinth=1.2,ext=['chimney','steps']),
 'Estrutura de madeira, chapa ondulada e cave de granito (1880–1925); planta estimada.',
 ['Icelandic Times, chapa ondulada em Reiquiavique','https://icelandictimes.com/?p=423641'])
add('bangkok','Banguecoque · Aw',13.7264,100.56,'Casa tailandesa sobre estacas',
 t(9,6,1,2.6,roof='gable',pitch=50,over=.9,wall='8a5a36',rc='a04a32',stilts=2.3,ext=['porch','steps']),
 'Tipo sobre estacas com módulos extensíveis; medidas estimadas.',
 ['Traditional Thai house',W+'Traditional_Thai_house'],['Jumsai (1983), a casa sobre estacas','https://cdn.angkordatabase.asia/libs/docs/sumet-jumsai-case-study-1983.pdf'])
add('bayanbulak','Bayanbulak · Dwc',43.0333,84.15,'Iurta (ger) de pastores',
 t(5.8,5.8,1,1.6,shape='yurt',wall='e9e4d8',rc='ded8c8'),
 'Diâmetro de 5,8 m (ger de cinco painéis, estudo da Mongólia); não há levantamento de Bayanbulak.',
 ['Habitação ger na Mongólia','https://dergipark.org.tr/en/download/article-file/826348'])
add('brasilia','Brasília · Aw',-15.863,-47.913,'Bloco de superquadra sobre pilotis',
 t(60,12,6,2.9,roof='flat',wall='e8e4da',rc='b9b6ae',stilts=3.0,win='band'),
 'Seis pisos sobre pilotis (portaria do DF); comprimento e largura estimados. Não é arquitetura popular.',
 ['Portaria 166/2016, SEDUH-DF','https://seduh.df.gov.br/documents/8133848/9916732/05Z_Portaria_n_166_de_11_de_maio_de_2016.pdf'])
add('buenosaires','Buenos Aires · Cfa',-34.5589,-58.4197,'Casa chorizo',
 t(8.66,22,1,4.2,shape='chorizo',roof='flat',wall='e3c9a0',rc='b08f70'),
 'Lote de 8,66 m de frente (fonte); compartimentos em fila abertos a um pátio. Profundidade estimada.',
 ['Casa chorizo',W+'Casa_chorizo'])
add('chicago','Chicago · Dfa',41.96,-87.932,'Bungalow de tijolo de Chicago',
 t(6.1,15,1,3.0,roof='hip',pitch=27,over=.7,wall='8f4a35',rc='4c4a4a',plinth=1.0,ext=['bay','dormer','steps','chimney']),
 'Cerca de 6 m de largura em lote de 7,6 m, um piso e meio (fonte); comprimento estimado.',
 ['Chicago Architecture Center','https://architecture.org/online-resources/buildings-of-chicago/chicago-bungalow'])
add('cidadecabo','Cidade do Cabo · Csb',-33.9206,18.4431,'Casa holandesa do Cabo (planta em U, empena ornada)',
 t(18,6,1,3.8,roof='gable',pitch=45,wall='f4f1e8',rc='8c7a4f',ext=['shapedgable','wings','chimney']),
 'Corpos com cerca de 6 m de largura (fonte); comprimento estimado.',
 ['Cape Dutch architecture',W+'Cape_Dutch_architecture'],['Rozenberg Quarterly, empenas do Cabo','https://rozenbergquarterly.com/reshaping-remembrance-glorious-gables/'])
add('dubai','Dubai · BWh',25.255,55.364,'Casa de pátio com torre de vento (barjeel)',
 t(18,16,1,4.0,shape='court',ring=4.5,roof='flat',wall='d8bf94',rc='c9ad80',ext=['windtower']),
 'Pátio central e torre de vento cerca de 6 m acima da cobertura (fontes); planta estimada.',
 ['Al Fahidi, Google Arts & Culture','https://artsandculture.google.com/story/al-fahidi-historical-neighborhood-dubai-culture-arts-authority/zAWRZ_j5CQugJw'])
add('dunhuang','Dunhuang · BWk',40.15,94.6833,'Casa rural de pátio em terra, cobertura plana',
 t(16,14,1,3.2,shape='court',ring=4,roof='flat',wall='b8915f',rc='a98457'),
 'A fonte trata habitações rurais de pátio do Corredor de Hexi; taipa e cobertura plana são hipótese.',
 ['Habitação rural no Corredor de Hexi (MDPI, 2025)','https://www.mdpi.com/2075-5309/15/23/4263'])
add('guangzhou','Guangzhou · Cwa',23.2099,113.4822,'Qilou: casa-loja sobre arcada',
 t(4.2,15,3,3.4,shape='row',units=4,roof='flat',wall='d9c6a5',rc='9a8f80',ext=['arcade','parapet']),
 'Três a quatro pisos sobre o passeio; largura da ordem de 4 m (tong lau). Profundidade estimada.',
 ['Qilou',W+'Qilou'])
add('harbin','Harbin · Dwa',45.934,126.581,'Casa rural do Nordeste com kang',
 t(10,5,1,2.8,roof='gable',pitch=30,wall='b59a72',rc='6d675c',ext=['chimneyside']),
 'Cerca de 40–50 m² (casas rurais de Heilongjiang) e cama aquecida kang; disposição estimada.',
 ['Aldeias de Heilongjiang (MDPI, 2023)','https://mdpi.com/2071-1050/15/6/5330'],['O sistema kang','https://www.cambridge.org/core/journals/architectural-history/article/chinese-domestic-architectural-heating-system-kang-origins-applications-and-techniques/00BA51EC5039370B52C2478CF5DD6970'])
add('mohe','Mohe · Dwb',52.9744,122.5108,'Mukeleng: casa de troncos',
 t(9,6,1,2.7,roof='gable',pitch=35,wall='7a4f2e',rc='5a5450',lines='log',ext=['chimney']),
 'Tipo de troncos empilhados; o estudo consultado é do monte Changbai, não de Mohe. Medidas estimadas.',
 ['Casas de troncos em Changbai (Univ. Tsukuba)','https://www.heritage.tsukuba.ac.jp/wp-content/uploads/2018/10/Characteristics-of-Log-Cabin-Houses-in-Traditional-Villages-in-Changbai-Mountain-in-China.pdf'])
add('kunming','Kunming · Cwb',24.992,102.744,'Yikeyin: casa-selo de pátio',
 t(13,13,2,2.8,shape='court',ring=3.8,roof='gable',pitch=28,wall='c79f6e',rc='56585a'),
 'Pátio único compacto, dois pisos, estrutura de madeira e paredes de terra (fontes); medidas estimadas.',
 ['Proporções do pátio yikeyin (MDPI, 2025)','https://www.mdpi.com/2071-1050/17/7/3066'])
add('pequim','Pequim · BSk',39.783,116.383,'Siheyuan de um pátio',
 t(16,22,1,3.2,shape='court',ring=4.5,roof='gable',pitch=30,wall='8d8c86',rc='4f5254'),
 'Quatro corpos em volta do pátio, casa principal a norte; medidas estimadas.',
 ['Beijing siheyuan',W+'Beijing_siheyuan'])
add('londres','Londres · Cfb',51.5049,-0.131,'Casa vitoriana em banda, dois pisos',
 t(4.5,8,2,2.9,shape='row',units=4,roof='gable',ridge='x',pitch=35,wall='a5654a',rc='4a4d52',ext=['bay','chimney']),
 'Uma divisão de largura e duas por piso (fontes); frente de 4,5 m estimada.',
 ['Terraced houses in the United Kingdom',W+'Terraced_houses_in_the_United_Kingdom'])
add('madrid','Madrid · BSk',40.4517,-3.7242,'Corrala: galerias em volta do pátio',
 t(22,20,4,2.9,shape='court',ring=6,roof='gable',pitch=22,wall='d9a86c',rc='a8553c',ext=['gallery']),
 'Habitação coletiva com pátio e corredores (tese e artigo); medidas estimadas.',
 ['Informes de la Construcción, corralas','https://informesdelaconstruccion.revistas.csic.es/index.php/informesdelaconstruccion/article/view/4777'])
add('navacerrada','Navacerrada · Dsb',40.7931,-4.0106,'Casa serrana de granito do Guadarrama',
 t(9,7,2,2.6,roof='gable',pitch=35,wall='9a978f',rc='55585c',ext=['chimney','balcony']),
 'Granito, telhado de duas águas e vãos pequenos; fontes pouco académicas, medidas estimadas.',
 ['Revista Arquitectura (1918), casa do Guadarrama','https://coam.org/media/Default%20Files/fundacion/biblioteca/revista-arquitectura-100/1918-1931/docs/revista-articulos/revista-arquitectura-1918-n04-pag86-88.pdf'])
add('manaus','Manaus · Af',-3.133,-60.017,'Palafita ribeirinha',
 t(7,8,1,2.7,roof='gable',pitch=28,ridge='y',over=.6,wall='4f8f86',rc='8f9598',stilts=2.0,lines='v',ext=['porch','steps']),
 'Casa de madeira sobre estacas, duas águas e varanda à frente (fonte); medidas estimadas.',
 ['ANPUR, casa ribeirinha','https://anais.anpur.org.br/index.php/anaisenanpur/article/download/1884/1863'],['MIT, palafitas','https://amazoniafluvial.mit.edu/palafitas'])
add('marraquexe','Marraquexe · BSh',31.607,-8.036,'Riad',
 t(12,12,2,3.4,shape='court',ring=3.5,roof='flat',wall='b96a4c',rc='c8805f',win='small',ext=['garden','parapet']),
 'Casa voltada para um jardim em quatro partes, paredes exteriores cegas; medidas estimadas.',
 ['Riad',W+'Riad_(architecture)'])
add('melbourne','Melbourne · Cfb',-37.8075,144.97,'Casa vitoriana em banda com varanda de ferro',
 t(5.5,12,2,3.2,shape='row',units=3,roof='gable',pitch=25,wall='d9cbb3',rc='6f7478',ext=['verandah','parapet','chimney']),
 'Terraço de dois pisos com rendilhado de ferro (c. 1880); frente de 5,5 m estimada.',
 ['Museums Victoria, casa em banda','https://collections.museumsvictoria.com.au/items/255770'])
add('sydney','Sydney · Cfa',-33.8608,151.205,'Casa em banda «filigree»',
 t(4.6,12,2,3.3,shape='row',units=4,roof='gable',pitch=30,wall='b9c4c0',rc='8a8f93',ext=['verandah','parapet','chimney']),
 'Frente de 4,6 m (um exemplo anunciado em Paddington) e varanda de ferro; profundidade estimada.',
 ['Terrace houses in Australia',W+'Terrace_houses_in_Australia'],['Anúncio, Paddington','https://sydneysothebysrealty.com/15498/29-alexander-street-paddington'])
add('mumbai','Mumbai · Am',19.089,72.868,'Chawl: quartos servidos por galeria',
 t(36,9,4,3.0,roof='gable',pitch=25,wall='d7b98a',rc='9c4f37',ext=['gallery']),
 'Fila de quartos e galeria contínua em cada piso (fontes); medidas estimadas.',
 ['Sahapedia, chawls de Bombaim','https://www.sahapedia.org/physical-and-social-configurations-of-the-bombay-chawls'])
add('nera','Nera · Dwd',64.55,144.4,'Barraco de madeira de dois pisos (Ust-Nera, 1940–60)',
 t(24,9,2,2.8,roof='gable',pitch=25,wall='8b6a45',rc='75797c',lines='h',plinth=.8,ext=['chimneys']),
 'Só há uma referência não académica a casas de madeira de dois pisos; hipótese fraca.',
 ['História de Ust-Nera','https://www.kupi.com/en-ae/explore/russian-federation/ust-nera/history'])
add('verkhoyansk','Verkhoyansk · Dfd',67.565,133.412,'Balagan: casa de inverno iacuta',
 t(8,7,1,2.4,shape='balagan',wall='6f5238',rc='7d6a4c'),
 'Casa de toros revestida com barro e estrume (fontes); paredes inclinadas e medidas estimadas.',
 ['Folkways, habitação sakha','https://folkways.today/sakha-traditional-housing/'])
add('oslo','Oslo · Dfb',59.9422,10.72,'Casa urbana de madeira (trehus)',
 t(10,8,2,2.8,roof='gable',pitch=35,wall='d6a84b',rc='7a3b2e',lines='v',plinth=.6,ext=['chimney']),
 'A fonte é geral sobre a arquitetura de madeira norueguesa; volume e cores são hipótese.',
 ['Architecture of Norway',W+'Architecture_of_Norway'])
add('phoenix','Phoenix · BWh',33.428,-112.004,'Casa ranch do pós-guerra',
 t(18,9,1,2.8,roof='gable',pitch=18,over=.8,wall='d8bd97',rc='8f5a44',ext=['chimney','garage']),
 'Um piso, horizontal, empenas e chaminé (Tempe); medidas estimadas.',
 ['Tempe, a casa ranch','https://tempe.gov/home/showpublisheddocument/6647/635323967996830000'],['Tucson, loteamentos do pós-guerra','https://www.tucsonaz.gov/files/sharedassets/public/city-services/planning-development-services/historic-preservation/documents/text_-_tucson_post_wwii_residential_subdivision_development.pdf'])
add('sapporo','Sapporo · Dfa',43.06,141.3286,'Cise: casa ainu de colmo',
 t(9,6,1,2.0,roof='hip',pitch=45,over=.6,wall='b39a5c',rc='a58c4e',ext=['annex']),
 'Casa de uma ou duas divisões com colmo (fontes); medidas estimadas.',
 ['MLIT, casas ainu','https://www.mlit.go.jp/tagengo-db/common/001928257.pdf'])
add('singapura','Singapura · Af',1.36,103.91,'Shophouse com passagem coberta (five-foot way)',
 t(5,18,2,3.8,shape='row',units=4,roof='gable',pitch=30,wall='7fb3a8',rc='a5533a',ext=['arcade','shutters']),
 'Frente estreita e passagem coberta (URA); medidas estimadas.',
 ['URA, a shophouse','https://www.ura.gov.sg/conservation/conservation-resources/understanding-the-shophouse/'])
add('svalbard','Svalbard · ET',78.246,15.466,'Casa de madeira sobre estacas, empena íngreme',
 t(7,9,2,2.7,shape='row',units=3,gap=2.5,roof='gable',ridge='y',pitch=48,wall='8d3b32',rc='3d4246',stilts=1.5,colors=['8d3b32','c08a3e','3f6c70']),
 'Casas cerca de 1,5 m acima do solo por causa do permafrost, cores do plano de Longyearbyen; planta estimada.',
 ['Guia de arquitetura UiT, Spisshusene','https://arkitekturguide.uit.no/items/show/1341'],['Plano de cor de Longyearbyen','https://arkitekturguide.uit.no/items/show/977'])
add('saopaulo','São Paulo · Cfa',-23.509,-46.638,'Casa bandeirista de taipa',
 t(18,14,1,4.0,roof='hip',pitch=25,over=.9,wall='efe9da',rc='a65a3d',ext=['recess','shutters']),
 'Planta retangular em taipa de pilão com alpendre frontal (fontes); medidas estimadas.',
 ['Casa do Sítio Tatuapé',W+'Casa_do_S%C3%ADtio_Tatuap%C3%A9'])
add('toronto','Toronto · Dfa',43.6658,-79.3953,'Bay-and-gable geminada',
 t(5,12,2,3.1,shape='row',units=2,roof='gable',ridge='x',pitch=40,wall='9a4d38',rc='3f4347',plinth=.9,ext=['baygable','steps','chimney']),
 'Geminada, 3,7–7,6 m por fogo, janela saliente e empena (fonte); profundidade estimada.',
 ['Bay-and-gable',W+'Bay-and-gable'])
add('tunceli','Tunceli · Dsa',39.117,39.55,'Casa rural de pedra com cobertura de terra',
 t(12,8,2,2.6,roof='flat',wall='9d8f7a',rc='7d6b52',win='small',lines='beam'),
 'A fonte descreve uma cobertura tradicional particular em Tunceli; o volume de pedra e terra plana é hipótese regional.',
 ['Harput Dergisi, casa em Mazgirt (Tunceli)','https://web.firat.edu.tr/harput/dergii/dergi13/4.pdf'],['Coberturas planas de terra na Anatólia','https://doaj.org/article/ff23703a157542be91bea19e25194644'])
add('toquio','Tóquio · Cfa',35.6917,139.7511,'Machiya de Edo',
 t(5,18,2,2.5,shape='row',units=4,roof='gable',pitch=28,over=.6,wall='5c4433',rc='4b4f52',ext=['eave','lattice']),
 'Frente de 3,5 a 5,5 m e lote profundo, loja em baixo (fonte secundária); medidas estimadas.',
 ['Machiya (Japanese Wiki Corpus)','https://japanese-wiki-corpus.github.io/culture/Machiya%20(Merchant%20House).html'])
add('xangai','Xangai · Cfa',31.198,121.336,'Shikumen de lilong',
 t(4,16,2,3.3,shape='row',units=5,roof='gable',pitch=28,wall='8f8a82',rc='7d3f33',ext=['gate','parapet']),
 'Vãos de 3,6–4,2 m, cerca de 16 m de profundidade, dois pisos (fontes); portal de pedra.',
 ['Shikumen',W+'Shikumen'],['McGill, lilong','https://mcgill.ca/mchg/student/lilong/chapter3'])
add('yellowknife','Yellowknife · Dfc',62.4628,-114.4403,'Cabana de troncos de Old Town',
 t(7.3,4.9,1,2.5,roof='gable',pitch=32,over=.5,wall='7d5433',rc='4f5a4a',lines='log',ext=['chimney']),
 'Cabana original de 24 × 16 pés (7,3 × 4,9 m), c. 1939 (inventário municipal).',
 ['Yellowknife, inventário do património','https://www.yellowknife.ca/en/living-here/resources/Heritage/Yellowknife-Heritage-Building-Project-v2018.pdf'])
# ——— Europa mediterrânica: vários tipos por país. Fonte lida em 2026-12-26; o que a nota não atribui à fonte é estimado.
def eu(key,pais,regiao,lat,lon,nome,forma,nota,lingua,titulo):
    import urllib.parse
    add(key,regiao+' · '+pais,lat,lon,nome,forma,nota,['Wikipédia ('+lingua+'), '+titulo,'https://'+lingua+'.wikipedia.org/wiki/'+urllib.parse.quote(titulo.replace(' ','_'))])
    M[key]['pais']=pais
    M[key]['fontes']+=LIT.get(key,[])
    r=FOTOS.get(key,{})
    M[key]['fontes']+=[x for i,f in enumerate(r.get('fotografias',[])) for x in [['Fotografia'+(' '+str(i+1) if len(r['fotografias'])>1 else '')+': '+(f['autor'][:40] or 'Wikimedia Commons')+(' ('+f['licenca']+')' if f['licenca'] else ''),f['pagina']]]]
    n=len(r.get('fotografias',[]))
    M[key]['nota']+=' Desenho a partir de fotografias'+(' do tipo' if n else '')+(', incluindo miniaturas de '+r['miniaturas'] if r.get('miniaturas') else '')+'; vãos, anexos e envolvente são ilustrativos.'
P='Espanha'
LIT={
 'es-masia':[['Curós Vilà, La masía: una mirada retrospectiva','https://www.upo.es/area-historia-arte/wp-content/uploads/2019/04/Juan_Curos_Vila_La_masia._Una_mirada_retrospectiva_hacia_la_contemporaneidad.pdf'],
  ['Cardoso, tese sobre a masia (Técnico Lisboa)','https://fenix.tecnico.ulisboa.pt/downloadFile/281870113701915/Dissertacao%20Jose%20Cardoso_Vol.%20I%20e%20II.pdf']],
 'fr-basque':[['CAUE 64, L’habitat traditionnel en Labourd','https://www.caue64.fr/wp-content/uploads/2016/03/20-habitat-traditionnel-labourd-livret.pdf']],
 'es-alqueria':[['Junta de Andalucía, Cortijos, haciendas y lagares: Granada','https://www.juntadeandalucia.es/export/drupaljda/publicacion/12/05/cortijos_hacienda_lagares_granada.pdf']],
 'fr-borie':[['Wikipédia (fr), Village des Bories','https://fr.wikipedia.org/wiki/Village_des_Bories']],
 'gr-pelion':[['Sakarellou-Tousi e Lau, PLEA 2009','https://web.faaad.ulaval.ca/plea2009/Papers/2.STRATEGIES/2.3%20Post-Occupancy%20Evaluation/POSTER/2-3-19-PLEA2009Quebec.pdf'],
  ['Tsiouni, TU Wien 2014','https://repositum.tuwien.at/bitstream/20.500.12708/5667/2/Tsiouni%20Aikaterini%20-%202014%20-%20Thermal%20behavior%20of%20vernacular%20stone%20buildings%20in...pdf']],
}
FOTOS=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'modelos/mundo/FOTOGRAFIAS.json')))
eu('es-barraca',P,'Huerta de Valência',39.33,-0.35,'Barraca valenciana',t(5,9,2,2.4,roof='gable',pitch=55,wall='f2efe6',rc='b08d4f'),'Planta retangular de cerca de 9 × 5 m, telhado muito inclinado e porta a sul (fonte); o andar de cima servia o bicho-da-seda. Alturas estimadas.','es','Barraca (vivienda)')
eu('es-palloza',P,'Ancares (Lugo e León)',42.833,-6.85,'Palloza',t(14,14,1,2.0,shape='round',rise=4.5,wall='8d877a',rc='a58a4e'),'Planta circular ou oval de 10 a 20 m, paredes baixas de pedra e cobertura cónica de colmo de centeio (fonte). Diâmetro de 14 m escolhido dentro do intervalo; alturas estimadas.','es','Palloza')
eu('es-masia',P,'Catalunha',41.93,2.25,'Masia',t(13,11,3,2.7,roof='gable',pitch=22,wall='c2a783',rc='a8553c',ext=['chimney']),'Três pisos na maioria: animais em baixo, habitação no primeiro e celeiro no desvão; paredes espessas de pedra, vãos entre apoios de 4 a 6 m e esquema clássico de três crujias (Curós Vilà). Largura e fundo deduzidos das crujias; alturas estimadas.','es','Masía')
eu('es-pasiega',P,'Vales do Pas e Miera (Cantábria)',43.15,-3.76,'Cabana pasiega',t(7,10,2,2.4,roof='gable',pitch=24,ridge='y',wall='9b968b',rc='55585c'),'Uma nave em dois pisos, estábulo em baixo e palheiro em cima, alvenaria de calcário e lajes de ardósia (fonte). Medidas estimadas.','es','Cabaña pasiega')
eu('es-casona',P,'Asón e Soba (Cantábria)',43.23,-3.45,'Casona montanhesa',t(13,10,2,3.2,roof='hip',pitch=24,wall='c3b394',rc='a8553c',ext=['balcony','chimney']),'Nas casonas de Asón e Soba: planta quadrada, dois ou três pisos, telhado de quatro águas e varandas corridas (fonte). Medidas estimadas.','es','Casona montañesa')
eu('es-alqueria',P,'Huerta de Granada',37.19,-3.65,'Alquería',t(12,10,2,3.2,roof='gable',pitch=24,wall='efe6d2',rc='a8553c',ext=['chimney']),'Casería de huerta: habitação em baixo e secadouros em cima, em galerias de arcos ou numa torreta com galeria a um lado; dependências atrás, em volta de um pátio de lavoura (Junta de Andalucía). Pátio não desenhado; medidas estimadas.','es','Alquería')
eu('es-pizarra',P,'Arquitetura negra (Guadalajara)',41.07,-3.28,'Casa de lousa',t(9,8,2,2.4,roof='gable',pitch=28,wall='4f5054',rc='3a3d42',ext=['chimney']),'Construção em lousa, animais e moradores no rés-do-chão e desvão por cima (fonte). Medidas estimadas.','es','Arquitectura negra')
P='França'
eu('fr-longere',P,'Bretanha',48.10,-2.75,'Longère',t(18,6,1,2.6,roof='gable',pitch=45,wall='b3aea2',rc='4d5257',ext=['chimney','dormer']),'Casa estreita e comprida segundo a cumeeira, com entradas em geral na fachada longa (fonte). Medidas estimadas.','fr','Longère')
eu('fr-mas',P,'Provença',43.68,4.80,'Mas provençal',t(16,8,2,3.0,roof='gable',pitch=20,wall='d8c29a',rc='b5663f',win='small',ext=['chimney']),'Paralelepípedo retangular, por vezes com um retorno em L, um piso sobre o rés-do-chão (fonte). Medidas estimadas.','fr','Mas (construction)')
eu('fr-alsace',P,'Alsácia',48.08,7.36,'Casa de enxaimel',t(9,8,3,2.6,roof='gable',pitch=52,wall='e9dfc6',rc='8a4a36',lines='timber',ridge='y'),'Ossatura de madeira, muitas vezes sobre um primeiro nível de pedra (fonte geral sobre o enxaimel em França). Medidas e proporções alsacianas estimadas.','fr','Maison à colombages')
eu('fr-basque',P,'País Basco francês',43.36,-1.40,'Etxe (casa basca)',t(13,16,2,3.0,roof='gable',pitch=20,ridge='y',wall='f1ece0',rc='a8553c',lines='beam',ext=['balcony']),'Fachada principal na empena, virada em regra a nascente, com três tramos, o central mais largo, e o lorio, um alpendre recolhido de 2 a 5 m; fachadas secundárias cegas ou com poucos vãos; rés-do-chão, piso de quartos e desvão na cobertura de pouca inclinação (CAUE 64). Medidas totais estimadas.','fr','Maison basque')
eu('fr-buron',P,'Montes do Cantal',45.11,2.73,'Buron de pastores',t(11,6,1,2.2,roof='gable',pitch=40,wall='7f7a70',rc='5a5f63'),'Edifício retangular meio enterrado, em pedra, coberto de lousa ou lajes, ocupado no verão (fonte). Desenhado só com o talude atrás; medidas estimadas.','fr','Buron')
eu('fr-borie',P,'Vaucluse (La Roque-sur-Pernes)',43.977,5.107,'Borie (cabana em nave de pedra seca)',t(16,6.6,1,4.25,shape='nave',wall='b7ac93',rc='a79c84'),'Exemplar descrito na fonte: 16 × 6,60 m e 4,25 m de altura, entrada a meio de um lado longo, três compartimentos.','fr','Borie')
eu('fr-bresse',P,'Bresse',46.30,5.10,'Quinta bressana',t(24,8,1,2.8,roof='hip',pitch=35,over=.9,wall='b98a63',rc='9a4f38',lines='timber',ext=['chimney']),'Corpo baixo e alongado, fachada principal a nascente, empenas estreitas a norte e sul; tijolo, madeira e terra (fonte). Medidas estimadas.','fr','Ferme bressane')
eu('fr-lande',P,'Landes da Gasconha',44.20,-0.90,'Ostau das Landes',t(14,11,1,3.0,roof='hip',pitch=30,over=.8,wall='e6d8bb',rc='a8553c',lines='timber',ext=['porch']),'Enxaimel com enchimento de terra e telhado de três águas (fonte); aqui simplificado para quatro. Medidas estimadas.','fr','Maison landaise')
P='Itália'
eu('it-trullo',P,'Vale de Itria (Apúlia)',40.785,17.237,'Trullo',t(5.5,5.5,1,2.2,shape='trullo',rise=3.2,wall='ece7da',rc='8d8a82'),'Construção cónica de pedra seca, planta aproximadamente circular e paredes muito espessas (fonte); desenhado como conjunto de três cones sobre base caiada. Medidas estimadas (as da aplicação são as de um módulo).','it','Trullo')
eu('it-dammuso',P,'Pantelleria',36.79,11.99,'Dammuso',t(9,7,1,3.0,shape='dome',rise=1.4,wall='6e655c',rc='efebe0'),'Planta em geral quadrangular, cobertura em cúpula ou abóbada caiada que recolhe a água para a cisterna (fonte). Medidas estimadas.','it','Dammuso')
eu('it-pinnetta',P,'Ogliastra (Sardenha)',40.00,9.50,'Pinnetta de pastor',t(4.5,4.5,1,1.7,shape='round',rise=2.3,wall='948c7c',rc='8a6f45'),'Planta em geral circular e cobertura cónica, em pedra sem argamassa ou base de pedra com ramagem (fonte). Medidas estimadas.','it','Pinnetta')
eu('it-stazzo',P,'Gallura (Sardenha)',40.95,9.20,'Stazzo',t(12,6,1,3.0,roof='gable',pitch=24,wall='b8ab98',rc='a8553c',win='small',ext=['chimney']),'Habitação térrea aproximadamente retangular em blocos de granito, com um ou dois compartimentos, ou mais (fonte). Medidas estimadas.','it','Stazzo')
eu('it-cascina',P,'Planície Padana (Lombardia)',45.30,9.15,'Cascina a corte',t(46,40,2,3.2,shape='court',ring=9,roof='gable',pitch=20,wall='c98a5c',rc='a8553c'),'Conjunto agrícola quadrangular em volta de um pátio (fonte). Dimensões estimadas.','it','Cascina')
eu('it-rascard',P,'Vale de Aosta',45.83,7.73,'Rascard',t(8,8,2,2.4,roof='gable',pitch=28,over=.8,wall='6f4a30',rc='55585c',lines='log',plinth=.6,base='9a968c'),'Dois pisos: estábulo e cave em baixo, habitação e cereal em cima, o andar de madeira assente em apoios em «cogumelo» (fonte). Medidas estimadas.','it','Rascard')
eu('it-walser',P,'Alagna (vales walser)',45.854,7.937,'Casa walser',t(9,9,3,2.3,roof='gable',pitch=30,over=1.0,ridge='y',wall='6a452c',rc='55585c',lines='log',base='9a968c',ext=['balcony']),'Três níveis: rés-do-chão em pedra com estábulo e cozinha, pisos de madeira de larício por cima (fonte). Medidas estimadas.','it','Casa walser')
eu('it-masseria',P,'Murge (Apúlia)',40.80,16.90,'Masseria',t(26,18,2,3.6,shape='court',ring=6,roof='flat',wall='efe9da',rc='d8d0bd'),'Conjunto rural com o senhorio nos pisos altos e trabalhadores e provisões em baixo (fonte). Pátio e medidas estimados.','it','Masseria')
eu('it-baglio',P,'Trapani (Sicília)',37.90,12.60,'Baglio',t(32,28,2,3.2,shape='court',ring=6,roof='gable',pitch=18,wall='d9bd8a',rc='a8553c'),'Forma quadrangular com pátio fechado nos quatro lados, um portão, paredes de 0,50 a 1,50 m (fonte). Planta estimada.','it','Baglio (architettura)')
eu('it-pajara',P,'Salento',40.10,18.20,'Pajara',t(6,6,1,2.0,shape='round',rise=1.6,wall='b7ab90',rc='a99d83'),'Pedra seca, forma de tronco de cone, planta circular ou quadrangular (fonte); os dois degraus, o terraço e a escada exterior vêm das fotografias. Medidas estimadas.','it','Pajaru')
P='Grécia'
eu('gr-cicladas',P,'Cíclades',36.72,25.28,'Casa cúbica cicládica',t(3,4,1,2.5,roof='flat',wall='f7f7f2',rc='e8e6de',win='small'),'Cubo de um só compartimento, 3 × 4 m e 2,5 m de altura, paredes de 60 a 80 cm, vãos pequenos, em geral virado a sueste, com um vão a norte (fonte). O corpo anexo, o forno e o pátio são ilustrativos.','el','Κυκλαδίτικη αρχιτεκτονική')
eu('gr-pelion',P,'Pelion',39.39,23.10,'Archontiko do Pelion',t(9,7,3,2.8,roof='hip',pitch=25,over=.7,wall='e8e0cc',rc='6c6f72',base='a39d90',ext=['chimney']),'Dois ou três pisos, planta em L ou Π; paredes de pedra de 0,9 a 1 m nos dois de baixo, piso alto leve (0,15 m) saliente cerca de 0,5 m a sul, cobertura de lajes de xisto com beiral de 0,7 m (Sakarellou-Tousi e Lau, 2009; Tsiouni, 2014). Área por piso ajustada a um exemplar de 184 m² brutos.','el','Πηλιορείτικη αρχιτεκτονική')
eu('gr-zagori',P,'Zagori (Epiro)',39.87,20.75,'Casa de pedra do Zagori',t(10,7,1,3.0,roof='hip',pitch=24,wall='9d988c',rc='76797b',win='small',ext=['chimney']),'Até ao século XVIII, pequenas casas retangulares de um piso, com cave para estábulos, em pedra local e lajes de xisto (fonte). Medidas estimadas.','el','Ζαγόρι')

if __name__=='__main__':
    out={}
    for k,v in M.items():
        f=v['forma'];u=f.get('units',1) if f.get('shape')=='row' else 1
        net=f['L']*f['D']
        if f.get('shape')=='court': net-=max(0,f['L']-2*f['ring'])*max(0,f['D']-2*f['ring'])
        out[k]={x:v[x] for x in ('local','lat','lon','nome','nota','fontes','pais') if x in v}
        out[k].update(L=f['L'],D=f['D'],n=f['n'],h=f['h'],A=round(net*f['n']))
    open('mundo.js','w').write('/* Gerado por mundo_dados.py. */\nconst FormaMundo='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
    print(len(out))
