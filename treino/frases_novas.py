"""Segundo conjunto, escrito depois das regras: mede o que elas entendem sem terem sido feitas para estas frases."""
import json
T='''
modelos||que tipo de habitação encontro neste local?
modelos|Porto|arquitetura tradicional do Porto
modelos|Faro|como se vivia antigamente em Faro?
mundo|Kunming|casa típica de Kunming
mundo|Dubai|leva-me a Dubai e mostra a habitação
local|Guarda|o meu terreno é na Guarda
local|Setúbal|vamos trabalhar em Setúbal
pisos|3|são três andares
pisos_mais||põe mais um andar em cima
pisos_menos||corta o último piso
area|450|tenho 450 m2 para construir
area_pct|1.5|aumenta a área em 50%
altura|3.2|quero tetos com 3,2 m
rodar|10|gira 10 graus para a direita
repor_orientacao||deixa a app escolher a orientação
forma|1|prefiro uma casa com pátio interior
forma|2|em forma de L
modo|solar|dá prioridade ao sol
comparar||mostra as formas lado a lado
desfazer||esquece o que fiz agora
resumo||faz-me um ponto da situação
explicar|ventilacao|a casa vai ter correntes de ar?
explicar|clima|faz muito calor aqui no verão?
separador|noise|abre o mapa do barulho
separador|solarPanel|quanto sol apanha o edifício?
separador|air|abre a poluição
separador|weather|quero ver o clima
'''
d=[dict(zip(('f','a','t'),l.split('|'))) for l in T.strip().splitlines()]
json.dump(d,open('teste_novo.json','w'),ensure_ascii=False,indent=0);print(len(d))
