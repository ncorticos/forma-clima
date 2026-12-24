import onnx,shutil,glob,os
from onnxruntime.quantization import matmul_nbits_quantizer as q, quantize_dynamic, QuantType
m=q.MatMulNBitsQuantizer('onnx/model.onnx',bits=4,block_size=32,is_symmetric=True,accuracy_level=4)
m.process()
os.makedirs('variantes/q4/onnx',exist_ok=True)
m.model.save_model_to_file('variantes/q4/tmp.onnx',use_external_data_format=True)
# o que sobra em 32 bits é a tabela de palavras: passa a 8 bits
quantize_dynamic('variantes/q4/tmp.onnx','variantes/q4/onnx/model_q4.onnx',op_types_to_quantize=['Gather'],weight_type=QuantType.QUInt8)
for f in glob.glob('web/*.json')+['web/merges.txt']: shutil.copy(f,'variantes/q4')
for f in glob.glob('variantes/q4/tmp*'): os.remove(f)
