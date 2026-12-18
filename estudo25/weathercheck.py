from light import *
old=sp.check_output
def record(args,input):
 cp=sp.run(args,input=input,capture_output=True,check=True)
 Path('rad/'+k+'.log').write_bytes(cp.stderr)
 return cp.stdout
sp.check_output=record
for k in sel: weather(k)
