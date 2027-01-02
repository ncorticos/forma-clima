# Gera certeza.js e modelos/tipos/CERTEZA.csv: o que é documentado, hipótese ou ilustrativo, tipo a tipo.
import re,json,csv
html=open('index.html',encoding='utf-8').read()
tipos=json.loads(re.search(r'^const ARQ27=(\{.*\})$',html,re.M).group(1))
fotos=open('modelos/tipos/FOTOGRAFIAS.md',encoding='utf-8').read()
def lista(titulo):
    bloco=fotos.split('## '+titulo,1)[1].split('\n## ',1)[0]
    return set(re.findall(r'(?:pt|az|md)-[a-z0-9-]+',bloco))
do_tipo,da_regiao,sem=lista('Com fotografias do tipo'),lista('Só com fotografias gerais'),lista('Sem fotografia')
D,H='Documentado','Hipótese'
CAT='valores de referência do catálogo, sem fonte citada para este tipo'
# Só o que assenta numa fonte lida e identificada (ver knowledge/pombalino-referencia.md e BIBLIOGRAFIA.md).
medidas={
 'pt-pombalino':(D,'planta 14 × 12 m: Godinho (2007), fichas 41 e 49; vãos e inclinação são hipótese'),
 'pt-pombalino-gaveto':(H,'planta sem fonte própria; só o saguão assenta em Vieira (2018) e Duarte e Morais (2020)'),
 'pt-gaioleiro':(D,'frente e profundidade médias da década de 1910: Vieira (2018), p. 343; pisos e vãos são hipótese'),
 'pt-gaioleiro-gaveto':(H,'médias gerais de 1900 (Vieira 2018), que não são específicas de gavetos'),
 'pt-porto-esguia':(H,'valores escolhidos dentro dos intervalos de Teixeira (2013) e Silva (2022)'),
 'pt-porto-esguia-gaveto':(H,'valores escolhidos dentro dos intervalos de Teixeira (2013) e Silva (2022)'),
}
urb='Vieira (2018), CML e teses citadas na legenda'
sec20='hipótese de trabalho: medidas e vãos arbitrados, sem planta cotada lida'
for k in ('pt-anos40-rendimento','pt-anos50-rendimento','pt-bloco-pilotis','pt-bloco-alto','pt-torre-anos60','pt-banda-anos70','pt-emigrante'): medidas[k]=(H,sec20)
for k in ('pt-bloco-porto50','pt-bloco-coimbra50'): medidas[k]=(H,sec20)
mdh='Cadernos de Habitação 007 (Mapa da Habitação, FAUP): '
medidas['pt-torre-porto60']=(D,mdh+'14 pisos, 426 m² por torre, quatro fogos por piso, vãos 22 % na fachada sul; a planta é reduzida a um retângulo')
medidas['pt-bloco-porto60']=(D,mdh+'bloco B com 44,8 × 10,45 m, 11,6 m de altura, quatro pisos; inclinação da cobertura é hipótese')
osm='implantação medida no OpenStreetMap (vista em 2026-12-23); vãos e pé-direito são hipótese'
for k,extra in [('pt-bloco-pilotis','faixa de cerca de 75 × 11 m, confirmada na vista aérea'),('pt-bloco-alto','blocos da Av. dos EUA com cerca de 23 × 15 m'),('pt-anos50-rendimento','mediana de 51 prédios da Av. de Roma: 22 × 14,5 m, 7 pisos'),('pt-anos40-rendimento','prédios do Areeiro: cerca de 14 m de profundidade, 6 pisos'),('pt-torre-anos60','torres de Olivais Norte: cerca de 340 m², 8 pisos'),('pt-bloco-porto50','o próprio bloco: cerca de 37 × 16 m; o número de pisos é hipótese'),('pt-bloco-coimbra50','blocos do Norton de Matos: cerca de 19 × 13 m')]:
    medidas[k]=(H,extra+'; '+osm)
medidas['pt-alvalade-renda']=(H,'mediana de 59 prédios de 3 e 4 pisos nas ruas das primeiras células: cerca de 21 × 10 m; '+osm)
inq='«Arquitectura Popular em Portugal», zona do Minho (exemplar consultado em fotografia); '
medidas['pt-soajo']=(H,inq+'plantas 1/200 e alçado 1/75 da casa do Soajo: proporção da planta e dois pisos conferidos; a escala de impressão não foi medida, pelo que os metros são estimados')
medidas['pt-lavoura-escada']=(H,inq+'Casa do Ribeiro, plantas 1/200 e alçado 1/75: proporção da planta (cerca de 2,4:1), eixo sudoeste-nordeste e varanda envidraçada; os metros são estimados')
medidas['pt-lavoura-sequeiro']=(H,inq+'casa-sequeiro de Sobreira (p. 53), planta 1/200: proporção da planta conferida; os metros são estimados')
forma={
 'pt-tm-alpendrada':(D,'dois corpos de pedra, escada e varanda recuada: casas 42–43 de Vale de Juncal, Pinto (2016), p. 117; proporções lidas em fotografias'),
 'pt-torre-porto60':(D,'tijolo vermelho, lajes e coroamento de betão à vista: CDH 007; o desenho é interpretativo'),
 'pt-bloco-porto60':(D,'alçados e planta tipo: CDH 007; o desenho é interpretativo'),
 'pt-bloco-porto50':(D,'tijolo, varandas e pilares do piso térreo: Open House Porto; o desenho é interpretativo'),
 'pt-bloco-pilotis':(D,'pilotis, varandas corridas, grelhas e quebra-luzes a poente: Docomomo Ibérico; o desenho é interpretativo'),
 'pt-bloco-alto':(D,'nove pisos sobre pilotis, dois fogos por piso e grelha azul na caixa de escadas: Docomomo Ibérico; o desenho é interpretativo'),
 'pt-pombalino':(D,'telha, trapeiras e chaminés: CML; o alçado é um arquétipo interpretativo'),
 'pt-pombalino-gaveto':(D,'telha, trapeiras e chaminés: CML; o alçado é um arquétipo interpretativo'),
 'pt-gaioleiro':(D,'mansarda, saguão e varanda de serviço: '+urb),
 'pt-gaioleiro-gaveto':(D,'mansarda, saguão e varanda de serviço: '+urb),
 'pt-porto-esguia':(D,'granito, azulejo, telha e claraboia: Teixeira (2013), Silva (2022)'),
 'pt-porto-esguia-gaveto':(D,'granito, azulejo, telha e claraboia: Teixeira (2013), Silva (2022)'),
 'pt-lisboa-patio':(H,'composição a partir de fotografias (uma histórica) e Teotónio Pereira (1994)'),
 'pt-alg-serra':(D,'frente caiada e pátio: Fonseca (ISCTE), Serra do Caldeirão; o resto é hipótese'),
 'pt-alg-trave':(D,'frente caiada e pátio: Fonseca (ISCTE), Serra do Caldeirão; o resto é hipótese'),
 'pt-alentejo':(D,'chaminé de fachada: Rosado, casa tradicional no Alentejo; o resto é hipótese'),
 'pt-lisboa-arco-cego':(D,'R. Xavier Cordeiro 26: fachada lida em fotografias e tipo E de Pinto e Almeida (2013); as cotas são estimadas; os vãos do tardoz são hipótese'),
 'pt-ale-a1a':(D,'chaminé de fachada: Rosado, casa tradicional no Alentejo; o resto é hipótese'),
 'pt-monte-patio':(D,'chaminé de fachada: Rosado, casa tradicional no Alentejo; o resto é hipótese'),
}
medidas['pt-lisboa-encarnacao']=(H,'Casa do Poço: frente 10,55 m, fundo 8,2 m e beirado 5,9 m estimados nos desenhos 1:100 publicados por [i]da arquitectos, sem levantamento')
forma['pt-lisboa-encarnacao']=(D,'cobertura de quatro águas partilhada e fachada nordeste: Casa do Poço, [i]da arquitectos; tardoz, empenas e fundo das chaminés são hipótese')
medidas['pt-lisboa-arco-cego']=(H,'R. Xavier Cordeiro 26: planta 8,8 × 6,4 m e alturas estimadas por fotografias e vista aérea, sem levantamento')
medidas['pt-coimbra-sargento-mor']=(H,'planta do OpenStreetMap reduzida a um retângulo de 36 m²; alturas e desnível estimados por fotografias, sem levantamento')
forma['pt-coimbra-sargento-mor']=(D,'vãos e ressaltos contados em fotografias do próprio edifício: Google Street View (2014), Tripadvisor e Câmara de Coimbra; coberturas e parte da casa contígua são hipótese')
dados={}
for k,r in tipos.items():
    m=medidas.get(k,(H,CAT))
    if k in forma: f=forma[k]
    elif k in do_tipo: f=(H,'desenho do catálogo, comparado com fotografias do tipo (vistas na internet, não confirmadas uma a uma)')
    elif k in da_regiao: f=(H,'desenho do catálogo, com fotografias só gerais da região ou da família')
    else:
        assert k in sem,k
        f=(H,'só o desenho do catálogo, sem fotografia que sirva')
    dados[k]=[*m,*f]
open('certeza.js','w',encoding='utf-8').write('// Gerado por certeza.py. Não editar à mão.\nwindow.CERTEZA='+json.dumps(dados,ensure_ascii=False,separators=(',',':'))+';\n')
with open('modelos/tipos/CERTEZA.csv','w',encoding='utf-8-sig',newline='') as out:
    w=csv.writer(out,delimiter=';')
    w.writerow(['Código','Tipo','Planta e medidas','Base das medidas','Forma e materiais','Base da forma','Traços exteriores, entorno e telhas'])
    for k,v in dados.items(): w.writerow([k,tipos[k][0],*v,'Ilustrativo'])
from collections import Counter
print(len(dados),Counter(v[0] for v in dados.values()),Counter(v[2] for v in dados.values()),Counter(v[3][:60] for v in dados.values() if v[2]==H))
