from pathlib import Path
import json,urllib.request,concurrent.futures
base=Path('src/assets/maps');provinces=json.loads((base/'china.json').read_text(encoding='utf-8'))['features'];cache=Path('public/geography');cache.mkdir(parents=True,exist_ok=True)
municipal={'110000','120000','310000','500000'}
def fetch(f):
 p=f['properties'];code=str(p['adcode']);name=p['name']
 if code in municipal:return [dict(code=code,name=name,province=name,provinceCode=code)]
 if code in {'710000','810000','820000'}:return [dict(code=code,name=name,province=name,provinceCode=code)]
 dest=cache/(code+'.json')
 try:
  if not dest.exists():dest.write_bytes(urllib.request.urlopen('https://geo.datav.aliyun.com/areas_v3/bound/'+code+'_full.json',timeout=25).read())
  data=json.loads(dest.read_text(encoding='utf-8'))
  return [dict(code=str(x['properties']['adcode']),name=x['properties']['name'],province=name,provinceCode=code) for x in data['features'] if x['properties'].get('level')=='city']
 except Exception as e:print('Missing province geography:',code,type(e).__name__);return []
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool: cities=[c for group in pool.map(fetch,provinces) for c in group]
Path('src/cities.json').write_text(json.dumps(cities,ensure_ascii=False,indent=2),encoding='utf-8');print('City entries:',len(cities))
