"""Frases de teste da conversa (escritas à mão; nunca entram no treino). Cada linha: função|argumento|frase.
python3 frases.py → teste.json"""
import json
T='''
modelos||mostra-me os modelos
modelos||que casas há aqui?
modelos||quero ver arquétipos
modelos||o que se construía tradicionalmente neste sítio?
modelos||dá-me exemplos de habitação antiga
modelos|Braga|dá-me os modelos em Braga
modelos|Braga|quero ver casas de Braga
modelos|Porto|que tipologias há no Porto?
modelos|Évora|como eram as casas em Évora?
modelos|Beja|mostra construções típicas de Beja
modelos|Bragança|casas transmontanas
modelos|Faro|casas algarvias, por favor
mundo|Banguecoque|mostra a casa de Banguecoque
mundo|Tóquio|como é uma casa tradicional em Tóquio?
mundo|Marraquexe|quero ver um riad
mundo|Bayanbulak|mostra-me uma iurta
mundo|Londres|arquétipo de Londres
local|Porto|estuda o Porto
local|Braga|muda para Braga
local|Évora|agora em Évora
local|Faro|e se for em Faro?
local|Coimbra|o terreno fica em Coimbra
local|Madrid|passa o projeto para Madrid
pisos|4|quero 4 pisos
pisos|2|faz com dois andares
pisos|1|quero uma casa térrea
pisos|5|sobe para cinco pisos
pisos_mais||mais um piso
pisos_mais||acrescenta um andar
pisos_mais||preciso de crescer em altura mais um nível
pisos_menos||menos um piso
pisos_menos||tira um andar
pisos_menos||está alto demais, baixa um piso
area|200|área de 200 m2
area|350|quero 350 metros quadrados
area|1000|o programa tem mil metros quadrados
area_pct|1.2|aumenta a área em 20%
area_pct|0.9|reduz a área em 10%
area_pct|2|duplica a área
area_pct|0.5|quero metade da área
altura|3.5|pé direito de 3,5 m
altura|2.7|altura entre pisos 2,7 m
altura|4|cada piso com 4 metros
rodar|15|roda o eixo 15 graus
rodar|-20|roda 20° para a esquerda
eixo|30|eixo a 30°
eixo|0|põe a fachada virada a nascente
repor_orientacao||repor orientação
repor_orientacao||volta à orientação automática
forma|1|quero um pátio
forma|1|abre um saguão no meio para dar luz
forma|0|sem pátio
forma|0|faz um bloco compacto
forma|2|planta em L
forma|3|experimenta uma forma em U
forma|4|edifício em H
forma|5|planta em T
modo|solar|modo solar
modo|solar|quero trabalhar o sol
modo|bio|modo bioclimático
modo|vern|quero uma abordagem vernacular
modo|vern|inspirado na arquitetura popular
comparar||compara as formas
comparar||qual a diferença entre com e sem pátio?
desfazer||desfazer
desfazer||não gostei, volta atrás
desfazer||anula a última alteração
resumo||resumo
resumo||qual é a área por piso?
resumo||em que ponto estamos?
explicar|orientacao|explica a orientação atual
explicar|orientacao|porque é que o edifício está virado assim?
explicar|compacidade|o que é o fator de forma?
explicar|ventilacao|como tirar partido da brisa?
explicar|ventilacao|a casa vai ficar quente no verão, e o vento?
explicar|clima|como é o clima aqui?
explicar|clima|chove muito neste sítio?
separador|weather|abre os gráficos do clima
separador|site|mostra o contexto do lote
separador|solarPanel|quero ver a radiação
separador|lightPanel|tenho luz suficiente dentro de casa?
separador|noise|há muito ruído aqui?
separador|air|como está a qualidade do ar?
separador|params|quero editar os parâmetros
'''
if __name__=='__main__':
    d=[dict(zip(('f','a','t'),l.split('|'))) for l in T.strip().splitlines()]
    json.dump(d,open('teste.json','w'),ensure_ascii=False,indent=0);print(len(d),len({x['f'] for x in d}))
