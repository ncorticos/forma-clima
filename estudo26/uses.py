def apply(text,use):
 if use=='base':return text
 def period(days,pairs):
  return ',For: '+days+''.join(',Until: '+str(h)+':00,'+str(v) for h,v in pairs)
 if use=='day':
  schedule=period('Weekdays',[(8,.05),(18,1),(24,.05)])+period('AllOtherDays',[(24,.05)])
  gains=10
 elif use=='home':
  schedule=period('AllDays',[(6,.25),(9,.8),(17,.15),(23,1),(24,.25)])
  gains=5
 else:raise ValueError(use)
 text=text.replace('Heat,Number,18;', 'Heat,Number,20;').replace('Cool,Number,24;', 'Cool,Number,26;')
 return text.replace('Eq0,StudyZone,Always,Watts/Area,,5,',f'Eq0,StudyZone,Usage,Watts/Area,,{gains},')+'Schedule:Compact,Usage,Number,Through: 12/31'+schedule+';\n'
