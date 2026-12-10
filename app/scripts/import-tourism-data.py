from pathlib import Path
import openpyxl,json,hashlib
root=Path('../vendor/china-tourism-gdp-analysis-main/china-tourism-gdp-analysis/data')
out={}
for filename,label,unit in [('地区生产总值分省年度数据.xlsx','地区生产总值','亿元'),('国际旅游外汇收入（百万美元）分省年度数据.xlsx','国际旅游外汇收入','百万美元')]:
 p=root/filename;w=openpyxl.load_workbook(p,read_only=True,data_only=True);sheet=w.active;rows=list(sheet.values);seen={}
 for ri,row in enumerate(rows[1:],2):
  name=row[0]
  if not isinstance(name,str) or name=='地区' or name.startswith('数据来源'):continue
  values=[]
  for ci,header in enumerate(rows[0][1:],2):
   if not isinstance(header,str) or not header.endswith('年'):continue
   val=row[ci-1]
   if val is None or val=='':continue
   if not isinstance(val,(int,float)):raise ValueError((name,header,val))
   values.append(dict(label=label,value=str(val),unit=unit,year=int(header[:-1]),file=filename,sheet=sheet.title,cell=f'{openpyxl.utils.get_column_letter(ci)}{ri}',sha256=hashlib.sha256(p.read_bytes()).hexdigest()))
  if name in seen:
   assert [(x['value'],x['year']) for x in seen[name]]==[(x['value'],x['year']) for x in values],name
   continue
  seen[name]=values;out.setdefault(name,[]).extend(values)
Path('src/provinceData.json').write_text(json.dumps(out,ensure_ascii=False,indent=2),encoding='utf-8')
print('Imported provinces:',len(out),'observations:',sum(map(len,out.values())))
