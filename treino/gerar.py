"""Exemplos de treino da conversa: frase → «função|argumento». Gerados por combinação de modos de dizer.
As frases de teste (teste.json, teste_novo.json) são retiradas. python3 gerar.py → dados/train.jsonl, dados/valid.jsonl"""
import json,random,itertools,os,re,unicodedata
random.seed(7)
aqui=os.path.dirname(os.path.abspath(__file__))
CIDADES='Lisboa Porto Braga Coimbra Évora Faro Beja Bragança Guarda Setúbal Viseu Aveiro Leiria Santarém Portalegre Funchal Madrid Varsóvia Londres Paris Roma Berlim Luanda Maputo'.split()+['Vila Real','Viana do Castelo','Castelo Branco','Ponta Delgada','Cabo Verde','São Paulo']
mundo=open(os.path.join(aqui,'..','mundo.js'),encoding='utf-8').read()
MUNDO=sorted({v['local'].split(' · ')[0] for v in json.loads(mundo[mundo.index('{'):mundo.rindex('}')+1]).values()})
PRE=['','','','então ','olha, ','se faz favor, ','já agora, ','bom, ','ok, ']
POS=['','','',' por favor',' sff',' se puder ser']
VER=['mostra','mostra-me','dá-me','ver','abre','apresenta','quero ver','deixa-me ver','leva-me a ver','lista']
def frase(pre,nucleo,pos): return (pre+nucleo+pos).strip()
G={}
def g(label,nucleos,n=60,pre=PRE,pos=POS):
    nucleos=list(nucleos);out=set();tent=0
    while len(out)<n and tent<n*30:
        tent+=1;out.add(frase(random.choice(pre),random.choice(nucleos),random.choice(pos)))
    G.setdefault(label,set()).update(out)
def com(verbos,coisas): return [f'{v} {c}' for v in verbos for c in coisas]
CASAS=['os modelos','modelos','as casas','casas antigas','a habitação tradicional','as tipologias','os arquétipos','exemplos de casas','a arquitetura popular','construções típicas','como se construía','como se vivia antigamente']
g('modelos|',com(VER,[c+x for c in CASAS for x in ['',' daqui',' deste sítio',' neste local',' da zona']])+['que casas há aqui?','como eram as casas neste sítio?','que habitação encontro aqui?','o que se fazia aqui antigamente?'],160)
for c in CIDADES[:18]:
    g('modelos|'+c,com(VER,[f'{x} {p} {c}' for x in CASAS for p in ['em','de','da zona de']])+[f'como eram as casas em {c}?',f'arquitetura tradicional de {c}',f'casas de {c}'],14)
for adj,c in [('transmontanas','Bragança'),('algarvias','Faro'),('alentejanas','Évora'),('minhotas','Braga'),('beirãs','Guarda'),('lisboetas','Lisboa'),('portuenses','Porto')]:
    g('modelos|'+c,com(VER+[''],[f'casas {adj}',f'as casas {adj}',f'habitações {adj}']),14)
for c in MUNDO:
    g('mundo|'+c,com(VER,[f'a casa de {c}',f'o modelo de {c}',f'a casa típica de {c}',f'o arquétipo de {c}'])+[f'como é uma casa em {c}?',f'como se vive em {c}?',f'leva-me a {c} e mostra a casa',f'casa tradicional de {c}'],18)
for c in CIDADES:
    g('local|'+c,[f'estuda {c}',f'muda para {c}',f'o terreno é em {c}',f'o projeto fica em {c}',f'agora em {c}',f'e se for em {c}?',f'trabalhar em {c}',f'o meu lote está em {c}',f'analisa {c}',f'passa para {c}',f'localização: {c}'],12)
NUM={1:'um',2:'dois',3:'três',4:'quatro',5:'cinco',6:'seis',7:'sete',8:'oito'}
for n,w in NUM.items():
    s='' if n==1 else 's'
    g(f'pisos|{n}',[f'{x} {y} piso{s}' for x in ['com','quero','faz com','são','passa para','um edifício de'] for y in [n,w]]+[f'{y} andar'+('' if n==1 else 'es') for y in [n,w]]+(['casa térrea','só rés do chão','tudo num piso'] if n==1 else []),22)
g('pisos_mais|',['mais um piso','mais um andar','acrescenta um piso','acrescenta um andar','adiciona um nível','sobe um piso','põe mais um andar','cresce um piso em altura','mete outro andar','outro piso em cima','aumenta um andar','faz mais alto, mais um piso'],90)
g('pisos_menos|',['menos um piso','menos um andar','tira um andar','retira um piso','corta o último piso','baixa um andar','remove o piso de cima','reduz um nível','fica alto demais, tira um piso','desce um andar','elimina um piso'],90)
for v in [60,80,90,100,120,150,180,200,250,300,350,400,450,500,600,750,800,1000,1200,1500,2000]:
    g(f'area|{v}',[f'área de {v} m2',f'{v} metros quadrados',f'tenho {v} m2 para construir',f'o programa tem {v} m²',f'muda a área para {v} m2',f'quero {v} m2',f'são precisos {v} metros quadrados'],9)
for p in [5,10,15,20,25,30,40,50]:
    g(f'area_pct|{1+p/100:g}',[f'aumenta a área em {p}%',f'mais {p}% de área',f'a área cresce {p}%',f'preciso de {p}% mais espaço'],8)
    g(f'area_pct|{1-p/100:g}',[f'reduz a área em {p}%',f'menos {p}% de área',f'corta {p}% à área',f'a área diminui {p}%'],8)
g('area_pct|2',['duplica a área','o dobro da área','dobra o tamanho','quero o dobro do espaço'],30);g('area_pct|0.5',['metade da área','reduz a área para metade','quero metade do tamanho'],30)
for h in ['2.4','2.5','2.6','2.7','2.8','3','3.2','3.5','4','4.5','5']:
    v=h.replace('.',',')
    g(f'altura|{h}',[f'pé direito de {v} m',f'altura entre pisos {v} m',f'cada piso com {v} metros',f'tetos com {v} m',f'o pé-direito passa a {v}',f'pisos de {v} m de altura'],10)
for a in [5,10,15,20,30,45,60,90]:
    g(f'rodar|{a}',[f'roda {a} graus',f'gira {a}° para a direita',f'roda o eixo {a}° para a direita',f'vira {a} graus no sentido do relógio'],8)
    g(f'rodar|-{a}',[f'roda {a} graus para a esquerda',f'gira {a}° para a esquerda',f'vira {a} graus no sentido contrário ao relógio'],7)
for nome,v in [('nascente',0),('poente',0),('sul',90),('norte',90)]:
    g(f'eixo|{v}',[f'põe a fachada virada a {nome}',f'fachada principal a {nome}',f'orienta a casa a {nome}',f'quero a frente voltada a {nome}'],16)
for a in [15,30,45,60,75,120,135,150]:
    g(f'eixo|{a}',[f'eixo a {a}°',f'põe o eixo nos {a} graus',f'alinha o edifício a {a}°'],6)
g('repor_orientacao|',['repor orientação','orientação automática','volta à orientação original','escolhe tu a orientação','deixa a app orientar','repõe o eixo','usa a melhor orientação','orientação recomendada'],80)
for k,ns in {'patio':['com pátio','um pátio no meio','abre um saguão','casa com pátio interior','planta com recreio ao centro','quero luz pelo meio','um claustro no centro'],
 'bloco':['sem pátio','bloco compacto','forma compacta','um paralelepípedo simples','tira o pátio','planta retangular cheia'],
 'L':['planta em L','forma de L','faz um L','duas alas em ângulo'],'U':['planta em U','forma de U','faz um U','três alas abertas para um lado'],
 'H':['planta em H','forma de H','edifício em H'],'T':['planta em T','forma de T','edifício em T']}.items():
    g('forma|'+k,ns+com(['prefiro','experimenta','muda para'],ns),60)
g('modo|solar',['modo solar','trabalhar o sol','dá prioridade ao sol','otimiza pelo sol','pensa primeiro na insolação','abordagem solar','foca no aproveitamento solar'],70)
g('modo|bio',['modo bioclimático','abordagem bioclimática','desenho passivo','considera sol e vento','estratégia bioclimática','pensa no clima todo'],70)
g('modo|vern',['modo vernacular','abordagem vernacular','inspira-te na arquitetura popular','segue a tradição local','faz como faziam os antigos','um desenho tradicional'],70)
g('comparar|',['compara as formas','comparar formas','formas lado a lado','qual é a diferença entre as tipologias?','com e sem pátio, qual a diferença?','põe as opções em paralelo','confronta o bloco com o pátio'],100)
g('desfazer|',['desfazer','desfaz','volta atrás','anula','anula a última alteração','esquece o que fiz','não gostei, repõe como estava','engano meu, recua','undo','repõe o anterior'],100)
g('resumo|',['resumo','faz um resumo','ponto da situação','em que ponto estamos?','o que temos até agora?','qual é a área por piso?','quantos pisos tem?','diz-me os valores atuais','mostra o estado do estudo'],100)
for k,ns in {'orientacao':['porque está virado assim?','explica a orientação','que orientação é a melhor?','quanto sol bate na fachada e porquê?','porquê este eixo?'],
 'compacidade':['o que é o fator de forma?','explica a compacidade','porque é que o A/V importa?','a casa é compacta?','quanta envolvente perde calor?'],
 'ventilacao':['como tirar partido da brisa?','há correntes de ar?','como ventilar a casa?','e o vento?','como arrefecer sem ar condicionado?'],
 'clima':['como é o clima?','chove muito?','faz calor no verão?','é frio no inverno?','que temperaturas há aqui?','explica o clima deste sítio']}.items():
    g('explicar|'+k,ns,70)
for k,ns in {'weather':['o clima','os gráficos do clima','as temperaturas em gráfico','o separador do clima'],
 'site':['o contexto','o mapa do lote','os edifícios à volta','a envolvente do terreno'],
 'solarPanel':['a radiação','a radiação nas fachadas','o separador da radiação','o sol que apanha cada face'],
 'lightPanel':['a luminosidade','a luz natural','os lux no interior','a iluminação das salas'],
 'noise':['o ruído','o mapa de ruído','o barulho da rua'],'air':['a poluição','a qualidade do ar','os poluentes'],
 'params':['os parâmetros','os dados de entrada','as definições do estudo'],'lab':['a forma','o separador da forma','a maqueta']}.items():
    g('separador|'+k,com(VER+['quero editar','vai para','muda para o separador de'],ns)+(['há muito ruído?','é um sítio barulhento?'] if k=='noise' else [])+(['como está o ar?','o ar é limpo?'] if k=='air' else [])+(['tenho luz suficiente?','a sala fica escura?'] if k=='lightPanel' else [])+(['quanto sol apanha o edifício?'] if k=='solarPanel' else []),70)
g('outro|',['olá','bom dia','obrigado','quem és tu?','conta uma anedota','qual é o preço da obra?','faz-me um render','escreve um e-mail','que horas são?','não percebi','gosto muito','ajuda'],90)
def norm(t): return re.sub(r'[^a-z0-9%]+',' ',unicodedata.normalize('NFD',t.lower()).encode('ascii','ignore').decode()).strip()
fora={norm(c['t']) for f in ('teste.json','teste_novo.json') for c in json.load(open(os.path.join(aqui,f)))}
vistos=set();linhas=[]
for label,fr in sorted(G.items()):
    for t in sorted(fr):
        n=norm(t)
        if n in vistos or any(x in n for x in fora): continue  # nem a frase de teste dentro de um exemplo
        vistos.add(n)
        if random.random()<.15: t=t.rstrip('?')
        if random.random()<.1: t=unicodedata.normalize('NFD',t).encode('ascii','ignore').decode()  # sem acentos, como se escreve depressa
        linhas.append({'messages':[{'role':'system','content':'Função da app Forma e Clima. Responde só «função|argumento».'},{'role':'user','content':t},{'role':'assistant','content':label}]})
random.shuffle(linhas)
os.makedirs(os.path.join(aqui,'dados'),exist_ok=True)
k=len(linhas)//20
for nome,p in (('valid',linhas[:k]),('train',linhas[k:])):
    with open(os.path.join(aqui,'dados',nome+'.jsonl'),'w') as f:
        for l in p: f.write(json.dumps(l,ensure_ascii=False)+'\n')
print(len(linhas),'exemplos;',len({l['messages'][2]['content'] for l in linhas}),'respostas diferentes')
