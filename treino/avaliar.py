"""Acerto do modelo (MLX) nas frases de teste. python avaliar.py <modelo> [adaptadores]"""
import json,sys,os
from mlx_lm import load,generate
m,tok=load(sys.argv[1],adapter_path=sys.argv[2] if len(sys.argv)>2 else None)
aqui=os.path.dirname(os.path.abspath(__file__))
forma={'0':'bloco','1':'patio','2':'L','3':'U','4':'H','5':'T'}
for f in ('teste.json','teste_novo.json'):
    casos=json.load(open(os.path.join(aqui,f)));falhas=[]
    for c in casos:
        a=c.get('a','');a=forma[a] if c['f']=='forma' else a
        certo=c['f']+'|'+a
        p=tok.apply_chat_template([{'role':'system','content':'Função da app Forma e Clima. Responde só «função|argumento».'},{'role':'user','content':c['t']}],add_generation_prompt=True)
        r=generate(m,tok,prompt=p,max_tokens=16).split('\n')[0].strip()
        if r!=certo: falhas.append((c['t'],certo,r))
    print(f,f'{len(casos)-len(falhas)}/{len(casos)}')
    for x in falhas: print('   ',x[0],'| esperado',x[1],'| deu',x[2])
