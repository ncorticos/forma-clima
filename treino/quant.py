from onnxruntime.quantization import quantize_dynamic,QuantType
import os
os.makedirs('web/onnx',exist_ok=True)
# MatMulNBits/QInt8 por canal, como os pesos q8 que o transformers.js carrega
quantize_dynamic('onnx/model.onnx','web/onnx/model_quantized.onnx',weight_type=QuantType.QInt8,per_channel=True,reduce_range=False,use_external_data_format=False)
