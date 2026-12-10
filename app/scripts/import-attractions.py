"""Import documented attraction fields from a local China-Travel-Map data directory."""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

root = Path(sys.argv[1])
app = Path(__file__).resolve().parents[1]
revision = '2bf1c9a46f7aaa30e531aefd7d768ca3b23dc7dc'

def load(name):
    data = (root / name).read_text(encoding='utf-8').split(' = ', 1)[1].lstrip()
    return json.JSONDecoder().raw_decode(data)[0]

def province_key(name):
    return re.sub(r'(壮族自治区|回族自治区|维吾尔自治区|自治区|特别行政区|省|市)$', '', name)

cities = json.loads((app / 'src/cities.json').read_text(encoding='utf-8-sig'))
city_index = defaultdict(list)
for city in cities:
    city_index[province_key(city['province'])].append(city)

grouped = defaultdict(list)
seen = set()
sources = load('source-index.js')['sources']
for file, image_file in [('attractions.js', 'attraction-images.js'), ('attractions-4a.js', 'attraction-images-4a.js')]:
    images = load(image_file)
    for item in load(file):
        region = item['province']
        candidates = city_index[province_key(region)]
        municipality = next((c for c in candidates if c['code'] == c['provinceCode']), None)
        if municipality:
            matches = [municipality]
        elif item.get('city'):
            matches = [c for c in candidates if item['city'] in [c['name'], c['name'].removesuffix('市')]]
        else:
            name = item['name']
            name = re.sub(r'^' + re.escape(province_key(region)) + r'省', '', name)
            matches = [c for c in candidates if (
                name.startswith(c['name']) or (
                    c['name'].endswith('市') and name.startswith(c['name'][:-1])
                )
            )]
        if len(matches) != 1:
            continue
        code = matches[0]['code']
        key = (code, item['name'])
        if key in seen:
            continue
        seen.add(key)
        fields = ('id', 'name', 'ratingLabel', 'basis', 'year', 'city', 'coordinateLevel', 'coordinateLabel', 'dataUpdated')
        record = {field: item[field] for field in fields if item.get(field) is not None}
        record['source'] = sources.get(item.get('sourceKey'), {}).get('url')
        image = images.get(item['id'])
        if image and image.get('url', '').startswith('assets/images/') and image.get('pageUrl', '').startswith('https://'):
            record['image'] = {field: image[field] for field in ('url', 'pageUrl', 'caption') if field in image}
        grouped[code].append(record)

out = {'revision': revision, 'cities': grouped}
(app / 'src/attractions.json').write_text(json.dumps(out, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
print(f'{len(grouped)} city entries, {sum(map(len, grouped.values()))} attractions')
