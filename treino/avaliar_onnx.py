"""Acerto do modelo convertido (ONNX q8). python avaliar_onnx.py <pasta web> <ficheiros…>"""
import json,sys,os,numpy as np,onnxruntime as ort
from transformers import AutoTokenizer
d=sys.argv[1];tok=AutoTokenizer.from_pretrained(d)
s=ort.InferenceSession(os.path.join(d,'onnx','model_quantized.onnx'),providers=['CPUExecutionProvider'])
ins={i.name:i for i in s.get_inputs()};outs=[o.name for o in s.get_outputs()]
def gera(t):
    ids=tok.apply_chat_template([{'role':'system','content':'Função da app Forma e Clima. Responde só «função|argumento».'},{'role':'user','content':t}],add_generation_prompt=True)
    past={n:np.zeros((1,i.shape[1],0,i.shape[3]),np.float32) for n,i in ins.items() if n.startswith('past')}
    new=[ids];out=[];total=0
    for _ in range(16):
        x=np.array(new,np.int64);total+=x.shape[1]
        feed={'input_ids':x,'attention_mask':np.ones((1,total),np.int64),**past}
        if 'position_ids' in ins: feed['position_ids']=np.arange(total-x.shape[1],total,dtype=np.int64)[None]
        r=dict(zip(outs,s.run(None,feed)))
        n=int(r['logits'][0,-1].argmax())
        if n in (tok.eos_token_id,151643): break
        out.append(n);new=[[n]]
        past={k:r['present'+k[len('past_key_values'):]] for k in past}
    return tok.decode(out).split('\n')[0].strip()
forma={'0':'bloco','1':'patio','2':'L','3':'U','4':'H','5':'T'}
aqui=os.path.dirname(os.path.abspath(__file__))
for f in sys.argv[2:]:
    C=json.load(open(os.path.join(aqui,f)));ok=0
    for c in C:
        a=c.get('a','');a=forma.get(a,a) if c['f']=='forma' else a
        ok+=gera(c['t'])==c['f']+'|'+a
    print(f,f'{ok}/{len(C)}')
